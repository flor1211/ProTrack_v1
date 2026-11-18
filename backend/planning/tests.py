from decimal import Decimal
import json
from types import SimpleNamespace
from unittest.mock import patch
from uuid import uuid4

from django.test import SimpleTestCase, TestCase
from django.db import IntegrityError, connection, transaction
from django.utils import timezone
from django.test.utils import CaptureQueriesContext
from rest_framework.test import APIRequestFactory, force_authenticate

from departments.models import Department
from compliance.models import (
    ItemCategory,
    ProcurementCategory,
    ProcurementKnowledgeBase,
    StandardizedItem,
)
from procurement.models import Product, PurchaseRequest
from planning.models import (
    APP,
    DepartmentBudget,
    FiscalYear,
    PPMP,
    PPMPItem,
    PPMPProcurementClassificationAnalysis,
)
from planning.utils import synchronize_apps_for_ppmp
from planning.views import (
    analyze_ppmp_procurement_classification,
    add_ppmp_items,
    attach_ppmps_to_app,
    delete_ppmp_item,
    update_ppmp_item,
    review_ppmp_procurement_classification,
    set_ppmp_proposed_classification,
    submit_app,
    approve_app,
    reject_app,
    create_ppmp,
    procurement_list_ppmps,
    procurement_ppmp_detail,
)
from planning.procurement_classification_service import (
    AUTHORITATIVE_GUIDANCE_VERSION,
    AuthoritativeGuidanceUnavailable,
    build_ppmp_classification_context,
    classify_ppmp_with_ai,
    get_authoritative_classification_guidance,
    ppmp_classification_fingerprint,
)
from auditlogs.models import AuditLog
from tenants.models import Tenant
from users.models import User
from procurement.services import validate_pr_budget


class APPBudgetSynchronizationTests(TestCase):
    def setUp(self):
        self.tenant = Tenant.objects.create(
            organization_name="Tenant One", subdomain="tenant-one"
        )
        self.department = Department.objects.create(
            tenant=self.tenant, name="Engineering", code="ENG"
        )
        self.user = User.objects.create_user(
            username="dept-head", password="pw", tenant=self.tenant,
            department=self.department, role="DEPARTMENT_HEAD"
        )
        self.fiscal_year = FiscalYear.objects.create(
            tenant=self.tenant, year=2026,
            start_date="2026-01-01", end_date="2026-12-31"
        )
        self.budget = DepartmentBudget.objects.create(
            tenant=self.tenant, department=self.department,
            fiscal_year=self.fiscal_year,
            source_of_funds="General Fund", allocated_budget=Decimal("10000.00")
        )
        self.ppmp = PPMP.objects.create(
            tenant=self.tenant, department=self.department,
            department_budget=self.budget, created_by=self.user,
            fiscal_year=2026, total_budget=Decimal("300.00")
        )
        self.item = PPMPItem.objects.create(
            ppmp=self.ppmp, requested_product_name="Paper",
            specification="A4", reason="Office use", quantity=2,
            unit="ream", estimated_unit_cost=Decimal("150.00"),
            status="FOR_REVIEW"
        )
        procurement_category = ProcurementCategory.objects.create(name="Supplies")
        item_category = ItemCategory.objects.create(
            tenant=self.tenant, procurement_category=procurement_category,
            name="Office Supplies"
        )
        standardized_item = StandardizedItem.objects.create(
            tenant=self.tenant, item_category=item_category, name="Paper"
        )
        self.product = Product.objects.create(
            tenant=self.tenant, name="Paper", procurement_category=procurement_category,
            item_category=item_category, standardized_item=standardized_item,
            unit="ream", status="APPROVED"
        )
        self.factory = APIRequestFactory()

    def make_app(self, status="DRAFT", fiscal_year=2026, tenant=None):
        return APP.objects.create(
            tenant=tenant or self.tenant, fiscal_year=fiscal_year,
            status=status, total_budget=Decimal("0.00")
        )

    def invoke(self, view, method, path, data, *args):
        request = getattr(self.factory, method)(path, data, format="json")
        force_authenticate(request, user=self.user)
        return view(request, *args)

    def test_sync_updates_each_app_status(self):
        for status in ("DRAFT", "SUBMITTED", "APPROVED", "REJECTED"):
            with self.subTest(status=status):
                app = self.make_app(status=status)
                app.ppmps.add(self.ppmp)
                self.ppmp.total_budget = Decimal("345.67")
                self.ppmp.save(update_fields=["total_budget"])

                synchronize_apps_for_ppmp(self.ppmp)

                app.refresh_from_db()
                self.assertEqual(app.total_budget, Decimal("345.67"))
                app.delete()  # APP is unique per tenant and fiscal year.

    def test_sync_sums_multiple_ppmps_and_updates_every_association(self):
        app = self.make_app()
        other_ppmp = PPMP.objects.create(
            tenant=self.tenant, department=self.department,
            department_budget=self.budget, created_by=self.user,
            fiscal_year=2026, total_budget=Decimal("125.25")
        )
        app.ppmps.add(self.ppmp, other_ppmp)
        # The through relation supports multiple APPs; this second APP uses
        # another tenant because of the existing per-tenant/FY uniqueness rule.
        other_tenant = Tenant.objects.create(
            organization_name="Tenant Two", subdomain="tenant-two"
        )
        second_app = self.make_app(tenant=other_tenant)
        second_app.ppmps.add(self.ppmp)

        self.ppmp.total_budget = Decimal("200.00")
        self.ppmp.save(update_fields=["total_budget"])
        synchronize_apps_for_ppmp(self.ppmp)

        app.refresh_from_db()
        second_app.refresh_from_db()
        self.assertEqual(app.total_budget, Decimal("325.25"))
        # Cross-tenant associations are ignored by the tenant boundary.
        self.assertEqual(second_app.total_budget, Decimal("0.00"))

    def test_sync_excludes_other_tenants_and_fiscal_years(self):
        app = self.make_app()
        app.ppmps.add(self.ppmp)
        wrong_year_app = self.make_app(fiscal_year=2027)
        wrong_year_app.ppmps.add(self.ppmp)
        other_tenant = Tenant.objects.create(
            organization_name="Other", subdomain="other"
        )
        wrong_tenant_app = self.make_app(tenant=other_tenant)
        wrong_tenant_app.ppmps.add(self.ppmp)

        self.ppmp.total_budget = Decimal("789.10")
        self.ppmp.save(update_fields=["total_budget"])
        synchronize_apps_for_ppmp(self.ppmp)

        app.refresh_from_db()
        wrong_year_app.refresh_from_db()
        wrong_tenant_app.refresh_from_db()
        self.assertEqual(app.total_budget, Decimal("789.10"))
        self.assertEqual(wrong_year_app.total_budget, Decimal("0.00"))
        self.assertEqual(wrong_tenant_app.total_budget, Decimal("0.00"))

    def test_add_item_synchronizes_attached_app(self):
        app = self.make_app(status="APPROVED")
        app.ppmps.add(self.ppmp)
        response = self.invoke(
            add_ppmp_items, "post", "/items/",
            {"requested_product_name": "Pens", "specification": "Blue",
             "reason": "Office", "quantity": 3, "unit": "box",
             "estimated_unit_cost": "12.35",
             "quarter_allocations": [{"quarter": "Q1", "quantity": 3}]},
            self.ppmp.id,
        )
        self.assertEqual(response.status_code, 201)
        app.refresh_from_db()
        self.assertEqual(app.total_budget, Decimal("337.05"))

    def test_quantity_and_unit_cost_updates_synchronize_app(self):
        app = self.make_app(status="SUBMITTED")
        app.ppmps.add(self.ppmp)
        response = self.invoke(
            update_ppmp_item, "patch", "/items/",
            {"product": str(self.product.id), "quantity": 3,
             "quarter_allocations": [{"quarter": "Q1", "quantity": 3}]},
            self.item.id,
        )
        self.assertEqual(response.status_code, 200)
        app.refresh_from_db()
        self.assertEqual(app.total_budget, Decimal("450.00"))

        response = self.invoke(
            update_ppmp_item, "patch", "/items/",
            {"product": str(self.product.id), "estimated_unit_cost": "175.25"},
            self.item.id,
        )
        self.assertEqual(response.status_code, 200)
        app.refresh_from_db()
        self.assertEqual(app.total_budget, Decimal("525.75"))

    def test_delete_item_synchronizes_app(self):
        app = self.make_app(status="REJECTED")
        app.ppmps.add(self.ppmp)
        response = self.invoke(
            delete_ppmp_item, "delete", "/items/", {}, self.item.id
        )
        self.assertEqual(response.status_code, 200)
        app.refresh_from_db()
        self.assertEqual(app.total_budget, Decimal("0.00"))

    def test_attach_is_additive_and_duplicate_safe(self):
        app = self.make_app(status="APPROVED")
        existing = PPMP.objects.create(
            tenant=self.tenant, department=self.department,
            department_budget=self.budget, created_by=self.user,
            fiscal_year=2026, total_budget=Decimal("75.00")
        )
        app.ppmps.add(existing)
        app.total_budget = existing.total_budget
        app.save(update_fields=["total_budget"])
        self.user.role = "PROCUREMENT_STAFF"
        self.user.save(update_fields=["role"])

        response = self.invoke(
            attach_ppmps_to_app, "patch", "/attach/",
            {"ppmp_ids": [str(self.ppmp.id)]}, app.id,
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["attached_ppmps"], 1)
        self.assertSetEqual(set(app.ppmps.values_list("id", flat=True)), {existing.id, self.ppmp.id})
        app.refresh_from_db()
        self.assertEqual(app.total_budget, Decimal("375.00"))

        response = self.invoke(
            attach_ppmps_to_app, "patch", "/attach/",
            {"ppmp_ids": [str(self.ppmp.id), str(self.ppmp.id)]}, app.id,
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["attached_ppmps"], 0)
        self.assertEqual(app.ppmps.count(), 2)
        self.assertEqual(AuditLog.objects.filter(action="ATTACHED_PPMPS").count(), 1)

    def test_attach_rejects_cross_tenant_and_cross_fiscal_year_ppmps(self):
        app = self.make_app()
        self.user.role = "PROCUREMENT_STAFF"
        self.user.save(update_fields=["role"])
        other_tenant = Tenant.objects.create(
            organization_name="Other", subdomain="other-attach"
        )
        other_department = Department.objects.create(
            tenant=other_tenant, name="Other Dept"
        )
        other_user = User.objects.create_user(
            username="other-head", password="pw", tenant=other_tenant,
            department=other_department, role="DEPARTMENT_HEAD"
        )
        cross_tenant_ppmp = PPMP.objects.create(
            tenant=other_tenant, department=other_department,
            created_by=other_user, fiscal_year=2026
        )
        other_year_ppmp = PPMP.objects.create(
            tenant=self.tenant, department=self.department,
            department_budget=self.budget, created_by=self.user,
            fiscal_year=2027
        )

        for ppmp in (cross_tenant_ppmp, other_year_ppmp):
            response = self.invoke(
                attach_ppmps_to_app, "patch", "/attach/",
                {"ppmp_ids": [str(ppmp.id)]}, app.id,
            )
            self.assertEqual(response.status_code, 400)
        self.assertEqual(app.ppmps.count(), 0)

    def test_only_procurement_staff_can_attach(self):
        app = self.make_app()
        response = self.invoke(
            attach_ppmps_to_app, "patch", "/attach/",
            {"ppmp_ids": [str(self.ppmp.id)]}, app.id,
        )
        self.assertEqual(response.status_code, 403)

    @patch("planning.views.synchronize_app_budget", side_effect=RuntimeError("sync failed"))
    def test_attach_sync_failure_rolls_back_relationship(self, _sync):
        app = self.make_app()
        self.user.role = "PROCUREMENT_STAFF"
        self.user.save(update_fields=["role"])
        with self.assertRaises(RuntimeError):
            self.invoke(
                attach_ppmps_to_app, "patch", "/attach/",
                {"ppmp_ids": [str(self.ppmp.id)]}, app.id,
            )
        app.refresh_from_db()
        self.assertEqual(app.ppmps.count(), 0)
        self.assertEqual(app.total_budget, Decimal("0.00"))

    @patch("planning.views.synchronize_apps_for_ppmp", side_effect=RuntimeError("sync failed"))
    def test_sync_failure_rolls_back_item_and_budget_updates(self, _sync):
        app = self.make_app()
        app.ppmps.add(self.ppmp)
        with self.assertRaises(RuntimeError):
            self.invoke(
                add_ppmp_items, "post", "/items/",
                {"requested_product_name": "Pens", "specification": "Blue",
                 "reason": "Office", "quantity": 3, "unit": "box",
                 "estimated_unit_cost": "12.35",
                 "quarter_allocations": [{"quarter": "Q1", "quantity": 3}]},
                self.ppmp.id,
            )
        self.ppmp.refresh_from_db()
        app.refresh_from_db()
        self.assertEqual(self.ppmp.total_budget, Decimal("300.00"))
        self.assertEqual(app.total_budget, Decimal("0.00"))
        self.assertEqual(self.ppmp.items.count(), 1)

    def test_pr_budget_validation_uses_synchronized_app_total(self):
        app = self.make_app(status="APPROVED")
        app.ppmps.add(self.ppmp)
        self.ppmp.total_budget = Decimal("500.00")
        self.ppmp.save(update_fields=["total_budget"])
        synchronize_apps_for_ppmp(self.ppmp)
        pr = PurchaseRequest.objects.create(
            tenant=self.tenant, department=self.department, app=app,
            created_by=self.user, pr_number="PR-TEST-1", purpose="Supplies",
            total_amount=Decimal("450.00")
        )

        app.refresh_from_db()
        self.assertEqual(app.total_budget, Decimal("500.00"))
        validate_pr_budget(pr)
        pr.total_amount = Decimal("500.01")
        with self.assertRaises(ValueError):
            validate_pr_budget(pr)


class _InMemoryKnowledgeRecords(list):
    def filter(self, **criteria):
        records = list(self)
        if "active" in criteria:
            records = [record for record in records if record.active is criteria["active"]]
        if "knowledge_type__in" in criteria:
            allowed = criteria["knowledge_type__in"]
            records = [record for record in records if record.knowledge_type in allowed]
        return _InMemoryKnowledgeRecords(records)

    def order_by(self, *fields):
        return _InMemoryKnowledgeRecords(sorted(
            self,
            key=lambda record: tuple(getattr(record, field) for field in fields),
        ))


class AuthoritativeGuidanceValidationUnitTests(SimpleTestCase):
    def setUp(self):
        self.records = [
            self.make_record(
                "specs",
                "Technical Specifications",
                "RULE",
                "For goods, specifications should be performance-based and state relevant standards.",
                "Republic Act No. 12009, IRR, Section 11.1\u201311.2",
            ),
            self.make_record(
                "mixed",
                "Definition of Procurement and Mixed Procurement",
                "DEFINITION",
                "Procurement refers to acquisition of Goods, Consulting Services, and contracting of Infrastructure Projects. "
                "For a project involving mixed procurement, its nature is determined based on the primary purpose of the project.",
                "Republic Act No. 12009, IRR, Section 5(z)",
            ),
            self.make_record(
                "cse",
                "Definition of Common-Use Supplies and Equipment",
                "DEFINITION",
                "Common-Use Supplies and Equipment refer to Goods used repetitively in day-to-day operations and included in the PhilGEPS catalogue.",
                "Republic Act No. 12009, IRR, Section 5(h)",
            ),
            self.make_record(
                "consulting",
                "Definition of Consulting Services",
                "DEFINITION",
                "Consulting Services refer to services requiring adequate external technical and professional expertise beyond the capability or capacity of government.",
                "Republic Act No. 12009, IRR, Section 5(i)",
            ),
            self.make_record(
                "infrastructure",
                "Definition of Infrastructure Projects",
                "DEFINITION",
                "Infrastructure Projects include construction, improvement, rehabilitation, repair, and maintenance of government infrastructure and civil works.",
                "Republic Act No. 12009, IRR, Section 5(r)",
            ),
            self.make_record(
                "goods",
                "Definition of Goods",
                "DEFINITION",
                "Goods refer to items, supplies, and materials, including equipment, furniture, stationery, and personal property. Goods include general support services except Consulting Services and Infrastructure Projects.",
                "Republic Act No. 12009, Section 5 - Definitions",
            ),
        ]

    def make_record(self, record_id, title, knowledge_type, content, source_reference, active=True):
        record = SimpleNamespace(
            pk=record_id,
            id=record_id,
            title=title,
            knowledge_type=knowledge_type,
            content=content,
            source_reference=source_reference,
            active=active,
            updated_at=timezone.now(),
        )
        record.get_knowledge_type_display = lambda: knowledge_type.title()
        return record

    def get_guidance(self, records=None, version=None):
        records = self.records if records is None else records
        manager_filter = patch.object(
            ProcurementKnowledgeBase.objects,
            "filter",
            side_effect=lambda **criteria: _InMemoryKnowledgeRecords(records).filter(**criteria),
        )
        with manager_filter:
            if version is None:
                return get_authoritative_classification_guidance()
            with patch(
                "planning.procurement_classification_service.AUTHORITATIVE_GUIDANCE_VERSION",
                version,
            ):
                return get_authoritative_classification_guidance()

    def assert_guidance_unavailable(self, records=None, version=None):
        with self.assertRaises(AuthoritativeGuidanceUnavailable):
            self.get_guidance(records=records, version=version)

    def test_textual_section_citations_are_accepted_and_preserved(self):
        guidance = self.get_guidance()
        self.assertEqual(len(guidance["snapshot"]), 6)
        self.assertIn("Republic Act No. 12009, IRR, Section 5(h)", guidance["content"])
        self.assertIn("Republic Act No. 12009, Section 5 - Definitions", guidance["content"])
        self.assertEqual(guidance["authority_version"], AUTHORITATIVE_GUIDANCE_VERSION)

    def test_all_three_classification_definitions_are_required(self):
        for record_id in ("goods", "infrastructure", "consulting"):
            with self.subTest(missing_record=record_id):
                self.assert_guidance_unavailable(
                    records=[record for record in self.records if record.pk != record_id]
                )

    def test_ra_12009_and_irr_citations_are_required(self):
        no_ra_citation = [
            self.make_record(
                record.pk,
                record.title,
                record.knowledge_type,
                record.content,
                record.source_reference.replace("Republic Act No. 12009", "Republic Act No. 9184"),
                record.active,
            )
            for record in self.records
        ]
        self.assert_guidance_unavailable(records=no_ra_citation)

        no_irr_citation = [
            self.make_record(
                record.pk,
                record.title,
                record.knowledge_type,
                record.content,
                record.source_reference.replace(", IRR", ""),
                record.active,
            )
            for record in self.records
        ]
        self.assert_guidance_unavailable(records=no_irr_citation)

    def test_gppb_resolution_02_2025_must_be_in_the_configured_authority_version(self):
        self.assert_guidance_unavailable(
            version="RA 12009 IRR approved by GPPB; Official Gazette dated 2025-02-10"
        )

    def test_inactive_records_are_excluded(self):
        active = [record for record in self.records if record.pk != "goods"]
        inactive_goods = self.make_record(
            "inactive-goods",
            "Definition of Goods",
            "DEFINITION",
            "Goods refer to items, supplies, and materials.",
            "Republic Act No. 12009, IRR, Section 5(n)",
            active=False,
        )
        self.assert_guidance_unavailable(records=active + [inactive_goods])
        self.assert_guidance_unavailable(records=active)

    def test_irrelevant_active_records_are_excluded(self):
        unrelated = self.make_record(
            "unrelated",
            "Definition of Bidder",
            "DEFINITION",
            "A bidder submits an offer in response to procurement requirements.",
            "Republic Act No. 12009, IRR, Section 5(c)",
        )
        guidance = self.get_guidance(records=self.records + [unrelated])
        self.assertNotIn("unrelated", {entry["id"] for entry in guidance["snapshot"]})
        self.assert_guidance_unavailable(records=[unrelated])

    def test_multiple_active_records_are_combined_and_cited(self):
        guidance = self.get_guidance()
        self.assertEqual(
            {entry["id"] for entry in guidance["snapshot"]},
            {record.pk for record in self.records},
        )
        for expected in (
            "Goods refer to items",
            "Infrastructure Projects include construction",
            "Consulting Services refer to services",
            "primary purpose of the project",
        ):
            with self.subTest(expected=expected):
                self.assertIn(expected, guidance["content"])

    def test_relevant_knowledge_base_changes_change_the_guidance_fingerprint(self):
        first_hash = self.get_guidance()["hash"]
        changed = list(self.records)
        updated_goods = self.make_record(
            "goods",
            "Definition of Goods",
            "DEFINITION",
            self.records[-1].content + " The complete statutory definition also covers personal property.",
            self.records[-1].source_reference,
        )
        changed[-1] = updated_goods
        self.assertNotEqual(first_hash, self.get_guidance(records=changed)["hash"])


class PPMPProcurementClassificationTests(TestCase):
    def setUp(self):
        self.tenant = Tenant.objects.create(
            organization_name="Classification Tenant", subdomain="classify-tenant"
        )
        self.department = Department.objects.create(
            tenant=self.tenant, name="Operations", code="OPS"
        )
        self.head = User.objects.create_user(
            username="classification-head", password="pw", tenant=self.tenant,
            department=self.department, role="DEPARTMENT_HEAD"
        )
        self.staff = User.objects.create_user(
            username="classification-staff", password="pw", tenant=self.tenant,
            role="PROCUREMENT_STAFF"
        )
        self.procurement_head = User.objects.create_user(
            username="classification-procurement-head", password="pw",
            tenant=self.tenant, role="PROCUREMENT_HEAD"
        )
        self.fiscal_year = FiscalYear.objects.create(
            tenant=self.tenant, year=2026, start_date="2026-01-01",
            end_date="2026-12-31", is_active=True, created_by=self.head,
        )
        self.department_budget = DepartmentBudget.objects.create(
            tenant=self.tenant, department=self.department,
            fiscal_year=self.fiscal_year, source_of_funds="General Fund",
            allocated_budget=Decimal("100000.00"), created_by=self.head,
        )
        self.authoritative_guidance = ProcurementKnowledgeBase.objects.create(
            title=(
                "Implementing Rules and Regulations of RA No. 12009; "
                "GPPB Resolution No. 02-2025"
            ),
            knowledge_type="DOCUMENT",
            content=(
                "Goods refer to items, supplies, and materials. Infrastructure Projects "
                "include construction and works. Consulting Services refer to external "
                "technical and professional expertise beyond the capability or capacity "
                "of the government. For mixed procurement, the nature is determined "
                "based on the primary purpose of the project."
            ),
            source_reference=(
                "Republic Act No. 12009, IRR, Section 5(h), Section 5(i), "
                "Section 5(n), Section 5(r), Section 5(z); "
                "GPPB Resolution No. 02-2025"
            ),
            active=True,
        )
        self.ppmp = PPMP.objects.create(
            tenant=self.tenant, department=self.department, created_by=self.head,
            fiscal_year=2026, project_description="Improve the public service counter",
            remarks="Provide accessible service to residents",
            proposed_procurement_classification="GOODS",
        )
        self.item = PPMPItem.objects.create(
            ppmp=self.ppmp, requested_product_name="Service counter equipment",
            specification="Supply and configure counter equipment",
            reason="Improve resident service", quantity=2, unit="set",
            estimated_unit_cost=Decimal("500.00"), status="FOR_REVIEW",
        )
        self.factory = APIRequestFactory()

    def invoke(self, view, user, method, data=None, ppmp_id=None):
        request = getattr(self.factory, method)(
            "/classification/", data or {}, format="json"
        )
        force_authenticate(request, user=user)
        return view(request, ppmp_id or self.ppmp.id)

    def make_app(self, status="DRAFT", fiscal_year=None):
        return APP.objects.create(
            tenant=self.tenant,
            fiscal_year=fiscal_year or self.fiscal_year.year,
            status=status,
            total_budget=Decimal("0.00"),
            generated_by=self.staff,
        )

    def call_procurement_ppmp_list(self, user=None):
        request = self.factory.get("/planning/ppmps/all/")
        force_authenticate(request, user=user or self.staff)
        return procurement_list_ppmps(request)

    def mark_classification_approved(self, ppmp=None):
        ppmp = ppmp or self.ppmp
        guidance = get_authoritative_classification_guidance()
        _items, item_context, _incomplete = build_ppmp_classification_context(ppmp)
        data_hash = ppmp_classification_fingerprint(
            ppmp,
            item_context,
            guidance_hash=guidance["hash"],
        )
        ppmp.ai_procurement_classification = "GOODS"
        ppmp.procurement_classification_confidence = Decimal("92.00")
        ppmp.procurement_classification_reasoning = "Supported by official guidance."
        ppmp.procurement_classification_status = "APPROVED"
        ppmp.final_procurement_classification = "GOODS"
        ppmp.procurement_classification_source = "AI"
        ppmp.procurement_classification_data_hash = data_hash
        ppmp.procurement_classification_guidance_hash = guidance["hash"]
        ppmp.procurement_classification_analyzed_at = timezone.now()
        ppmp.procurement_classification_reviewed_at = timezone.now()
        ppmp.procurement_classification_reviewed_by = self.staff
        ppmp.save()
        return PPMPProcurementClassificationAnalysis.objects.create(
            ppmp=ppmp,
            proposed_classification=ppmp.proposed_procurement_classification,
            recommended_classification="GOODS",
            confidence=Decimal("92.00"),
            reasoning=ppmp.procurement_classification_reasoning,
            status="APPROVED",
            validity_status="CURRENT",
            final_classification="GOODS",
            classification_source="AI",
            data_hash=data_hash,
            guidance_hash=guidance["hash"],
            guidance_snapshot=guidance["snapshot"],
            analyzed_by=self.head,
            reviewed_by=self.staff,
            reviewed_at=ppmp.procurement_classification_reviewed_at,
        )

    @patch("planning.views.classify_ppmp_with_ai")
    def test_valid_ai_recommendation_remains_pending_for_staff_review(self, classify):
        classify.return_value = {
            "classification": "GOODS", "confidence": 88,
            "reasoning": "The project deliverables match the supplied guidance.",
        }
        response = self.invoke(
            analyze_ppmp_procurement_classification, self.head, "post"
        )
        self.assertEqual(response.status_code, 200)
        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.ai_procurement_classification, "GOODS")
        self.assertEqual(self.ppmp.procurement_classification_status, "PENDING_REVIEW")
        self.assertIsNone(self.ppmp.final_procurement_classification)
        self.assertEqual(self.ppmp.procurement_classification_analyses.count(), 1)

    def test_ppmp_detail_serializer_exposes_current_classification_validity(self):
        self.mark_classification_approved()
        response = self.invoke(procurement_ppmp_detail, self.staff, "get")
        self.assertEqual(response.status_code, 200)
        data = response.data["data"]
        self.assertEqual(data["procurement_classification_recommendation_validity"], "CURRENT")
        self.assertTrue(data["procurement_classification_is_current"])
        self.assertFalse(data["procurement_classification_analysis_in_progress"])
        self.assertFalse(data["procurement_classification_review_eligible"])

    @patch("planning.views.classify_ppmp_with_ai")
    def test_ppmp_detail_serializer_exposes_active_analysis_lease(self, classify):
        classify.return_value = {
            "classification": "GOODS", "confidence": 68,
            "reasoning": "Needs staff selection.",
        }
        self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        current_response = self.invoke(procurement_ppmp_detail, self.staff, "get")
        self.assertTrue(current_response.data["data"]["procurement_classification_is_current"])
        self.assertTrue(current_response.data["data"]["procurement_classification_review_eligible"])
        self.ppmp.refresh_from_db()
        self.ppmp.procurement_classification_analysis_started_at = timezone.now()
        self.ppmp.procurement_classification_analysis_token = uuid4()
        self.ppmp.save(update_fields=[
            "procurement_classification_analysis_started_at",
            "procurement_classification_analysis_token",
        ])

        response = self.invoke(procurement_ppmp_detail, self.staff, "get")
        data = response.data["data"]
        self.assertEqual(data["procurement_classification_recommendation_validity"], "CURRENT")
        self.assertTrue(data["procurement_classification_is_current"])
        self.assertTrue(data["procurement_classification_analysis_in_progress"])
        self.assertFalse(data["procurement_classification_review_eligible"])

    def test_ppmp_list_includes_classification_fields_without_per_row_queries(self):
        self.mark_classification_approved(self.ppmp)

        with CaptureQueriesContext(connection) as one_row_queries:
            one_row_response = self.call_procurement_ppmp_list()
        one_row_data = next(
            row for row in one_row_response.data["data"] if row["id"] == str(self.ppmp.id)
        )
        self.assertEqual(one_row_data["final_procurement_classification"], "GOODS")
        self.assertEqual(one_row_data["procurement_classification_recommendation_validity"], "CURRENT")
        self.assertTrue(one_row_data["procurement_classification_is_current"])
        self.assertFalse(one_row_data["procurement_classification_analysis_in_progress"])
        self.assertFalse(one_row_data["procurement_classification_review_eligible"])
        self.assertNotIn("items", one_row_data)

        for index in range(3):
            ppmp = PPMP.objects.create(
                tenant=self.tenant,
                department=self.department,
                created_by=self.head,
                fiscal_year=2026,
                project_description=f"Additional classification project {index}",
                proposed_procurement_classification="GOODS",
            )
            PPMPItem.objects.create(
                ppmp=ppmp,
                requested_product_name=f"Project item {index}",
                specification="Standard specification",
                reason="Procurement purpose",
                quantity=1,
                unit="unit",
                estimated_unit_cost=Decimal("100.00"),
                status="FOR_REVIEW",
            )
            self.mark_classification_approved(ppmp)

        with CaptureQueriesContext(connection) as four_row_queries:
            response = self.call_procurement_ppmp_list()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["data"]), 4)
        self.assertEqual(len(four_row_queries), len(one_row_queries))

    def test_procurement_ppmp_list_remains_tenant_scoped(self):
        other_tenant = Tenant.objects.create(
            organization_name="Separate List Tenant", subdomain="separate-list-tenant"
        )
        other_department = Department.objects.create(tenant=other_tenant, name="Other")
        foreign_ppmp = PPMP.objects.create(
            tenant=other_tenant,
            department=other_department,
            created_by=self.head,
            fiscal_year=2026,
            project_description="Foreign tenant project",
        )
        response = self.call_procurement_ppmp_list()
        self.assertEqual(response.status_code, 200)
        self.assertNotIn(str(foreign_ppmp.id), {row["id"] for row in response.data["data"]})

    @patch("planning.views.classify_ppmp_with_ai")
    def test_confidence_below_70_requires_manual_selection(self, classify):
        classify.return_value = {
            "classification": "GOODS", "confidence": 69.99,
            "reasoning": "The project information is ambiguous.",
        }
        response = self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.assertEqual(response.status_code, 200)
        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.procurement_classification_status, "MANUAL_REVIEW")
        response = self.invoke(
            review_ppmp_procurement_classification, self.staff, "post",
            {"action": "CONFIRM_AI"},
        )
        self.assertEqual(response.status_code, 400)
        response = self.invoke(
            review_ppmp_procurement_classification, self.staff, "post",
            {"action": "MANUAL", "final_procurement_classification": "CONSULTING_SERVICES"},
        )
        self.assertEqual(response.status_code, 200)
        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.final_procurement_classification, "CONSULTING_SERVICES")
        self.assertEqual(self.ppmp.procurement_classification_source, "MANUAL")

    @patch("planning.views.classify_ppmp_with_ai")
    def test_confidence_exactly_70_is_eligible_for_staff_confirmation(self, classify):
        classify.return_value = {
            "classification": "GOODS", "confidence": 70,
            "reasoning": "Supported by the supplied guidance.",
        }
        response = self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.assertEqual(response.status_code, 200)
        response = self.invoke(
            review_ppmp_procurement_classification, self.staff, "post",
            {"action": "CONFIRM_AI"},
        )
        self.assertEqual(response.status_code, 200)
        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.final_procurement_classification, "GOODS")
        self.assertEqual(self.ppmp.procurement_classification_source, "AI")

    def test_missing_proposed_classification_is_rejected(self):
        self.ppmp.proposed_procurement_classification = None
        self.ppmp.save(update_fields=["proposed_procurement_classification"])
        response = self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.assertEqual(response.status_code, 400)

    def test_department_head_can_set_only_a_supported_proposed_classification(self):
        response = self.invoke(
            set_ppmp_proposed_classification, self.head, "patch",
            {"proposed_procurement_classification": "UNSUPPORTED"},
        )
        self.assertEqual(response.status_code, 400)
        response = self.invoke(
            set_ppmp_proposed_classification, self.head, "patch",
            {"proposed_procurement_classification": "CONSULTING_SERVICES"},
        )
        self.assertEqual(response.status_code, 200)
        self.ppmp.refresh_from_db()
        self.assertEqual(
            self.ppmp.proposed_procurement_classification,
            "CONSULTING_SERVICES",
        )

    def test_no_ppmp_items_is_rejected(self):
        self.ppmp.items.all().delete()
        response = self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.assertEqual(response.status_code, 400)
        self.assertIn("at least one", response.data["message"])

    def test_incomplete_item_is_identified(self):
        self.item.specification = ""
        self.item.save(update_fields=["specification"])
        response = self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.assertEqual(response.status_code, 400)
        self.assertIn("specification", str(response.data["incomplete_items"]))

    @patch("planning.views.classify_ppmp_with_ai")
    def test_invalid_ai_output_is_not_saved(self, classify):
        classify.side_effect = ValueError("AI response contains an unsupported classification.")
        response = self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.assertEqual(response.status_code, 502)
        self.ppmp.refresh_from_db()
        self.assertIsNone(self.ppmp.ai_procurement_classification)
        self.assertEqual(self.ppmp.procurement_classification_status, "NOT_ANALYZED")

    @patch("planning.procurement_classification_service.get_authoritative_classification_guidance")
    @patch("planning.procurement_classification_service.genai.GenerativeModel")
    def test_classification_service_rejects_unsupported_ai_code(
        self, model_class, guidance
    ):
        guidance.return_value = {
            "hash": "guidance-hash",
            "content": "official definitions",
            "source": "https://www.officialgazette.gov.ph/ra12009",
            "authority_version": "test approved IRR",
        }
        model_class.return_value.generate_content.return_value.text = (
            '{"classification":"OTHER","confidence":95,"reasoning":"unsupported"}'
        )
        with self.assertRaisesRegex(ValueError, "unsupported classification"):
            classify_ppmp_with_ai(
                self.ppmp,
                [{"name": "equipment"}],
                guidance.return_value,
            )

    def test_unauthorized_department_head_and_cross_tenant_are_rejected(self):
        response = self.invoke(analyze_ppmp_procurement_classification, self.staff, "post")
        self.assertEqual(response.status_code, 403)
        other_tenant = Tenant.objects.create(
            organization_name="Other Classification Tenant", subdomain="other-classify"
        )
        other_department = Department.objects.create(tenant=other_tenant, name="Other")
        other_head = User.objects.create_user(
            username="other-classification-head", password="pw", tenant=other_tenant,
            department=other_department, role="DEPARTMENT_HEAD"
        )
        response = self.invoke(
            analyze_ppmp_procurement_classification, other_head, "post"
        )
        self.assertEqual(response.status_code, 404)

    @patch("planning.views.classify_ppmp_with_ai")
    def test_manual_staff_correction_is_recorded(self, classify):
        classify.return_value = {
            "classification": "GOODS", "confidence": 90,
            "reasoning": "AI recommendation retained for audit.",
        }
        self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        response = self.invoke(
            review_ppmp_procurement_classification, self.staff, "post",
            {"action": "MANUAL", "final_procurement_classification": "INFRASTRUCTURE_PROJECTS"},
        )
        self.assertEqual(response.status_code, 200)
        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.ai_procurement_classification, "GOODS")
        self.assertEqual(self.ppmp.procurement_classification_reasoning, "AI recommendation retained for audit.")
        self.assertEqual(self.ppmp.final_procurement_classification, "INFRASTRUCTURE_PROJECTS")

    @patch("planning.views.classify_ppmp_with_ai")
    def test_changed_project_data_invalidates_recommendation(self, classify):
        classify.return_value = {
            "classification": "GOODS", "confidence": 90,
            "reasoning": "Supported recommendation.",
        }
        self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.item.quantity = 3
        self.item.save(update_fields=["quantity"])
        response = self.invoke(
            review_ppmp_procurement_classification, self.staff, "post",
            {"action": "CONFIRM_AI"},
        )
        self.assertEqual(response.status_code, 409)
        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.procurement_classification_status, "OUTDATED")
        history = self.ppmp.procurement_classification_analyses.get()
        self.assertEqual(history.status, "PENDING_REVIEW")
        self.assertEqual(history.validity_status, "OUTDATED")

    @patch("planning.views.classify_ppmp_with_ai")
    def test_ai_service_failure_preserves_previous_recommendation(self, classify):
        classify.return_value = {
            "classification": "GOODS", "confidence": 90,
            "reasoning": "First successful result.",
        }
        self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        classify.side_effect = RuntimeError("service unavailable")
        response = self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.assertEqual(response.status_code, 502)
        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.ai_procurement_classification, "GOODS")
        self.assertEqual(self.ppmp.procurement_classification_reasoning, "First successful result.")

    def test_active_analysis_marker_rejects_duplicate_request(self):
        self.ppmp.procurement_classification_analysis_started_at = timezone.now()
        self.ppmp.procurement_classification_analysis_token = uuid4()
        self.ppmp.save(update_fields=[
            "procurement_classification_analysis_started_at",
            "procurement_classification_analysis_token",
        ])
        response = self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.assertEqual(response.status_code, 409)

    @patch("planning.views.classify_ppmp_with_ai")
    def test_reanalysis_preserves_previous_review_snapshot(self, classify):
        classify.return_value = {
            "classification": "GOODS", "confidence": 90,
            "reasoning": "First recommendation.",
        }
        self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.invoke(
            review_ppmp_procurement_classification, self.staff, "post",
            {"action": "CONFIRM_AI"},
        )
        first_analysis = self.ppmp.procurement_classification_analyses.get()

        classify.return_value = {
            "classification": "CONSULTING_SERVICES", "confidence": 75,
            "reasoning": "Updated project review.",
        }
        response = self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.assertEqual(response.status_code, 200)
        first_analysis.refresh_from_db()
        self.assertEqual(first_analysis.status, "APPROVED")
        self.assertEqual(first_analysis.validity_status, "SUPERSEDED")
        self.assertEqual(first_analysis.final_classification, "GOODS")
        self.assertEqual(self.ppmp.procurement_classification_analyses.count(), 2)

    def test_review_is_blocked_while_reanalysis_is_active(self):
        self.mark_classification_approved()
        self.ppmp.procurement_classification_analysis_started_at = timezone.now()
        self.ppmp.procurement_classification_analysis_token = uuid4()
        self.ppmp.save(update_fields=[
            "procurement_classification_analysis_started_at",
            "procurement_classification_analysis_token",
        ])
        response = self.invoke(
            review_ppmp_procurement_classification,
            self.staff,
            "post",
            {"action": "CONFIRM_AI"},
        )
        self.assertEqual(response.status_code, 409)
        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.procurement_classification_status, "APPROVED")
        self.assertEqual(self.ppmp.final_procurement_classification, "GOODS")

    @patch("planning.views.classify_ppmp_with_ai")
    def test_superseded_analysis_token_cannot_save_late_result(self, classify):
        def supersede_token(ppmp, _item_context, _guidance):
            PPMP.objects.filter(id=ppmp.id).update(
                procurement_classification_analysis_token=uuid4()
            )
            return {
                "classification": "GOODS",
                "confidence": 95,
                "reasoning": "Late result must be discarded.",
            }

        classify.side_effect = supersede_token
        response = self.invoke(
            analyze_ppmp_procurement_classification, self.head, "post"
        )
        self.assertEqual(response.status_code, 409)
        self.assertEqual(self.ppmp.procurement_classification_analyses.count(), 0)
        self.ppmp.refresh_from_db()
        self.assertIsNone(self.ppmp.ai_procurement_classification)

    @patch("planning.views.classify_ppmp_with_ai")
    def test_knowledge_base_change_invalidates_review_and_preserves_history(self, classify):
        classify.return_value = {
            "classification": "GOODS", "confidence": 90,
            "reasoning": "Original approved recommendation.",
        }
        self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        self.invoke(
            review_ppmp_procurement_classification, self.staff, "post",
            {"action": "CONFIRM_AI"},
        )
        history = self.ppmp.procurement_classification_analyses.get()
        old_hash = history.guidance_hash
        self.authoritative_guidance.content += " Updated authoritative clarification."
        self.authoritative_guidance.save(update_fields=["content", "updated_at"])

        response = self.invoke(
            review_ppmp_procurement_classification, self.staff, "post",
            {"action": "CONFIRM_AI"},
        )
        self.assertEqual(response.status_code, 409)
        self.ppmp.refresh_from_db()
        history.refresh_from_db()
        self.assertEqual(self.ppmp.procurement_classification_status, "OUTDATED")
        self.assertEqual(history.status, "APPROVED")
        self.assertEqual(history.validity_status, "OUTDATED")
        self.assertEqual(history.guidance_hash, old_hash)
        self.assertIsNotNone(history.invalidated_at)
        self.assertEqual(history.reviewed_by, self.staff)
        self.assertIsNotNone(history.reviewed_at)

    def test_missing_or_incomplete_authoritative_guidance_fails_closed(self):
        self.authoritative_guidance.active = False
        self.authoritative_guidance.save(update_fields=["active"])
        ProcurementKnowledgeBase.objects.create(
            title="Unofficial RA No. 12009 summary",
            knowledge_type="DOCUMENT",
            content="Goods, Infrastructure Projects, Consulting Services.",
            source_reference="Republic Act No. 9184, IRR, Section 5",
            active=True,
        )
        with self.assertRaises(AuthoritativeGuidanceUnavailable):
            get_authoritative_classification_guidance()

        self.authoritative_guidance.active = True
        self.authoritative_guidance.content = "RA No. 12009. Goods are listed."
        self.authoritative_guidance.save(update_fields=["active", "content"])
        with self.assertRaises(AuthoritativeGuidanceUnavailable):
            get_authoritative_classification_guidance()

    def test_withdrawn_guidance_is_not_authoritative(self):
        self.authoritative_guidance.active = False
        self.authoritative_guidance.save(update_fields=["active"])
        ProcurementKnowledgeBase.objects.create(
            title="IRR of RA No. 12009 first edition",
            knowledge_type="DOCUMENT",
            content=(
                "GPPB Resolution No. 02-2025. Goods refer to items. "
                "Infrastructure Projects include works. Consulting Services "
                "refer to expertise. This version is withdrawn."
            ),
            source_reference=(
                "Republic Act No. 12009, IRR, Section 5; GPPB Resolution No. 02-2025"
            ),
            active=True,
        )
        with self.assertRaises(AuthoritativeGuidanceUnavailable):
            get_authoritative_classification_guidance()

    def test_relevant_records_require_textual_ra_12009_irr_citations(self):
        self.authoritative_guidance.source_reference = "Republic Act No. 9184, Section 5"
        self.authoritative_guidance.save(update_fields=["source_reference", "updated_at"])
        with self.assertRaises(AuthoritativeGuidanceUnavailable):
            get_authoritative_classification_guidance()

    def test_api_classification_inputs_reject_non_strings(self):
        for invalid_value in ([], {}, True, 42, "UNSUPPORTED"):
            with self.subTest(invalid_value=invalid_value):
                response = self.invoke(
                    set_ppmp_proposed_classification,
                    self.head,
                    "patch",
                    {"proposed_procurement_classification": invalid_value},
                )
                self.assertEqual(response.status_code, 400)

    def test_create_ppmp_rejects_non_string_proposed_classification(self):
        for invalid_value in ([], {}, True, "UNSUPPORTED"):
            with self.subTest(invalid_value=invalid_value):
                request = self.factory.post(
                    "/planning/create/",
                    {
                        "department_budget": str(self.department_budget.id),
                        "project_description": "Office modernization",
                        "proposed_procurement_classification": invalid_value,
                    },
                    format="json",
                )
                force_authenticate(request, user=self.head)
                response = create_ppmp(request)
                self.assertEqual(response.status_code, 400)

    @patch("planning.views.classify_ppmp_with_ai")
    def test_manual_review_rejects_non_string_codes_and_supports_rejection(self, classify):
        classify.return_value = {
            "classification": "GOODS", "confidence": 85,
            "reasoning": "Supported recommendation.",
        }
        self.invoke(analyze_ppmp_procurement_classification, self.head, "post")
        for invalid_value in ([], {}, True, "UNSUPPORTED"):
            with self.subTest(invalid_value=invalid_value):
                response = self.invoke(
                    review_ppmp_procurement_classification,
                    self.staff,
                    "post",
                    {"action": "MANUAL", "final_procurement_classification": invalid_value},
                )
                self.assertEqual(response.status_code, 400)
        response = self.invoke(
            review_ppmp_procurement_classification,
            self.staff,
            "post",
            {"action": "REJECT", "review_notes": "Recommendation is not supported."},
        )
        self.assertEqual(response.status_code, 200)
        self.ppmp.refresh_from_db()
        history = self.ppmp.procurement_classification_analyses.get()
        self.assertEqual(self.ppmp.procurement_classification_status, "REJECTED")
        self.assertIsNone(self.ppmp.final_procurement_classification)
        self.assertEqual(history.status, "REJECTED")
        self.assertEqual(history.review_notes, "Recommendation is not supported.")

    @patch("planning.procurement_classification_service.genai.GenerativeModel")
    def test_ai_response_confidence_is_bounded_and_boolean_is_rejected(self, model_class):
        guidance = get_authoritative_classification_guidance()
        for confidence in (-0.01, 100.01, True, "70"):
            with self.subTest(confidence=confidence):
                model_class.return_value.generate_content.return_value.text = (
                    '{"classification":"GOODS","confidence":'
                    f'{json.dumps(confidence)},"reasoning":"reason"}}'
                )
                with self.assertRaises(ValueError):
                    classify_ppmp_with_ai(self.ppmp, [{"name": "equipment"}], guidance)

    @patch("planning.procurement_classification_service.genai.GenerativeModel")
    def test_malformed_gemini_json_is_rejected(self, model_class):
        guidance = get_authoritative_classification_guidance()
        model_class.return_value.generate_content.return_value.text = "not json"
        with self.assertRaises(json.JSONDecodeError):
            classify_ppmp_with_ai(self.ppmp, [{"name": "equipment"}], guidance)

    def test_database_constraints_reject_invalid_classification_and_confidence(self):
        for field, value in (
            ("proposed_procurement_classification", "INVALID"),
            ("ai_procurement_classification", "INVALID"),
            ("final_procurement_classification", "INVALID"),
            ("procurement_classification_confidence", Decimal("-0.01")),
            ("procurement_classification_confidence", Decimal("100.01")),
        ):
            with self.subTest(field=field, value=value):
                with self.assertRaises(IntegrityError):
                    with transaction.atomic():
                        PPMP.objects.filter(pk=self.ppmp.pk).update(**{field: value})

    def test_app_attachment_requires_current_approved_classification(self):
        app = self.make_app()
        response = self.invoke(
            attach_ppmps_to_app,
            self.staff,
            "patch",
            {"ppmp_ids": [str(self.ppmp.id)]},
            app.id,
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["ineligible_ppmps"][0]["id"], str(self.ppmp.id))

        self.mark_classification_approved()
        response = self.invoke(
            attach_ppmps_to_app,
            self.staff,
            "patch",
            {"ppmp_ids": [str(self.ppmp.id)]},
            app.id,
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(app.ppmps.filter(id=self.ppmp.id).exists())

    def test_pending_rejected_and_outdated_classifications_cannot_attach(self):
        app = self.make_app()
        for status in ("PENDING_REVIEW", "REJECTED", "OUTDATED"):
            with self.subTest(status=status):
                self.ppmp.procurement_classification_status = status
                self.ppmp.final_procurement_classification = None
                self.ppmp.procurement_classification_data_hash = ""
                self.ppmp.save(update_fields=[
                    "procurement_classification_status",
                    "final_procurement_classification",
                    "procurement_classification_data_hash",
                ])
                response = self.invoke(
                    attach_ppmps_to_app,
                    self.staff,
                    "patch",
                    {"ppmp_ids": [str(self.ppmp.id)]},
                    app.id,
                )
                self.assertEqual(response.status_code, 400)
                self.assertFalse(app.ppmps.filter(id=self.ppmp.id).exists())

    def test_app_submission_and_approval_require_current_classifications(self):
        draft_app = self.make_app()
        draft_app.ppmps.add(self.ppmp)
        response = self.invoke(submit_app, self.staff, "patch", {}, draft_app.id)
        self.assertEqual(response.status_code, 400)
        draft_app.refresh_from_db()
        self.assertEqual(draft_app.status, "DRAFT")

        submitted_app = self.make_app(status="SUBMITTED", fiscal_year=2027)
        submitted_app.ppmps.add(self.ppmp)
        response = self.invoke(
            approve_app, self.procurement_head, "patch", {}, submitted_app.id
        )
        self.assertEqual(response.status_code, 400)
        submitted_app.refresh_from_db()
        self.assertEqual(submitted_app.status, "SUBMITTED")

    def test_app_approve_and_reject_are_tenant_scoped(self):
        other_tenant = Tenant.objects.create(
            organization_name="Foreign APP Tenant", subdomain="foreign-app-tenant"
        )
        other_app = APP.objects.create(
            tenant=other_tenant,
            fiscal_year=2026,
            status="SUBMITTED",
            total_budget=Decimal("0.00"),
            generated_by=self.staff,
        )
        for view, data in ((approve_app, {}), (reject_app, {"remarks": "No."})):
            response = self.invoke(
                view, self.procurement_head, "patch", data, other_app.id
            )
            self.assertEqual(response.status_code, 404)
        other_app.refresh_from_db()
        self.assertEqual(other_app.status, "SUBMITTED")

    def test_department_head_cannot_analyze_another_department_ppmp(self):
        other_department = Department.objects.create(
            tenant=self.tenant, name="Finance", code="FIN"
        )
        other_head = User.objects.create_user(
            username="finance-head", password="pw", tenant=self.tenant,
            department=other_department, role="DEPARTMENT_HEAD"
        )
        other_ppmp = PPMP.objects.create(
            tenant=self.tenant,
            department=other_department,
            created_by=other_head,
            fiscal_year=2026,
            project_description="Finance project",
            proposed_procurement_classification="GOODS",
        )
        response = self.invoke(
            analyze_ppmp_procurement_classification,
            self.head,
            "post",
            ppmp_id=other_ppmp.id,
        )
        self.assertEqual(response.status_code, 404)

    def test_department_head_cannot_review_classification(self):
        response = self.invoke(
            review_ppmp_procurement_classification,
            self.head,
            "post",
            {"action": "CONFIRM_AI"},
        )
        self.assertEqual(response.status_code, 403)

    def test_classification_review_rejects_cross_tenant_staff(self):
        other_tenant = Tenant.objects.create(
            organization_name="Foreign Classification Review Tenant",
            subdomain="foreign-classification-review",
        )
        foreign_staff = User.objects.create_user(
            username="foreign-classification-staff",
            password="pw",
            tenant=other_tenant,
            role="PROCUREMENT_STAFF",
        )
        response = self.invoke(
            review_ppmp_procurement_classification,
            foreign_staff,
            "post",
            {"action": "CONFIRM_AI"},
            ppmp_id=self.ppmp.id,
        )
        self.assertEqual(response.status_code, 404)
