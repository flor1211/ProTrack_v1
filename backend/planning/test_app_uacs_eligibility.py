from decimal import Decimal

from django.test import TestCase
from rest_framework.test import APIRequestFactory, force_authenticate

from compliance.models import UACSObjectCode
from departments.models import Department
from planning.models import APP, PPMP
from planning.views import (
    approve_app,
    attach_ppmps_to_app,
    submit_app,
)
from tenants.models import Tenant
from users.models import User


class APPUACSEligibilityTests(TestCase):
    def setUp(self):
        self.tenant = Tenant.objects.create(
            organization_name="UACS APP Tenant",
            subdomain="uacs-app-eligibility",
        )
        self.department = Department.objects.create(
            tenant=self.tenant,
            name="Planning",
            code="PLAN",
        )
        self.head = User.objects.create_user(
            username="uacs-app-head",
            password="pw",
            tenant=self.tenant,
            department=self.department,
            role="DEPARTMENT_HEAD",
        )
        self.staff = User.objects.create_user(
            username="uacs-app-staff",
            password="pw",
            tenant=self.tenant,
            role="PROCUREMENT_STAFF",
        )
        self.procurement_head = User.objects.create_user(
            username="uacs-app-procurement-head",
            password="pw",
            tenant=self.tenant,
            role="PROCUREMENT_HEAD",
        )
        group = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_GROUP,
            classification="Expenses",
            sub_class="Maintenance and Other Operating Expenses",
            group="Office Supplies",
            uacs_code="5020300000",
            source_file="test.xlsx",
            source_version="app-uacs-eligibility-test",
            source_row_number=1,
            source_sha256="a" * 64,
        )
        self.object_code = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_OBJECT_CODE,
            parent=group,
            classification=group.classification,
            sub_class=group.sub_class,
            group=group.group,
            object_code="Office Supplies",
            uacs_code="5020301000",
            is_selectable=True,
            source_file="test.xlsx",
            source_version="app-uacs-eligibility-test",
            source_row_number=2,
            source_sha256="b" * 64,
        )
        self.historical_code = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_OBJECT_CODE,
            parent=group,
            classification=group.classification,
            sub_class=group.sub_class,
            group=group.group,
            object_code="Archived Office Supplies",
            uacs_code="5020301001",
            status=UACSObjectCode.STATUS_INACTIVE,
            is_current=False,
            is_selectable=False,
            source_file="old-reference.xlsx",
            source_version="old-app-uacs-eligibility-test",
            source_row_number=1,
            source_sha256="c" * 64,
        )
        self.ppmp = self.make_ppmp()
        self.app = self.make_app()
        self.factory = APIRequestFactory()

    def make_ppmp(self, selected_code=None):
        return PPMP.objects.create(
            tenant=self.tenant,
            department=self.department,
            created_by=self.head,
            fiscal_year=2026,
            selected_uacs_object_code=selected_code,
            total_budget=Decimal("0.00"),
        )

    def make_app(self, status="DRAFT", year=2026):
        return APP.objects.create(
            tenant=self.tenant,
            fiscal_year=year,
            status=status,
            total_budget=Decimal("0.00"),
            generated_by=self.staff,
        )

    def invoke(self, view, user, method, app):
        request = getattr(self.factory, method)("/app/", {}, format="json")
        force_authenticate(request, user=user)
        return view(request, app.id)

    def test_ppmp_without_uacs_selection_cannot_be_attached(self):
        response = self.invoke(attach_ppmps_to_app, self.staff, "patch", self.app)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.data["ineligible_ppmps"][0]["reason"],
            "PPMP has no selected UACS Object Code.",
        )
        self.assertFalse(self.app.ppmps.filter(pk=self.ppmp.pk).exists())

    def test_saved_uacs_selection_can_be_attached_without_ai_history(self):
        self.ppmp.selected_uacs_object_code = self.object_code
        self.ppmp.save(update_fields=["selected_uacs_object_code"])

        response = self.invoke(attach_ppmps_to_app, self.staff, "patch", self.app)

        self.assertEqual(response.status_code, 200)
        self.assertTrue(self.app.ppmps.filter(pk=self.ppmp.pk).exists())
        self.assertEqual(self.ppmp.uacs_analyses.count(), 0)
        self.assertIsNone(self.ppmp.ai_procurement_classification)
        self.assertIsNone(self.ppmp.final_procurement_classification)
        self.assertEqual(self.ppmp.procurement_classification_analyses.count(), 0)

    def test_app_submission_requires_uacs_selection_and_succeeds_with_selection(self):
        self.app.ppmps.add(self.ppmp)
        response = self.invoke(submit_app, self.staff, "patch", self.app)
        self.assertEqual(response.status_code, 400)
        self.app.refresh_from_db()
        self.assertEqual(self.app.status, "DRAFT")

        self.ppmp.selected_uacs_object_code = self.object_code
        self.ppmp.save(update_fields=["selected_uacs_object_code"])
        response = self.invoke(submit_app, self.staff, "patch", self.app)
        self.assertEqual(response.status_code, 200)
        self.app.refresh_from_db()
        self.assertEqual(self.app.status, "SUBMITTED")

    def test_app_approval_requires_uacs_selection_and_succeeds_with_selection(self):
        app = self.make_app(status="SUBMITTED", year=2027)
        self.ppmp.fiscal_year = 2027
        self.ppmp.save(update_fields=["fiscal_year"])
        app.ppmps.add(self.ppmp)

        response = self.invoke(approve_app, self.procurement_head, "patch", app)
        self.assertEqual(response.status_code, 400)
        app.refresh_from_db()
        self.assertEqual(app.status, "SUBMITTED")

        self.ppmp.selected_uacs_object_code = self.object_code
        self.ppmp.save(update_fields=["selected_uacs_object_code"])
        response = self.invoke(approve_app, self.procurement_head, "patch", app)
        self.assertEqual(response.status_code, 200)
        app.refresh_from_db()
        self.assertEqual(app.status, "APPROVED")

    def test_saved_historical_selection_is_not_revalidated_for_app_eligibility(self):
        self.ppmp.selected_uacs_object_code = self.historical_code
        self.ppmp.save(update_fields=["selected_uacs_object_code"])

        response = self.invoke(attach_ppmps_to_app, self.staff, "patch", self.app)

        self.assertEqual(response.status_code, 200)
        self.assertTrue(self.app.ppmps.filter(pk=self.ppmp.pk).exists())
