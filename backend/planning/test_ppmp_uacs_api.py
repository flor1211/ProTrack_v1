from datetime import date
from decimal import Decimal
from uuid import uuid4

from django.test import TestCase
from rest_framework.test import APIRequestFactory, force_authenticate

from compliance.models import UACSObjectCode
from departments.models import Department
from planning.models import APP, DepartmentBudget, FiscalYear, PPMP, PPMPItem
from planning.views import (
    list_ppmps,
    ppmp_detail,
    procurement_ppmp_detail,
    set_ppmp_uacs_object_code,
)
from tenants.models import Tenant
from users.models import User


class PPMPUACSSelectionAPITests(TestCase):
    def setUp(self):
        self.tenant = self.make_tenant("Selection Tenant", "selection-tenant")
        self.department = Department.objects.create(
            tenant=self.tenant,
            name="Planning",
            code="PLAN",
        )
        self.user = self.make_user(
            "selection-head", self.tenant, self.department, "DEPARTMENT_HEAD"
        )
        self.budget = self.make_budget(self.tenant, self.department, self.user, 2026)
        self.ppmp = self.make_ppmp(self.tenant, self.department, self.user, self.budget)
        self.item = PPMPItem.objects.create(
            ppmp=self.ppmp,
            requested_product_name="Paper",
            specification="A4",
            reason="Office use",
            quantity=2,
            unit="ream",
            estimated_unit_cost=Decimal("50.00"),
        )
        self.ppmp.total_budget = Decimal("100.00")
        self.ppmp.save(update_fields=["total_budget"])
        self.app = APP.objects.create(
            tenant=self.tenant,
            fiscal_year=2026,
            total_budget=Decimal("100.00"),
            generated_by=self.user,
        )
        self.app.ppmps.add(self.ppmp)
        self.factory = APIRequestFactory()
        self.first_code = self.make_object_code(1, "5010101000")
        self.second_code = self.make_object_code(2, "5010201000")
        self.first_sub_object_code = self.make_object_code(
            11,
            "5010101001",
            description="Object Code 1",
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
            parent_override=self.first_code,
            status=UACSObjectCode.STATUS_ACTIVE,
            selectable=False,
        )
        self.second_sub_object_code = self.make_object_code(
            12,
            "5010201001",
            description="Object Code 2",
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
            parent_override=self.second_code,
            status=UACSObjectCode.STATUS_ACTIVE,
            selectable=False,
        )

    def make_tenant(self, name, subdomain):
        return Tenant.objects.create(organization_name=name, subdomain=subdomain)

    def make_user(self, username, tenant, department, role):
        return User.objects.create_user(
            username=username,
            password="test-password",
            tenant=tenant,
            department=department,
            role=role,
        )

    def make_budget(self, tenant, department, user, year):
        fiscal_year = FiscalYear.objects.create(
            tenant=tenant,
            year=year,
            start_date=date(year, 1, 1),
            end_date=date(year, 12, 31),
            is_active=True,
        )
        return DepartmentBudget.objects.create(
            tenant=tenant,
            department=department,
            fiscal_year=fiscal_year,
            source_of_funds="General Fund",
            created_by=user,
            allocated_budget=Decimal("5000.00"),
        )

    def make_ppmp(self, tenant, department, user, budget, status="DRAFT"):
        return PPMP.objects.create(
            tenant=tenant,
            department=department,
            department_budget=budget,
            created_by=user,
            fiscal_year=budget.fiscal_year.year,
            status=status,
            project_description="Office supplies",
            total_budget=Decimal("0.00"),
        )

    def make_object_code(
        self,
        row,
        code,
        description=None,
        subclass="Personnel Services",
        group_name="Salaries and Wages",
        status=None,
        current=True,
        selectable=True,
        matching_parent=True,
        level=UACSObjectCode.LEVEL_OBJECT_CODE,
        parent_override=None,
    ):
        row_base = row * 10
        group = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_GROUP,
            classification="Expenses",
            sub_class=subclass,
            group=group_name,
            uacs_code=code[:6] + "0000",
            status=None,
            is_current=True,
            source_file="reference.xlsx",
            source_version="ppmp-selection-test",
            source_row_number=row_base,
            source_sha256="b" * 64,
        )
        parent = parent_override or group
        return UACSObjectCode.objects.create(
            level=level,
            parent=parent,
            classification="Expenses",
            sub_class=subclass,
            group=group_name if matching_parent else "Mismatched Group",
            object_code=description or f"Object Code {row}",
            sub_object_code="Child detail" if level == UACSObjectCode.LEVEL_SUB_OBJECT_CODE else "",
            uacs_code=code,
            status=status,
            is_current=current,
            is_selectable=selectable,
            source_file="reference.xlsx",
            source_version="ppmp-selection-test",
            source_row_number=row_base + 1,
            source_sha256="b" * 64,
        )

    def patch_selection(self, user=None, ppmp=None, payload=None):
        target = ppmp or self.ppmp
        request = self.factory.patch(
            f"/api/planning/ppmps/{target.id}/uacs-object-code/",
            payload or {},
            format="json",
        )
        force_authenticate(request, user=user or self.user)
        return set_ppmp_uacs_object_code(request, target.id)

    def test_saves_and_updates_selection_without_affecting_items_or_totals(self):
        response = self.patch_selection(payload={
            "selected_uacs_object_code": str(self.first_code.id),
            "selected_uacs_sub_object_code": str(self.first_sub_object_code.id),
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["data"]["selected_uacs_object_code"]["id"], str(self.first_code.id))
        self.assertEqual(response.data["data"]["selected_uacs_sub_object_code"]["id"], str(self.first_sub_object_code.id))

        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.selected_uacs_object_code, self.first_code)
        self.assertEqual(self.ppmp.selected_uacs_sub_object_code, self.first_sub_object_code)
        self.assertEqual(self.ppmp.items.count(), 1)
        self.assertEqual(self.ppmp.total_budget, Decimal("100.00"))
        self.app.refresh_from_db()
        self.assertEqual(self.app.total_budget, Decimal("100.00"))

        response = self.patch_selection(payload={
            "selected_uacs_object_code": str(self.second_code.id),
            "selected_uacs_sub_object_code": str(self.second_sub_object_code.id),
        })
        self.assertEqual(response.status_code, 200)
        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.selected_uacs_object_code, self.second_code)
        self.assertEqual(self.ppmp.selected_uacs_sub_object_code, self.second_sub_object_code)
        self.item.refresh_from_db()
        self.assertFalse(hasattr(self.item, "selected_uacs_object_code"))
        self.assertEqual(self.ppmp.total_budget, Decimal("100.00"))

    def test_null_clears_selection_and_missing_field_is_rejected(self):
        self.ppmp.selected_uacs_object_code = self.first_code
        self.ppmp.save(update_fields=["selected_uacs_object_code"])

        response = self.patch_selection(payload={"selected_uacs_object_code": None})
        self.assertEqual(response.status_code, 200)
        self.ppmp.refresh_from_db()
        self.assertIsNone(self.ppmp.selected_uacs_object_code)

        response = self.patch_selection(payload={})
        self.assertEqual(response.status_code, 400)

    def test_sub_object_code_is_required_and_must_match_object_code(self):
        missing_sub_object = self.patch_selection(payload={
            "selected_uacs_object_code": str(self.first_code.id),
        })
        self.assertEqual(missing_sub_object.status_code, 400)
        self.assertEqual(
            missing_sub_object.data["message"],
            "A Sub-Object Code is required.",
        )

        mismatched_sub_object = self.patch_selection(payload={
            "selected_uacs_object_code": str(self.first_code.id),
            "selected_uacs_sub_object_code": str(self.second_sub_object_code.id),
        })
        self.assertEqual(mismatched_sub_object.status_code, 400)

    def test_invalid_and_ineligible_selections_are_rejected(self):
        inactive = self.make_object_code(
            3, "5010301000", status=UACSObjectCode.STATUS_INACTIVE, selectable=True
        )
        noncurrent = self.make_object_code(
            4, "5010401000", current=False, selectable=False
        )
        nonselectable = self.make_object_code(
            5, "5010501000", selectable=False
        )
        bad_hierarchy = self.make_object_code(
            6, "5010601000", matching_parent=False
        )
        sub_object = self.make_object_code(
            7,
            "5010701001",
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
            selectable=False,
        )

        invalid_ids = [
            str(uuid4()),
            "not-a-uacs-id",
            str(inactive.id),
            str(noncurrent.id),
            str(nonselectable.id),
            str(bad_hierarchy.id),
            str(sub_object.id),
        ]
        for object_id in invalid_ids:
            with self.subTest(object_id=object_id):
                response = self.patch_selection(payload={
                    "selected_uacs_object_code": object_id,
                })
                self.assertEqual(response.status_code, 400)

    def test_selection_change_is_draft_only(self):
        self.ppmp.status = "SUBMITTED"
        self.ppmp.save(update_fields=["status"])

        response = self.patch_selection(payload={
            "selected_uacs_object_code": str(self.first_code.id),
        })

        self.assertEqual(response.status_code, 400)
        self.ppmp.refresh_from_db()
        self.assertIsNone(self.ppmp.selected_uacs_object_code)

    def test_owner_tenant_and_department_scope_is_enforced(self):
        other_user = self.make_user(
            "other-head", self.tenant, self.department, "DEPARTMENT_HEAD"
        )
        self.assertEqual(
            self.patch_selection(user=other_user, payload={
                "selected_uacs_object_code": str(self.first_code.id),
            }).status_code,
            404,
        )

        other_department = Department.objects.create(
            tenant=self.tenant,
            name="Operations",
            code="OPS",
        )
        wrong_department_ppmp = self.make_ppmp(
            self.tenant, other_department, self.user, self.budget
        )
        self.assertEqual(
            self.patch_selection(ppmp=wrong_department_ppmp, payload={
                "selected_uacs_object_code": str(self.first_code.id),
            }).status_code,
            404,
        )

        other_tenant = self.make_tenant("Other Tenant", "other-selection-tenant")
        other_dept = Department.objects.create(
            tenant=other_tenant,
            name="Planning",
            code="PLAN",
        )
        other_user = self.make_user(
            "other-tenant-head", other_tenant, other_dept, "DEPARTMENT_HEAD"
        )
        other_budget = self.make_budget(other_tenant, other_dept, other_user, 2027)
        other_ppmp = self.make_ppmp(other_tenant, other_dept, other_user, other_budget)
        self.assertEqual(
            self.patch_selection(ppmp=other_ppmp, payload={
                "selected_uacs_object_code": str(self.first_code.id),
            }).status_code,
            404,
        )

    def test_non_department_head_cannot_change_selection(self):
        staff = self.make_user(
            "selection-staff", self.tenant, self.department, "PROCUREMENT_STAFF"
        )

        response = self.patch_selection(user=staff, payload={
            "selected_uacs_object_code": str(self.first_code.id),
        })

        self.assertEqual(response.status_code, 403)

    def test_detail_and_list_return_historical_selection_and_hierarchy(self):
        inactive_historical = self.make_object_code(
            8,
            "5010801000",
            status=UACSObjectCode.STATUS_INACTIVE,
            selectable=False,
            subclass="Capital Outlays",
            group_name="Capital Assets",
        )
        self.ppmp.selected_uacs_object_code = inactive_historical
        self.ppmp.save(update_fields=["selected_uacs_object_code"])

        detail_request = self.factory.get(f"/api/planning/ppmps/{self.ppmp.id}/")
        force_authenticate(detail_request, user=self.user)
        detail_response = ppmp_detail(detail_request, self.ppmp.id)
        detail_selection = detail_response.data["data"]["selected_uacs_object_code"]

        list_request = self.factory.get("/api/planning/ppmps/")
        force_authenticate(list_request, user=self.user)
        list_response = list_ppmps(list_request)
        list_selection = list_response.data["data"][0]["selected_uacs_object_code"]

        self.assertEqual(detail_response.status_code, 200)
        self.assertEqual(list_response.status_code, 200)
        for selection in (detail_selection, list_selection):
            self.assertEqual(selection["id"], str(inactive_historical.id))
            self.assertEqual(selection["object_code"], "Object Code 8")
            self.assertEqual(selection["uacs_code"], "5010801000")
            self.assertEqual(selection["classification"], "CO")
            self.assertEqual(selection["sub_class"], "Capital Outlays")
            self.assertEqual(selection["group"], "Capital Assets")

    def test_procurement_ppmp_detail_returns_selection(self):
        self.ppmp.selected_uacs_object_code = self.first_code
        self.ppmp.save(update_fields=["selected_uacs_object_code"])
        staff = self.make_user(
            "detail-staff", self.tenant, self.department, "PROCUREMENT_STAFF"
        )
        request = self.factory.get(f"/api/planning/ppmps/{self.ppmp.id}/")
        force_authenticate(request, user=staff)

        response = procurement_ppmp_detail(request, self.ppmp.id)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["data"]["selected_uacs_object_code"]["id"],
            str(self.first_code.id),
        )
