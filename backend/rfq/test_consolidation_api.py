from datetime import date, timedelta
from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.db import connection
from django.db.models import Sum
from django.test.utils import CaptureQueriesContext
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from auditlogs.models import AuditLog
from compliance.models import ItemCategory, ProcurementCategory, StandardizedItem
from departments.models import Department
from planning.models import APP, DepartmentBudget, FiscalYear, PPMP, PPMPItem
from procurement.models import ProcurementActivity, PurchaseRequest, PurchaseRequestItem
from purchaseorders.budget_service import calculate_active_po_commitment
from purchaseorders.models import PurchaseOrder, PurchaseOrderBudgetAllocation
from rfq.models import RFQ, RFQItem, RFQItemAllocation, RFQPurchaseRequest, RFQSupplier, Quotation
from suppliers.models import SupplierProfile
from tenants.models import Tenant


class RFQConsolidationAPITests(TestCase):
    @classmethod
    def setUpTestData(cls):
        User = get_user_model()
        cls.tenant = Tenant.objects.create(
            organization_name="Consolidation Tenant",
            subdomain="consolidation-tenant",
        )
        cls.other_tenant = Tenant.objects.create(
            organization_name="Other Tenant",
            subdomain="other-consolidation-tenant",
        )
        cls.department_a = Department.objects.create(
            tenant=cls.tenant,
            name="Department A",
        )
        cls.department_b = Department.objects.create(
            tenant=cls.tenant,
            name="Department B",
        )
        cls.department_c = Department.objects.create(
            tenant=cls.tenant,
            name="Department C",
        )
        cls.other_department = Department.objects.create(
            tenant=cls.other_tenant,
            name="Other Department",
        )
        cls.staff = User.objects.create_user(
            username="consolidation-staff",
            password="test",
            role="PROCUREMENT_STAFF",
            tenant=cls.tenant,
        )
        cls.head = User.objects.create_user(
            username="consolidation-head",
            password="test",
            role="PROCUREMENT_HEAD",
            tenant=cls.tenant,
        )
        cls.bac = User.objects.create_user(
            username="consolidation-bac",
            password="test",
            role="BAC_MEMBER",
            tenant=cls.tenant,
        )
        cls.supplier_user = User.objects.create_user(
            username="consolidation-supplier",
            password="test",
            role="SUPPLIER",
            tenant=cls.tenant,
        )
        cls.supplier = SupplierProfile.objects.create(
            tenant=cls.tenant,
            user=cls.supplier_user,
            company_name="Consolidation Supplier",
            email="supplier@example.test",
            verification_status="VERIFIED",
        )

        category = ProcurementCategory.objects.create(name="Consolidation Goods")
        item_category = ItemCategory.objects.create(
            tenant=cls.tenant,
            procurement_category=category,
            name="Office Supplies",
        )
        cls.standardized_item = StandardizedItem.objects.create(
            tenant=cls.tenant,
            item_category=item_category,
            name="Bond Paper",
        )
        cls.other_standardized_item = StandardizedItem.objects.create(
            tenant=cls.tenant,
            item_category=item_category,
            name="Bond Paper Alternate Identity",
        )
        cls.app_2026 = APP.objects.create(tenant=cls.tenant, fiscal_year=2026)
        cls.app_2027 = APP.objects.create(tenant=cls.tenant, fiscal_year=2027)
        cls.other_app = APP.objects.create(tenant=cls.other_tenant, fiscal_year=2026)


    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(user=self.staff)

    def make_purchase_request(
        self,
        *,
        department=None,
        tenant=None,
        app=None,
        fiscal_year=2026,
        status="APPROVED",
        method="SMALL_VALUE_PROCUREMENT",
        activity_status="BAC_IN_PROGRESS",
        requires_bac=True,
        item_name="Bond Paper",
        specification="A4, 80 gsm",
        unit="ream",
        quantity=5,
        standardized_item=None,
    ):
        tenant = tenant or self.tenant
        department = department or self.department_a
        creator = self.staff if tenant == self.tenant else get_user_model().objects.create_user(
            username=f"other-user-{PurchaseRequest.objects.count()}",
            password="test",
            role="DEPARTMENT_HEAD",
            tenant=tenant,
        )
        if app is None:
            app, _ = APP.objects.get_or_create(tenant=tenant, fiscal_year=fiscal_year)

        fiscal, _ = FiscalYear.objects.get_or_create(
            tenant=tenant,
            year=fiscal_year,
            defaults={"start_date": date(fiscal_year, 1, 1), "end_date": date(fiscal_year, 12, 31)},
        )
        budget, _ = DepartmentBudget.objects.get_or_create(
            tenant=tenant,
            fiscal_year=fiscal,
            department=department,
            source_of_funds="General Fund",
        )
        ppmp = PPMP.objects.create(
            tenant=tenant,
            department=department,
            department_budget=budget,
            created_by=creator,
            fiscal_year=fiscal_year,
        )
        ppmp_item = PPMPItem.objects.create(
            ppmp=ppmp,
            requested_product_name=item_name,
            specification=specification,
            quantity=quantity,
            unit=unit,
            estimated_unit_cost=Decimal("250.00"),
        )

        pr = PurchaseRequest.objects.create(
            tenant=tenant,
            department=department,
            app=app,
            created_by=creator,
            pr_number=f"TEST-PR-{PurchaseRequest.objects.count() + 1:04d}",
            purpose="Office supplies",
            status=status,
        )
        activity = ProcurementActivity.objects.create(
            tenant=tenant,
            purchase_request=pr,
            procurement_method=method,
            requires_bac=requires_bac,
            status=activity_status,
        )
        pr_item = PurchaseRequestItem.objects.create(
            purchase_request=pr,
            ppmp_item=ppmp_item,
            standardized_item=standardized_item,
            item_name=item_name,
            specification=specification,
            quantity=quantity,
            unit=unit,
            unit_cost=Decimal("250.00"),
        )
        return pr, activity, pr_item

    def selected_ids(self, *prs):
        return [str(pr.id) for pr in prs]

    def make_internal_rfq(self, rfq_number, *, purchase_request=None, source_prs=(), status="DRAFT"):
        rfq = RFQ.objects.create(
            tenant=self.tenant,
            purchase_request=purchase_request,
            rfq_number=rfq_number,
            title=rfq_number,
            description="Internal API contract test",
            closing_date=timezone.now() + timedelta(days=7),
            status=status,
            created_by=self.staff,
        )
        for pr in source_prs:
            RFQPurchaseRequest.objects.create(rfq=rfq, purchase_request=pr)
        return rfq

    def post_selection(self, path, prs):
        return self.client.post(
            path,
            {"purchase_request_ids": self.selected_ids(*prs)},
            format="json",
        )

    def test_procurement_staff_can_select_cross_department_prs_and_head_cannot_use_new_api(self):
        pr_a, _, _ = self.make_purchase_request(department=self.department_a)
        pr_b, _, _ = self.make_purchase_request(department=self.department_b)

        response = self.client.get("/api/rfq/consolidation/eligible-prs/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 2)
        self.assertEqual(response.data["data"][0]["app"]["fiscal_year"], 2026)
        item = response.data["data"][0]["items"][0]
        self.assertEqual(item["original_quantity"], Decimal("5.00"))
        self.assertEqual(item["allocated_quantity"], Decimal("0.00"))
        self.assertEqual(item["remaining_quantity"], Decimal("5.00"))
        self.assertIsNotNone(item["department_budget"])

        self.client.force_authenticate(user=self.head)
        denied = self.client.get("/api/rfq/consolidation/eligible-prs/")
        self.assertEqual(denied.status_code, 403)

    def test_foreign_tenant_pr_is_rejected_without_disclosing_its_data(self):
        local, _, _ = self.make_purchase_request()
        foreign, _, _ = self.make_purchase_request(
            tenant=self.other_tenant,
            department=self.other_department,
            app=self.other_app,
        )
        response = self.post_selection("/api/rfq/consolidation/validate/", [local, foreign])
        self.assertEqual(response.status_code, 400)
        self.assertIn("not found in this tenant", response.data["errors"][0]["reason"])

    def test_different_app_fiscal_year_and_method_groups_are_rejected(self):
        pr_a, _, _ = self.make_purchase_request()
        other_year, _, _ = self.make_purchase_request(
            department=self.department_b,
            app=self.app_2027,
            fiscal_year=2027,
        )
        response = self.post_selection("/api/rfq/consolidation/validate/", [pr_a, other_year])
        self.assertEqual(response.status_code, 400)
        reasons = [error["reason"] for error in response.data["errors"]]
        self.assertTrue(any("same APP" in reason for reason in reasons))
        self.assertTrue(any("same fiscal year" in reason for reason in reasons))

        pr_c, _, _ = self.make_purchase_request(department=self.department_b)
        pr_c.procurement_activity.procurement_method = "DIRECT_CONTRACTING"
        pr_c.procurement_activity.save(update_fields=["procurement_method"])
        response = self.post_selection("/api/rfq/consolidation/validate/", [pr_a, pr_c])
        self.assertEqual(response.status_code, 400)
        self.assertTrue(any("same procurement method" in error["reason"] for error in response.data["errors"]))

    def test_ineligible_pr_and_activity_are_rejected(self):
        approved, _, _ = self.make_purchase_request()
        pending, _, _ = self.make_purchase_request(
            department=self.department_b,
            status="SUBMITTED",
        )
        response = self.post_selection("/api/rfq/consolidation/validate/", [approved, pending])
        self.assertEqual(response.status_code, 400)
        self.assertTrue(any("not approved" in error["reason"] for error in response.data["errors"]))

        no_bac, activity, _ = self.make_purchase_request(department=self.department_b)
        activity.requires_bac = False
        activity.save(update_fields=["requires_bac"])
        response = self.post_selection("/api/rfq/consolidation/validate/", [approved, no_bac])
        self.assertEqual(response.status_code, 400)
        self.assertTrue(any("does not require BAC" in error["reason"] for error in response.data["errors"]))

        wrong_activity_status, activity, _ = self.make_purchase_request(department=self.department_b)
        activity.status = "IN_PROGRESS"
        activity.save(update_fields=["status"])
        response = self.post_selection(
            "/api/rfq/consolidation/validate/",
            [approved, wrong_activity_status],
        )
        self.assertEqual(response.status_code, 400)
        self.assertTrue(any("not in BAC_IN_PROGRESS" in error["reason"] for error in response.data["errors"]))

        unsupported_method, _, _ = self.make_purchase_request(
            department=self.department_b,
            method="DIRECT_ACQUISITION",
        )
        response = self.post_selection("/api/rfq/consolidation/validate/", [approved, unsupported_method])
        self.assertEqual(response.status_code, 400)
        self.assertTrue(any("supported RFQ-based method" in error["reason"] for error in response.data["errors"]))

    def test_matching_groups_include_only_same_identity_description_specification_and_unit(self):
        pr_match_a, _, _ = self.make_purchase_request(department=self.department_a, standardized_item=self.standardized_item)
        pr_match_b, _, _ = self.make_purchase_request(department=self.department_b, standardized_item=self.standardized_item)
        pr_spec, _, _ = self.make_purchase_request(specification="A3, 80 gsm", standardized_item=self.standardized_item)
        pr_unit, _, _ = self.make_purchase_request(unit="box", standardized_item=self.standardized_item)
        pr_identity, _, _ = self.make_purchase_request(standardized_item=self.other_standardized_item)
        pr_null_a, _, _ = self.make_purchase_request(standardized_item=None)
        pr_null_b, _, _ = self.make_purchase_request(standardized_item=None)

        prs = [pr_match_a, pr_match_b, pr_spec, pr_unit, pr_identity, pr_null_a, pr_null_b]
        response = self.post_selection("/api/rfq/consolidation/preview/", prs)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(RFQ.objects.count(), 0)
        groups = response.data["data"]["items"]
        self.assertEqual(len(groups), 6)
        matching = [group for group in groups if len(group["source_items"]) == 2]
        self.assertEqual(len(matching), 1)
        self.assertEqual(matching[0]["available_quantity"], Decimal("10.00"))
        self.assertEqual(sum(1 for group in groups if not group["matchable"]), 2)

    def test_partial_allocations_create_consolidated_draft_and_preserve_remaining_quantity(self):
        pr_a, _, item_a = self.make_purchase_request(
            department=self.department_a,
            quantity=5,
            standardized_item=self.standardized_item,
        )
        pr_b, _, item_b = self.make_purchase_request(
            department=self.department_b,
            quantity=2,
            standardized_item=self.standardized_item,
        )
        response = self.client.post(
            "/api/rfq/consolidation/create/",
            {
                "purchase_request_ids": self.selected_ids(pr_a, pr_b),
                "closing_date": (timezone.now() + timedelta(days=7)).isoformat(),
                "items": [{
                    "allocations": [
                        {"pr_item_id": str(item_a.id), "quantity": "3.00"},
                        {"pr_item_id": str(item_b.id), "quantity": "1.00"},
                    ]
                }],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)
        rfq = RFQ.objects.get(id=response.data["data"]["rfq"]["id"])
        self.assertEqual(rfq.status, "DRAFT")
        self.assertEqual(rfq.purchase_request_links.count(), 2)
        rfq_item = RFQItem.objects.get(rfq=rfq)
        self.assertEqual(rfq_item.quantity, Decimal("4.00"))
        self.assertEqual(rfq_item.allocations.count(), 2)
        self.assertEqual(
            sum((allocation.quantity for allocation in rfq_item.allocations.all()), Decimal("0.00")),
            rfq_item.quantity,
        )
        self.assertEqual(AuditLog.objects.filter(record_id=str(rfq.id), action="CONSOLIDATED_DRAFT_CREATED").count(), 1)

        eligible = self.client.get("/api/rfq/consolidation/eligible-prs/")
        remaining_by_id = {
            item["pr_item_id"]: item["remaining_quantity"]
            for pr in eligible.data["data"]
            for item in pr["items"]
        }
        self.assertEqual(remaining_by_id[str(item_a.id)], Decimal("2.00"))
        self.assertEqual(remaining_by_id[str(item_b.id)], Decimal("1.00"))
        budget_ids = {
            allocation.pr_item.ppmp_item.ppmp.department_budget_id
            for allocation in rfq_item.allocations.select_related(
                "pr_item__ppmp_item__ppmp"
            )
        }
        self.assertEqual(len(budget_ids), 2)

        second = self.client.post(
            "/api/rfq/consolidation/create/",
            {
                "purchase_request_ids": self.selected_ids(pr_a, pr_b),
                "closing_date": (timezone.now() + timedelta(days=8)).isoformat(),
                "items": [{"allocations": [
                    {"pr_item_id": str(item_a.id), "quantity": "2.00"},
                    {"pr_item_id": str(item_b.id), "quantity": "1.00"},
                ]}],
            },
            format="json",
        )
        self.assertEqual(second.status_code, 201, second.data)
        self.assertEqual(RFQItemAllocation.objects.filter(pr_item=item_a).count(), 2)
        self.assertEqual(
            RFQItemAllocation.objects.filter(pr_item=item_a).aggregate(total=Sum("quantity"))["total"],
            Decimal("5.00"),
        )
        self.assertEqual(
            RFQItemAllocation.objects.filter(pr_item=item_b).aggregate(total=Sum("quantity"))["total"],
            Decimal("2.00"),
        )

    def test_overallocation_invalid_source_duplicate_and_mismatch_roll_back(self):
        pr_a, _, item_a = self.make_purchase_request(standardized_item=self.standardized_item)
        pr_b, _, item_b = self.make_purchase_request(department=self.department_b, standardized_item=self.standardized_item)
        url = "/api/rfq/consolidation/create/"
        base = {
            "purchase_request_ids": self.selected_ids(pr_a, pr_b),
            "closing_date": (timezone.now() + timedelta(days=7)).isoformat(),
        }

        over = self.client.post(url, {
            **base,
            "items": [{"allocations": [
                {"pr_item_id": str(item_a.id), "quantity": "6.00"},
                {"pr_item_id": str(item_b.id), "quantity": "1.00"},
            ]}],
        }, format="json")
        self.assertEqual(over.status_code, 400)
        self.assertEqual(RFQ.objects.count(), 0)

        outside_pr, _, outside_item = self.make_purchase_request(
            department=self.department_a,
            standardized_item=self.standardized_item,
        )
        invalid_source = self.client.post(url, {
            **base,
            "items": [{"allocations": [
                {"pr_item_id": str(item_a.id), "quantity": "1.00"},
                {"pr_item_id": str(outside_item.id), "quantity": "1.00"},
            ]}],
        }, format="json")
        self.assertEqual(invalid_source.status_code, 400)
        self.assertEqual(RFQ.objects.count(), 0)

        duplicate = self.client.post(url, {
            **base,
            "items": [
                {"allocations": [{"pr_item_id": str(item_a.id), "quantity": "1.00"}]},
                {"allocations": [{"pr_item_id": str(item_a.id), "quantity": "1.00"}, {"pr_item_id": str(item_b.id), "quantity": "1.00"}]},
            ],
        }, format="json")
        self.assertEqual(duplicate.status_code, 400)

        mismatch, _, mismatch_item = self.make_purchase_request(
            department=self.department_b,
            specification="Different spec",
            standardized_item=self.standardized_item,
        )
        mismatch_response = self.client.post(url, {
            "purchase_request_ids": self.selected_ids(pr_a, mismatch),
            "closing_date": base["closing_date"],
            "items": [{"allocations": [
                {"pr_item_id": str(item_a.id), "quantity": "1.00"},
                {"pr_item_id": str(mismatch_item.id), "quantity": "1.00"},
            ]}],
        }, format="json")
        self.assertEqual(mismatch_response.status_code, 400)
        self.assertEqual(RFQ.objects.count(), 0)
        self.assertEqual(RFQItemAllocation.objects.count(), 0)

    def test_consolidated_rfq_publication_supplier_details_submission_and_evaluation(self):
        pr_a, _, item_a = self.make_purchase_request(standardized_item=self.standardized_item)
        pr_b, _, item_b = self.make_purchase_request(department=self.department_b, standardized_item=self.standardized_item)
        created = self.client.post(
            "/api/rfq/consolidation/create/",
            {
                "purchase_request_ids": self.selected_ids(pr_a, pr_b),
                "closing_date": (timezone.now() + timedelta(days=7)).isoformat(),
                "items": [{"allocations": [
                    {"pr_item_id": str(item_a.id), "quantity": "1.00"},
                    {"pr_item_id": str(item_b.id), "quantity": "1.00"},
                ]}],
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201, created.data)
        rfq = RFQ.objects.get(id=created.data["data"]["rfq"]["id"])
        self.assertIsNone(rfq.purchase_request_id)

        self.client.force_authenticate(user=self.staff)
        self.supplier.verification_status = "PENDING"
        self.supplier.save(update_fields=["verification_status"])
        unverified = self.client.post(
            f"/api/rfq/{rfq.id}/invite-suppliers/",
            {"supplier_ids": [str(self.supplier.id)]},
            format="json",
        )
        self.assertEqual(unverified.status_code, 400)
        self.supplier.verification_status = "VERIFIED"
        self.supplier.save(update_fields=["verification_status"])
        invite = self.client.post(
            f"/api/rfq/{rfq.id}/invite-suppliers/",
            {"supplier_ids": [str(self.supplier.id)]},
            format="json",
        )
        self.assertEqual(invite.status_code, 200, invite.data)
        duplicate = self.client.post(
            f"/api/rfq/{rfq.id}/invite-suppliers/",
            {"supplier_ids": [str(self.supplier.id)]},
            format="json",
        )
        self.assertEqual(duplicate.status_code, 200)
        self.assertEqual(duplicate.data["data"]["already_invited_count"], 1)

        self.client.force_authenticate(user=self.bac)
        with CaptureQueriesContext(connection) as publication_queries:
            publish = self.client.patch(f"/api/rfq/{rfq.id}/publish/", {}, format="json")
        self.assertEqual(publish.status_code, 200, publish.data)
        for query in publication_queries.captured_queries:
            sql = query["sql"].upper()
            self.assertFalse("FOR UPDATE" in sql and "DISTINCT" in sql, sql)

        self.client.force_authenticate(user=self.supplier_user)
        details = self.client.get(f"/api/rfq/{rfq.id}/details/")
        self.assertEqual(details.status_code, 200, details.data)
        supplier_lines = details.data["data"]["items"]
        self.assertEqual(len(supplier_lines), 1)
        self.assertEqual(supplier_lines[0]["quantity"], Decimal("2.00"))
        self.assertNotIn("purchase_requests", details.data["data"])
        self.assertNotIn("allocations", supplier_lines[0])
        self.assertNotIn("department", supplier_lines[0])
        self.assertNotIn("planning_context", details.data["data"])
        self.assertNotIn("app", details.data["data"])
        self.assertNotIn("department_budget_id", str(details.data["data"]))
        self.assertNotIn("source_pr_item_id", str(details.data["data"]))

        uninvited_user = get_user_model().objects.create_user(
            username="uninvited-consolidated-supplier", password="test", role="SUPPLIER", tenant=self.tenant
        )
        SupplierProfile.objects.create(
            tenant=self.tenant, user=uninvited_user, company_name="Uninvited Supplier",
            email="uninvited@example.test", verification_status="VERIFIED",
        )
        self.client.force_authenticate(user=uninvited_user)
        unauthorized = self.client.get(f"/api/rfq/{rfq.id}/details/")
        self.assertEqual(unauthorized.status_code, 404)
        self.client.force_authenticate(user=self.supplier_user)

        valid_line = {
            "rfq_item_id": str(rfq.items.get().id),
            "item_name": "Bond Paper",
            "specifications": "A4, 80 gsm",
            "unit_price": "40.00",
        }
        for invalid_items in ([], [valid_line, valid_line], [{**valid_line, "rfq_item_id": str(self.other_standardized_item.id)}]):
            invalid_quote = self.client.post(
                f"/api/rfq/{rfq.id}/submit-quotation/",
                {"file_url": "https://example.test/quote.pdf", "items": invalid_items},
                format="json",
            )
            self.assertIn(invalid_quote.status_code, (400, 404))
            self.assertFalse(rfq.quotations.exists())

        from rfq.models import Quotation
        with patch("rfq.views.QuotationItem.objects.create", side_effect=IntegrityError("forced quote line failure")):
            with self.assertRaises(IntegrityError):
                self.client.post(
                    f"/api/rfq/{rfq.id}/submit-quotation/",
                    {"file_url": "https://example.test/quote.pdf", "items": [valid_line]},
                    format="json",
                )
        self.assertFalse(rfq.quotations.exists())
        self.assertEqual(RFQSupplier.objects.get(rfq=rfq, supplier=self.supplier).status, "VIEWED")

        quote = self.client.post(
            f"/api/rfq/{rfq.id}/submit-quotation/",
            {
                "file_url": "https://example.test/quote.pdf",
                "items": [valid_line],
            },
            format="json",
        )
        self.assertEqual(quote.status_code, 200, quote.data)
        from rfq.models import QuotationItem
        quotation = Quotation.objects.get(rfq=rfq, supplier=self.supplier)
        quoted_line = QuotationItem.objects.get(quotation=quotation)
        self.assertIsNone(quoted_line.pr_item_id)
        self.assertEqual(quoted_line.rfq_item_id, rfq.items.get().id)
        self.assertEqual(quoted_line.quantity, Decimal("2.00"))
        self.assertEqual(quotation.total_amount, Decimal("80.00"))

        self.client.force_authenticate(user=self.bac)
        self.client.patch(f"/api/rfq/{rfq.id}/close/", {}, format="json")
        evaluation = self.client.get(f"/api/rfq/evaluation/{rfq.id}/")
        self.assertEqual(evaluation.status_code, 200, evaluation.data)
        self.assertEqual(len(evaluation.data["data"]["items"]), 1)
        self.assertEqual(evaluation.data["data"]["items"][0]["quantity"], "2.00")
        recommended = self.client.post(
            f"/api/rfq/evaluation/{rfq.id}/recommend/",
            {"quotation_id": str(quotation.id), "recommendation_remarks": "Complete line evaluation"},
            format="json",
        )
        self.assertEqual(recommended.status_code, 200, recommended.data)
        self.client.force_authenticate(user=self.head)
        approved = self.client.post(f"/api/rfq/{rfq.id}/approve/", {}, format="json")
        self.assertEqual(approved.status_code, 200, approved.data)
        po = self.client.post(f"/api/purchase-orders/generate/{rfq.id}/", {}, format="json")
        self.assertEqual(po.status_code, 200, po.data)

    def test_consolidated_publication_revalidates_source_eligibility_and_allocations(self):
        pr_a, _, item_a = self.make_purchase_request(standardized_item=self.standardized_item)
        pr_b, _, item_b = self.make_purchase_request(department=self.department_b, standardized_item=self.standardized_item)
        created = self.client.post(
            "/api/rfq/consolidation/create/",
            {
                "purchase_request_ids": self.selected_ids(pr_a, pr_b),
                "closing_date": (timezone.now() + timedelta(days=7)).isoformat(),
                "items": [{"allocations": [
                    {"pr_item_id": str(item_a.id), "quantity": "1.00"},
                    {"pr_item_id": str(item_b.id), "quantity": "1.00"},
                ]}],
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201, created.data)
        rfq = RFQ.objects.get(id=created.data["data"]["rfq"]["id"])
        pr_b.status = "SUBMITTED"
        pr_b.save(update_fields=["status"])
        self.client.force_authenticate(user=self.bac)
        response = self.client.patch(f"/api/rfq/{rfq.id}/publish/", {}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertTrue(any("no longer approved" in error for error in response.data["errors"]))
        rfq.refresh_from_db()
        self.assertEqual(rfq.status, "DRAFT")

        pr_b.status = "APPROVED"
        pr_b.save(update_fields=["status"])
        allocation = RFQItemAllocation.objects.get(rfq_item__rfq=rfq, pr_item=item_b)
        allocation.quantity = Decimal("6.00")
        allocation.save(update_fields=["quantity"])
        response = self.client.patch(f"/api/rfq/{rfq.id}/publish/", {}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertTrue(any("does not equal" in error or "beyond its original quantity" in error for error in response.data["errors"]))
        rfq.refresh_from_db()
        self.assertEqual(rfq.status, "DRAFT")

    def test_consolidated_creation_does_not_need_an_unused_legacy_anchor(self):
        pr_a, _, item_a = self.make_purchase_request(standardized_item=self.standardized_item)
        pr_b, _, item_b = self.make_purchase_request(department=self.department_b, standardized_item=self.standardized_item)
        for number, pr, source in (("ANCHOR-A", pr_a, item_a), ("ANCHOR-B", pr_b, item_b)):
            legacy = RFQ.objects.create(
                tenant=self.tenant, purchase_request=pr, rfq_number=number,
                title="Legacy RFQ", closing_date=timezone.now() + timedelta(days=10),
            )
            RFQPurchaseRequest.objects.create(rfq=legacy, purchase_request=pr)
            line = RFQItem.objects.create(
                rfq=legacy, item_name=source.item_name, specification=source.specification,
                unit=source.unit, quantity=Decimal("1.00"), standardized_item=self.standardized_item,
            )
            RFQItemAllocation.objects.create(rfq_item=line, pr_item=source, quantity=Decimal("1.00"))

        created = self.client.post(
            "/api/rfq/consolidation/create/",
            {
                "purchase_request_ids": self.selected_ids(pr_a, pr_b),
                "closing_date": (timezone.now() + timedelta(days=7)).isoformat(),
                "items": [{"allocations": [
                    {"pr_item_id": str(item_a.id), "quantity": "2.00"},
                    {"pr_item_id": str(item_b.id), "quantity": "2.00"},
                ]}],
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201, created.data)
        self.assertIsNone(RFQ.objects.get(id=created.data["data"]["rfq"]["id"]).purchase_request_id)

    def test_consolidated_direct_contracting_keeps_single_supplier_limit(self):
        pr_a, _, item_a = self.make_purchase_request(method="DIRECT_CONTRACTING", standardized_item=self.standardized_item)
        pr_b, _, item_b = self.make_purchase_request(
            department=self.department_b, method="DIRECT_CONTRACTING", standardized_item=self.standardized_item
        )
        created = self.client.post(
            "/api/rfq/consolidation/create/",
            {
                "purchase_request_ids": self.selected_ids(pr_a, pr_b),
                "closing_date": (timezone.now() + timedelta(days=7)).isoformat(),
                "items": [{"allocations": [
                    {"pr_item_id": str(item_a.id), "quantity": "1.00"},
                    {"pr_item_id": str(item_b.id), "quantity": "1.00"},
                ]}],
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201, created.data)
        rfq = RFQ.objects.get(id=created.data["data"]["rfq"]["id"])
        second_user = get_user_model().objects.create_user(
            username="direct-contracting-supplier-two", password="test", role="SUPPLIER", tenant=self.tenant
        )
        second_supplier = SupplierProfile.objects.create(
            tenant=self.tenant, user=second_user, company_name="Second Supplier",
            email="supplier-two@example.test", verification_status="VERIFIED",
        )
        two_supplier_attempt = self.client.post(
            f"/api/rfq/{rfq.id}/invite-suppliers/",
            {"supplier_ids": [str(self.supplier.id), str(second_supplier.id)]},
            format="json",
        )
        self.assertEqual(two_supplier_attempt.status_code, 400)
        one_supplier = self.client.post(
            f"/api/rfq/{rfq.id}/invite-suppliers/",
            {"supplier_ids": [str(self.supplier.id)]},
            format="json",
        )
        self.assertEqual(one_supplier.status_code, 200, one_supplier.data)
        second_invitation = self.client.post(
            f"/api/rfq/{rfq.id}/invite-suppliers/",
            {"supplier_ids": [str(second_supplier.id)]},
            format="json",
        )
        self.assertEqual(second_invitation.status_code, 400)

    def create_award_ready_consolidated_rfq(
        self, *, quantity_a=5, quantity_b=2, source_specs=None,
        allocation_quantities=None, unit_price="100.00"
    ):
        self.client.force_authenticate(user=self.staff)
        source_specs = source_specs or [
            (self.department_a, quantity_a),
            (self.department_b, quantity_b),
        ]
        sources = [
            self.make_purchase_request(
                department=department,
                quantity=quantity,
                standardized_item=self.standardized_item,
            )
            for department, quantity in source_specs
        ]
        prs = [source[0] for source in sources]
        activities = [source[1] for source in sources]
        items = [source[2] for source in sources]
        allocation_quantities = allocation_quantities or [quantity for _, quantity in source_specs]
        created = self.client.post(
            "/api/rfq/consolidation/create/",
            {
                "purchase_request_ids": self.selected_ids(*prs),
                "closing_date": (timezone.now() + timedelta(days=7)).isoformat(),
                "items": [{"allocations": [
                    {"pr_item_id": str(item.id), "quantity": str(allocation_quantity)}
                    for item, allocation_quantity in zip(items, allocation_quantities)
                ]}],
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201, created.data)
        rfq = RFQ.objects.get(id=created.data["data"]["rfq"]["id"])
        self.client.force_authenticate(user=self.staff)
        invited = self.client.post(
            f"/api/rfq/{rfq.id}/invite-suppliers/",
            {"supplier_ids": [str(self.supplier.id)]}, format="json",
        )
        self.assertEqual(invited.status_code, 200, invited.data)
        self.client.force_authenticate(user=self.bac)
        published = self.client.patch(f"/api/rfq/{rfq.id}/publish/", {}, format="json")
        self.assertEqual(published.status_code, 200, published.data)
        self.client.force_authenticate(user=self.supplier_user)
        quote_response = self.client.post(
            f"/api/rfq/{rfq.id}/submit-quotation/",
            {
                "file_url": "https://example.test/consolidated-award.pdf",
                "items": [{
                    "rfq_item_id": str(rfq.items.get().id),
                    "item_name": "Bond Paper",
                    "specifications": "A4, 80 gsm",
                    "unit_price": str(unit_price),
                }],
            },
            format="json",
        )
        self.assertEqual(quote_response.status_code, 200, quote_response.data)
        quotation = Quotation.objects.get(rfq=rfq, supplier=self.supplier)
        self.client.force_authenticate(user=self.bac)
        closed = self.client.patch(f"/api/rfq/{rfq.id}/close/", {}, format="json")
        self.assertEqual(closed.status_code, 200, closed.data)
        recommended = self.client.post(
            f"/api/rfq/evaluation/{rfq.id}/recommend/",
            {"quotation_id": str(quotation.id)}, format="json",
        )
        self.assertEqual(recommended.status_code, 200, recommended.data)
        self.client.force_authenticate(user=self.head)
        return rfq, quotation, prs, items, activities

    def award_consolidated_rfq(self, rfq):
        self.client.force_authenticate(user=self.head)
        return self.client.post(f"/api/rfq/{rfq.id}/approve/", {}, format="json")

    def issue_po(self, po):
        self.client.force_authenticate(user=self.head)
        return self.client.patch(
            f"/api/purchase-orders/{po.id}/issue/",
            {
                "delivery_term": "Delivered",
                "payment_terms": "Net 30",
                "delivery_address": "Main office",
            },
            format="json",
        )

    def test_consolidated_award_creates_one_po_with_departmental_amounts(self):
        rfq, quotation, prs, items, activities = self.create_award_ready_consolidated_rfq()
        awarded = self.award_consolidated_rfq(rfq)
        self.assertEqual(awarded.status_code, 200, awarded.data)
        rfq.refresh_from_db()
        quotation.refresh_from_db()
        self.assertEqual(rfq.awarded_quotation_id, quotation.id)
        self.assertEqual(rfq.awarded_supplier_id, self.supplier.id)
        self.assertEqual(quotation.status, "AWARDED")
        self.assertEqual(
            list(ProcurementActivity.objects.filter(purchase_request__in=prs).order_by("purchase_request_id").values_list("status", flat=True)),
            ["AWARDED", "AWARDED"],
        )

        generated = self.client.post(f"/api/purchase-orders/generate/{rfq.id}/", {}, format="json")
        self.assertEqual(generated.status_code, 200, generated.data)
        po = PurchaseOrder.objects.get(rfq=rfq)
        self.assertEqual(PurchaseOrder.objects.filter(rfq=rfq).count(), 1)
        self.assertEqual(po.amount, Decimal("700.00"))
        self.assertEqual(PurchaseOrderBudgetAllocation.objects.filter(purchase_order=po).count(), 2)
        allocation_by_pr = {
            row.rfq_item_allocation.pr_item.purchase_request_id: row
            for row in po.budget_allocations.select_related("rfq_item_allocation__pr_item")
        }
        self.assertEqual(allocation_by_pr[prs[0].id].quantity, Decimal("5.00"))
        self.assertEqual(allocation_by_pr[prs[0].id].amount, Decimal("500.00"))
        self.assertEqual(allocation_by_pr[prs[1].id].quantity, Decimal("2.00"))
        self.assertEqual(allocation_by_pr[prs[1].id].amount, Decimal("200.00"))
        self.assertEqual(sum((row.amount for row in po.budget_allocations.all()), Decimal("0.00")), po.amount)
        self.assertEqual(generated.data["data"]["items"][0]["quantity"], Decimal("7.00"))
        self.assertEqual(len(generated.data["data"]["source_purchase_requests"]), 2)
        self.assertEqual(len(generated.data["data"]["budget_allocations"]), 2)

        duplicate = self.client.post(f"/api/purchase-orders/generate/{rfq.id}/", {}, format="json")
        self.assertEqual(duplicate.status_code, 400)

        issued = self.issue_po(po)
        self.assertEqual(issued.status_code, 200, issued.data)
        budgets = [item.ppmp_item.ppmp.department_budget for item in items]
        budgets = [budget.__class__.objects.get(id=budget.id) for budget in budgets]
        self.assertEqual([budget.po_committed_budget for budget in budgets], [Decimal("500.00"), Decimal("200.00")])
        self.assertEqual([calculate_active_po_commitment(budget) for budget in budgets], [Decimal("500.00"), Decimal("200.00")])

        self.client.force_authenticate(user=self.supplier_user)
        supplier_detail = self.client.get(f"/api/purchase-orders/my-purchase-orders/{po.id}/")
        self.assertEqual(supplier_detail.status_code, 200, supplier_detail.data)
        self.assertNotIn("budget_allocations", supplier_detail.data["data"])
        self.assertNotIn("source_purchase_requests", supplier_detail.data["data"])
        self.assertNotIn("department_budget_id", str(supplier_detail.data["data"]))

        accepted = self.client.patch(f"/api/purchase-orders/{po.id}/accept/", {}, format="json")
        self.assertEqual(accepted.status_code, 200, accepted.data)
        for activity in activities:
            activity.refresh_from_db()
            self.assertEqual(activity.status, "COMPLETED")

    def test_three_department_seventeen_ream_workflow_reconciles_once(self):
        rfq, quotation, prs, items, activities = self.create_award_ready_consolidated_rfq(
            source_specs=[
                (self.department_a, 5),
                (self.department_b, 2),
                (self.department_c, 10),
            ]
        )
        self.assertEqual(rfq.items.get().quantity, Decimal("17.00"))
        self.assertEqual(quotation.total_amount, Decimal("1700.00"))
        self.assertEqual(self.award_consolidated_rfq(rfq).status_code, 200)

        generated = self.client.post(f"/api/purchase-orders/generate/{rfq.id}/", {}, format="json")
        self.assertEqual(generated.status_code, 200, generated.data)
        po = PurchaseOrder.objects.get(rfq=rfq)
        self.assertEqual(PurchaseOrder.objects.filter(rfq=rfq).count(), 1)
        self.assertEqual(po.amount, Decimal("1700.00"))
        self.assertEqual(PurchaseOrderBudgetAllocation.objects.filter(purchase_order=po).count(), 3)
        allocation_by_pr = {
            row.rfq_item_allocation.pr_item.purchase_request_id: row
            for row in po.budget_allocations.select_related("rfq_item_allocation__pr_item")
        }
        self.assertEqual(
            [allocation_by_pr[pr.id].amount for pr in prs],
            [Decimal("500.00"), Decimal("200.00"), Decimal("1000.00")],
        )
        self.assertEqual(
            [allocation_by_pr[pr.id].quantity for pr in prs],
            [Decimal("5.00"), Decimal("2.00"), Decimal("10.00")],
        )
        self.assertEqual(sum((row.amount for row in po.budget_allocations.all()), Decimal("0.00")), po.amount)
        self.assertEqual(
            list(RFQPurchaseRequest.objects.filter(rfq=rfq).order_by("purchase_request__pr_number")
                 .values_list("purchase_request__id", flat=True)),
            [pr.id for pr in prs],
        )
        self.assertEqual(
            list(ProcurementActivity.objects.filter(purchase_request__in=prs)
                 .order_by("purchase_request__pr_number").values_list("status", flat=True)),
            ["AWARDED", "AWARDED", "AWARDED"],
        )
        self.assertEqual(self.issue_po(po).status_code, 200)
        self.client.force_authenticate(user=self.supplier_user)
        self.assertEqual(self.client.patch(f"/api/purchase-orders/{po.id}/accept/", {}, format="json").status_code, 200)
        self.assertEqual(
            [DepartmentBudget.objects.get(id=item.ppmp_item.ppmp.department_budget_id).po_committed_budget for item in items],
            [Decimal("500.00"), Decimal("200.00"), Decimal("1000.00")],
        )
        for activity in activities:
            activity.refresh_from_db()
            self.assertEqual(activity.status, "COMPLETED")

    def test_consolidated_budget_cent_remainder_is_assigned_and_reconciles(self):
        rfq, quotation, prs, _, _ = self.create_award_ready_consolidated_rfq(
            source_specs=[
                (self.department_a, 1),
                (self.department_b, 1),
                (self.department_c, 1),
            ],
            allocation_quantities=[Decimal("0.33"), Decimal("0.33"), Decimal("0.34")],
            unit_price="0.01",
        )
        self.assertEqual(rfq.items.get().quantity, Decimal("1.00"))
        self.assertEqual(quotation.total_amount, Decimal("0.01"))
        self.assertEqual(self.award_consolidated_rfq(rfq).status_code, 200)
        generated = self.client.post(f"/api/purchase-orders/generate/{rfq.id}/", {}, format="json")
        self.assertEqual(generated.status_code, 200, generated.data)
        po = PurchaseOrder.objects.get(rfq=rfq)
        self.assertEqual(po.amount, Decimal("0.01"))
        allocations = list(po.budget_allocations.select_related("rfq_item_allocation__pr_item"))
        self.assertEqual(len(allocations), 3)
        self.assertEqual(sum((row.amount for row in allocations), Decimal("0.00")), po.amount)
        amount_by_pr = {
            row.rfq_item_allocation.pr_item.purchase_request_id: row.amount for row in allocations
        }
        self.assertEqual(
            [amount_by_pr[pr.id] for pr in prs],
            [Decimal("0.00"), Decimal("0.00"), Decimal("0.01")],
        )

    def test_consolidated_supplier_rejection_releases_each_department_share_once(self):
        rfq, _, prs, items, activities = self.create_award_ready_consolidated_rfq()
        self.assertEqual(self.award_consolidated_rfq(rfq).status_code, 200)
        self.client.force_authenticate(user=self.head)
        self.assertEqual(self.client.post(f"/api/purchase-orders/generate/{rfq.id}/", {}, format="json").status_code, 200)
        po = PurchaseOrder.objects.get(rfq=rfq)
        self.assertEqual(self.issue_po(po).status_code, 200)
        budgets = [item.ppmp_item.ppmp.department_budget for item in items]
        budgets = [budget.__class__.objects.get(id=budget.id) for budget in budgets]
        self.assertEqual([budget.po_committed_budget for budget in budgets], [Decimal("500.00"), Decimal("200.00")])

        self.client.force_authenticate(user=self.supplier_user)
        rejected = self.client.patch(
            f"/api/purchase-orders/{po.id}/reject/", {"remarks": "Declined terms"}, format="json"
        )
        self.assertEqual(rejected.status_code, 200, rejected.data)
        self.assertEqual([budget.__class__.objects.get(id=budget.id).po_committed_budget for budget in budgets], [Decimal("0.00"), Decimal("0.00")])
        for activity in activities:
            activity.refresh_from_db()
            self.assertEqual(activity.status, "CANCELLED")
        duplicate_release = self.client.patch(
            f"/api/purchase-orders/{po.id}/reject/", {"remarks": "Again"}, format="json"
        )
        self.assertEqual(duplicate_release.status_code, 404)

    def test_consolidated_award_rejects_missing_ppmp_or_department_budget_lineage(self):
        rfq, _, prs, items, activities = self.create_award_ready_consolidated_rfq()
        items[0].ppmp_item = None
        items[0].save(update_fields=["ppmp_item"])
        missing_ppmp = self.award_consolidated_rfq(rfq)
        self.assertEqual(missing_ppmp.status_code, 400)
        self.assertTrue(any("PPMPItem" in row["reason"] for row in missing_ppmp.data["errors"]))
        self.assertIn(prs[0].pr_number, str(missing_ppmp.data["errors"]))
        self.assertEqual(RFQ.objects.get(id=rfq.id).status, "RECOMMENDED")

        rfq2, _, _, items2, _ = self.create_award_ready_consolidated_rfq()
        ppmp = items2[0].ppmp_item.ppmp
        ppmp.department_budget = None
        ppmp.save(update_fields=["department_budget"])
        missing_budget = self.award_consolidated_rfq(rfq2)
        self.assertEqual(missing_budget.status_code, 400)
        self.assertTrue(any("no DepartmentBudget" in row["reason"] for row in missing_budget.data["errors"]))

    def test_consolidated_award_rejects_wrong_budget_and_source_quantities(self):
        rfq, _, _, items, _ = self.create_award_ready_consolidated_rfq()
        ppmp = items[0].ppmp_item.ppmp
        wrong_budget = items[1].ppmp_item.ppmp.department_budget
        ppmp.department_budget = wrong_budget
        ppmp.save(update_fields=["department_budget"])
        wrong_department = self.award_consolidated_rfq(rfq)
        self.assertEqual(wrong_department.status_code, 400)
        self.assertTrue(any("does not match the source PR department" in row["reason"] for row in wrong_department.data["errors"]))

        rfq2, _, _, items2, _ = self.create_award_ready_consolidated_rfq()
        row = RFQItemAllocation.objects.filter(rfq_item__rfq=rfq2).order_by("pr_item_id").first()
        row.quantity = Decimal("6.00")
        row.save(update_fields=["quantity"])
        invalid_quantity = self.award_consolidated_rfq(rfq2)
        self.assertEqual(invalid_quantity.status_code, 400)
        self.assertTrue(any("quantity" in str(error).lower() or "exceed" in str(error).lower() for error in invalid_quantity.data["errors"]))

    def test_consolidated_award_activity_failure_rolls_back_all_award_changes(self):
        rfq, quotation, prs, _, activities = self.create_award_ready_consolidated_rfq()
        original_save = ProcurementActivity.save
        calls = {"count": 0}

        def fail_second_activity_save(instance, *args, **kwargs):
            calls["count"] += 1
            if calls["count"] == 2:
                raise RuntimeError("forced participating activity failure")
            return original_save(instance, *args, **kwargs)

        with patch("procurement.models.ProcurementActivity.save", new=fail_second_activity_save):
            with self.assertRaises(RuntimeError):
                self.award_consolidated_rfq(rfq)

        rfq.refresh_from_db()
        quotation.refresh_from_db()
        self.assertEqual(rfq.status, "RECOMMENDED")
        self.assertEqual(quotation.status, "RECOMMENDED")
        self.assertIsNone(rfq.awarded_quotation_id)
        self.assertFalse(AuditLog.objects.filter(action="RFQ_AWARDED", record_id__in=[str(pr.id) for pr in prs]).exists())
        self.assertEqual(list(ProcurementActivity.objects.filter(id__in=[row.id for row in activities]).values_list("status", flat=True)), ["BAC_IN_PROGRESS", "BAC_IN_PROGRESS"])

    def test_database_allocation_failure_rolls_back_the_entire_draft(self):
        pr_a, _, item_a = self.make_purchase_request(standardized_item=self.standardized_item)
        pr_b, _, item_b = self.make_purchase_request(
            department=self.department_b,
            standardized_item=self.standardized_item,
        )

        with patch(
            "rfq.views.RFQItemAllocation.objects.create",
            side_effect=IntegrityError("forced allocation failure"),
        ):
            with self.assertRaises(IntegrityError):
                self.client.post(
                    "/api/rfq/consolidation/create/",
                    {
                        "purchase_request_ids": self.selected_ids(pr_a, pr_b),
                        "closing_date": (timezone.now() + timedelta(days=7)).isoformat(),
                        "items": [{"allocations": [
                            {"pr_item_id": str(item_a.id), "quantity": "1.00"},
                            {"pr_item_id": str(item_b.id), "quantity": "1.00"},
                        ]}],
                    },
                    format="json",
                )

        self.assertEqual(RFQ.objects.count(), 0)
        self.assertEqual(RFQPurchaseRequest.objects.count(), 0)
        self.assertEqual(RFQItem.objects.count(), 0)
        self.assertEqual(RFQItemAllocation.objects.count(), 0)

    def test_legacy_single_pr_creation_still_creates_a_usable_legacy_draft(self):
        pr, _, source_item = self.make_purchase_request(standardized_item=self.standardized_item)
        response = self.client.post(
            f"/api/rfq/create/{pr.id}/",
            {"closing_date": (timezone.now() + timedelta(days=7)).isoformat()},
            format="json",
        )
        self.assertEqual(response.status_code, 200, response.data)
        rfq = RFQ.objects.get(purchase_request=pr)
        self.assertEqual(RFQPurchaseRequest.objects.filter(rfq=rfq).count(), 1)
        allocation = RFQItemAllocation.objects.get(rfq_item__rfq=rfq)
        self.assertEqual(allocation.pr_item_id, source_item.id)
        self.assertEqual(allocation.quantity, Decimal(source_item.quantity))

        RFQSupplier.objects.create(rfq=rfq, supplier=self.supplier)
        self.client.force_authenticate(user=self.bac)
        publish = self.client.patch(f"/api/rfq/{rfq.id}/publish/", {}, format="json")
        self.assertEqual(publish.status_code, 200, publish.data)

    def test_legacy_supplier_quotation_evaluation_award_and_po_still_work(self):
        pr, _, source_item = self.make_purchase_request(standardized_item=self.standardized_item)
        created = self.client.post(
            f"/api/rfq/create/{pr.id}/",
            {"closing_date": (timezone.now() + timedelta(days=7)).isoformat()},
            format="json",
        )
        self.assertEqual(created.status_code, 200, created.data)
        rfq = RFQ.objects.get(purchase_request=pr)

        invite = self.client.post(
            f"/api/rfq/{rfq.id}/invite-suppliers/",
            {"supplier_ids": [str(self.supplier.id)]},
            format="json",
        )
        self.assertEqual(invite.status_code, 200, invite.data)
        self.client.force_authenticate(user=self.bac)
        published = self.client.patch(f"/api/rfq/{rfq.id}/publish/", {}, format="json")
        self.assertEqual(published.status_code, 200, published.data)

        self.client.force_authenticate(user=self.supplier_user)
        quotation_response = self.client.post(
            f"/api/rfq/{rfq.id}/submit-quotation/",
            {
                "file_url": "https://example.test/legacy-quote.pdf",
                "items": [{
                    "pr_item_id": str(source_item.id),
                    "item_name": source_item.item_name,
                    "specifications": source_item.specification,
                    "unit_price": "230.00",
                }],
            },
            format="json",
        )
        self.assertEqual(quotation_response.status_code, 200, quotation_response.data)
        from rfq.models import Quotation, QuotationItem
        quotation = Quotation.objects.get(rfq=rfq)
        self.assertEqual(QuotationItem.objects.get(quotation=quotation).pr_item_id, source_item.id)

        self.client.force_authenticate(user=self.bac)
        self.client.patch(f"/api/rfq/{rfq.id}/close/", {}, format="json")
        recommendation = self.client.post(
            f"/api/rfq/evaluation/{rfq.id}/recommend/",
            {"quotation_id": str(quotation.id)},
            format="json",
        )
        self.assertEqual(recommendation.status_code, 200, recommendation.data)
        self.client.force_authenticate(user=self.head)
        approval = self.client.post(f"/api/rfq/{rfq.id}/approve/", {}, format="json")
        self.assertEqual(approval.status_code, 200, approval.data)
        generated_po = self.client.post(f"/api/purchase-orders/generate/{rfq.id}/", {}, format="json")
        self.assertEqual(generated_po.status_code, 200, generated_po.data)
        po = PurchaseOrder.objects.get(rfq=rfq)
        issued_po = self.issue_po(po)
        self.assertEqual(issued_po.status_code, 200, issued_po.data)
        self.client.force_authenticate(user=self.supplier_user)
        accepted_po = self.client.patch(f"/api/purchase-orders/{po.id}/accept/", {}, format="json")
        self.assertEqual(accepted_po.status_code, 200, accepted_po.data)
        po.refresh_from_db()
        self.assertEqual(po.status, "ACCEPTED")

    def test_direct_acquisition_po_budget_acceptance_and_rejection_regression(self):
        records = []
        for department, amount in (
            (self.department_a, Decimal("700.00")),
            (self.department_b, Decimal("300.00")),
        ):
            pr, activity, item = self.make_purchase_request(
                department=department,
                method="DIRECT_ACQUISITION",
                activity_status="IN_PROGRESS",
            )
            pr.total_amount = Decimal("1000.00")
            pr.save(update_fields=["total_amount"])
            self.client.force_authenticate(user=self.head)
            generated = self.client.post(
                f"/api/purchase-orders/generate-direct-acquisition/{activity.id}/",
                {
                    "supplier_id": str(self.supplier.id),
                    "agreed_amount": str(amount),
                    "supplier_selection_basis": "Regression test supplier selection",
                },
                format="json",
            )
            self.assertEqual(generated.status_code, 200, generated.data)
            po = PurchaseOrder.objects.get(procurement_activity=activity)
            self.assertEqual(po.amount, amount)
            duplicate = self.client.post(
                f"/api/purchase-orders/generate-direct-acquisition/{activity.id}/",
                {
                    "supplier_id": str(self.supplier.id),
                    "agreed_amount": str(amount),
                    "supplier_selection_basis": "Duplicate request",
                },
                format="json",
            )
            self.assertEqual(duplicate.status_code, 400)
            self.assertEqual(self.issue_po(po).status_code, 200)
            budget = DepartmentBudget.objects.get(id=item.ppmp_item.ppmp.department_budget_id)
            budget.refresh_from_db()
            self.assertEqual(budget.po_committed_budget, amount)
            records.append((po, budget))

        self.client.force_authenticate(user=self.supplier_user)
        accepted_po, accepted_budget = records[0]
        accepted = self.client.patch(f"/api/purchase-orders/{accepted_po.id}/accept/", {}, format="json")
        self.assertEqual(accepted.status_code, 200, accepted.data)
        accepted_budget.refresh_from_db()
        self.assertEqual(accepted_budget.po_committed_budget, Decimal("700.00"))

        rejected_po, rejected_budget = records[1]
        rejected = self.client.patch(
            f"/api/purchase-orders/{rejected_po.id}/reject/",
            {"remarks": "Regression test"},
            format="json",
        )
        self.assertEqual(rejected.status_code, 200, rejected.data)
        rejected_budget.refresh_from_db()
        self.assertEqual(rejected_budget.po_committed_budget, Decimal("0.00"))
        repeated = self.client.patch(
            f"/api/purchase-orders/{rejected_po.id}/reject/",
            {"remarks": "Repeated"},
            format="json",
        )
        self.assertNotEqual(repeated.status_code, 200)

    def test_internal_rfq_list_summarizes_legacy_and_consolidated_sources(self):
        pr_a, _, _ = self.make_purchase_request(department=self.department_a)
        pr_b, _, _ = self.make_purchase_request(department=self.department_b)
        legacy = self.make_internal_rfq(
            "RFQ-LIST-LEGACY", purchase_request=pr_a, source_prs=(pr_a,), status="CLOSED"
        )
        consolidated = self.make_internal_rfq(
            "RFQ-LIST-CONSOLIDATED", source_prs=(pr_a, pr_b), status="AWARDED"
        )

        response = self.client.get("/api/rfq/")

        self.assertEqual(response.status_code, 200, response.data)
        rows = {row["id"]: row for row in response.data["data"]}
        legacy_data = rows[str(legacy.id)]
        consolidated_data = rows[str(consolidated.id)]
        self.assertEqual(legacy_data["rfq_type"], "LEGACY")
        self.assertFalse(legacy_data["is_consolidated"])
        self.assertEqual(legacy_data["pr_number"], pr_a.pr_number)
        self.assertEqual(legacy_data["department_name"], self.department_a.name)
        self.assertEqual(legacy_data["participating_pr_count"], 1)
        self.assertEqual(legacy_data["purchase_requests"][0]["id"], str(pr_a.id))
        self.assertEqual(legacy_data["procurement_method"], "SMALL_VALUE_PROCUREMENT")
        self.assertEqual(legacy_data["status"], "CLOSED")
        self.assertIn("closing_date", legacy_data)
        self.assertIn("created_at", legacy_data)

        self.assertEqual(consolidated_data["rfq_type"], "CONSOLIDATED")
        self.assertTrue(consolidated_data["is_consolidated"])
        self.assertIsNone(consolidated_data["pr_number"])
        self.assertEqual(consolidated_data["participating_pr_count"], 2)
        self.assertEqual(
            {row["id"] for row in consolidated_data["purchase_requests"]},
            {str(pr_a.id), str(pr_b.id)},
        )
        self.assertEqual(
            {row["name"] for row in consolidated_data["participating_departments"]},
            {self.department_a.name, self.department_b.name},
        )
        self.assertEqual(consolidated_data["procurement_method"], "SMALL_VALUE_PROCUREMENT")
        self.assertEqual(consolidated_data["status"], "AWARDED")

    def test_internal_rfq_details_return_per_pr_and_shared_app_context(self):
        pr_a, _, _ = self.make_purchase_request(department=self.department_a)
        pr_b, _, _ = self.make_purchase_request(department=self.department_b)
        consolidated = self.make_internal_rfq(
            "RFQ-DETAIL-CONSOLIDATED", source_prs=(pr_a, pr_b)
        )
        legacy = self.make_internal_rfq(
            "RFQ-DETAIL-LEGACY", purchase_request=pr_a, source_prs=(pr_a,)
        )

        consolidated_response = self.client.get(f"/api/rfq/{consolidated.id}/")
        self.assertEqual(consolidated_response.status_code, 200, consolidated_response.data)
        consolidated_data = consolidated_response.data["data"]
        expected_app = {
            "id": str(self.app_2026.id),
            "fiscal_year": 2026,
            "status": self.app_2026.status,
        }
        self.assertEqual(consolidated_data["rfq_type"], "CONSOLIDATED")
        self.assertTrue(consolidated_data["planning_context"]["is_shared"])
        self.assertEqual(consolidated_data["planning_context"]["app"], expected_app)
        self.assertEqual(consolidated_data["planning_context"]["fiscal_year"], 2026)
        self.assertEqual(
            {pr["app"]["id"] for pr in consolidated_data["purchase_requests"]},
            {str(self.app_2026.id)},
        )
        self.assertEqual(
            {pr["fiscal_year"] for pr in consolidated_data["purchase_requests"]},
            {2026},
        )

        legacy_response = self.client.get(f"/api/rfq/{legacy.id}/")
        self.assertEqual(legacy_response.status_code, 200, legacy_response.data)
        legacy_data = legacy_response.data["data"]
        self.assertEqual(legacy_data["rfq_type"], "LEGACY")
        self.assertEqual(legacy_data["purchase_request"]["app"], expected_app)
        self.assertEqual(legacy_data["purchase_request"]["fiscal_year"], 2026)

        self.client.force_authenticate(user=self.supplier_user)
        self.assertEqual(self.client.get("/api/rfq/").status_code, 403)
        self.assertEqual(self.client.get(f"/api/rfq/{consolidated.id}/").status_code, 403)

    def test_internal_rfq_endpoints_exclude_cross_tenant_source_prs(self):
        foreign_pr, _, foreign_item = self.make_purchase_request(
            tenant=self.other_tenant,
            department=self.other_department,
            app=self.other_app,
            standardized_item=self.other_standardized_item,
        )
        rfq = self.make_internal_rfq("RFQ-CROSS-TENANT-SOURCE", source_prs=(foreign_pr,))
        rfq_item = RFQItem.objects.create(
            rfq=rfq,
            item_name=foreign_item.item_name,
            specification=foreign_item.specification,
            unit=foreign_item.unit,
            quantity=Decimal("1.00"),
        )
        RFQItemAllocation.objects.create(
            rfq_item=rfq_item, pr_item=foreign_item, quantity=Decimal("1.00")
        )

        listed = self.client.get("/api/rfq/")
        row = next(item for item in listed.data["data"] if item["id"] == str(rfq.id))
        self.assertEqual(row["participating_pr_count"], 0)
        self.assertEqual(row["purchase_requests"], [])
        self.assertEqual(row["participating_departments"], [])

        details = self.client.get(f"/api/rfq/{rfq.id}/")
        self.assertEqual(details.status_code, 200, details.data)
        payload = details.data["data"]
        self.assertEqual(payload["purchase_requests"], [])
        self.assertFalse(payload["planning_context"]["is_shared"])
        self.assertIsNone(payload["planning_context"]["app"])
        self.assertEqual(payload["items"][0]["allocations"], [])
        self.assertNotIn(foreign_pr.pr_number, str(payload))
        self.assertNotIn(self.other_department.name, str(payload))
        self.assertNotIn(str(self.other_app.id), str(payload))

        other_user = get_user_model().objects.create_user(
            username="cross-tenant-rfq-reader", password="test",
            role="PROCUREMENT_STAFF", tenant=self.other_tenant,
        )
        foreign_tenant_rfq = RFQ.objects.create(
            tenant=self.other_tenant,
            purchase_request=foreign_pr,
            rfq_number="RFQ-OTHER-TENANT-LIST",
            title="Other tenant RFQ",
            closing_date=timezone.now() + timedelta(days=7),
            created_by=other_user,
        )
        self.client.force_authenticate(user=other_user)
        other_tenant_list = self.client.get("/api/rfq/")
        self.assertEqual(other_tenant_list.status_code, 200, other_tenant_list.data)
        self.assertEqual([row["id"] for row in other_tenant_list.data["data"]], [str(foreign_tenant_rfq.id)])
        forbidden_tenant = self.client.get(f"/api/rfq/{rfq.id}/")
        self.assertEqual(forbidden_tenant.status_code, 404)

    def test_rfq_list_query_count_does_not_grow_with_participant_count(self):
        prs = [
            self.make_purchase_request(
                department=self.department_a if index % 2 == 0 else self.department_b,
                item_name=f"List item {index}",
            )[0]
            for index in range(12)
        ]
        self.make_internal_rfq("RFQ-LIST-MANY-SOURCES", source_prs=prs)

        with CaptureQueriesContext(connection) as captured:
            response = self.client.get("/api/rfq/")

        self.assertEqual(response.status_code, 200, response.data)
        select_queries = [query for query in captured.captured_queries if query["sql"].lstrip().upper().startswith("SELECT")]
        self.assertLess(len(select_queries), 12, [query["sql"] for query in select_queries])
