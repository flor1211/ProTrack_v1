from decimal import Decimal
from unittest.mock import patch

from django.test import TestCase
from rest_framework.test import APIRequestFactory, force_authenticate

from departments.models import Department
from compliance.models import (
    ItemCategory,
    ProcurementCategory,
    StandardizedItem,
    UACSObjectCode,
)
from procurement.models import Product, PurchaseRequest
from planning.models import (
    APP,
    DepartmentBudget,
    FiscalYear,
    PPMP,
    PPMPItem,
)
from planning.utils import synchronize_apps_for_ppmp
from planning.views import (
    add_ppmp_items,
    attach_ppmps_to_app,
    delete_ppmp_item,
    update_ppmp_item,
    submit_app,
    approve_app,
    reject_app,
    create_ppmp,
    procurement_list_ppmps,
    procurement_ppmp_detail,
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
        self.uacs_group = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_GROUP,
            classification="Expenses",
            sub_class="Maintenance and Other Operating Expenses",
            group="Office Supplies",
            uacs_code="5020300000",
            source_file="test.xlsx",
            source_version="app-eligibility-test",
            source_row_number=1,
            source_sha256="a" * 64,
        )
        self.uacs_object_code = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_OBJECT_CODE,
            parent=self.uacs_group,
            classification=self.uacs_group.classification,
            sub_class=self.uacs_group.sub_class,
            group=self.uacs_group.group,
            object_code="Office Supplies",
            uacs_code="5020301000",
            is_selectable=True,
            source_file="test.xlsx",
            source_version="app-eligibility-test",
            source_row_number=2,
            source_sha256="b" * 64,
        )
        self.ppmp = PPMP.objects.create(
            tenant=self.tenant, department=self.department,
            department_budget=self.budget, created_by=self.user,
            fiscal_year=2026, total_budget=Decimal("300.00"),
            selected_uacs_object_code=self.uacs_object_code,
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
            fiscal_year=2026, total_budget=Decimal("75.00"),
            selected_uacs_object_code=self.uacs_object_code,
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
