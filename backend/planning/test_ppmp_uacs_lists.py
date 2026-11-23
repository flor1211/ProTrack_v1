from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from rest_framework.test import APIRequestFactory, force_authenticate

from compliance.models import UACSObjectCode
from departments.models import Department
from planning.models import PPMP
from planning.views import list_ppmps, procurement_list_ppmps
from tenants.models import Tenant
from users.models import User


class PPMPUACSListDisplayTests(TestCase):
    def setUp(self):
        self.tenant = Tenant.objects.create(
            organization_name="UACS list tenant",
            subdomain="uacs-list-tenant",
        )
        self.department = Department.objects.create(
            tenant=self.tenant,
            name="Planning",
            code="PLAN",
        )
        self.department_head = self.make_user("uacs-list-head", "DEPARTMENT_HEAD")
        self.procurement_head = self.make_user("uacs-list-proc-head", "PROCUREMENT_HEAD")
        self.procurement_staff = self.make_user("uacs-list-staff", "PROCUREMENT_STAFF")
        self.factory = APIRequestFactory()

        self.object_one = self.make_object_code(1, "5010101000", "Salaries")
        self.object_two = self.make_object_code(2, "5020301000", "Office Supplies")
        self.object_without_children = self.make_object_code(
            3, "5020302000", "Other Supplies"
        )
        self.ppmp_one = self.make_ppmp(
            "PPMP-1", self.department_head, self.object_one
        )
        self.ppmp_two = self.make_ppmp(
            "PPMP-2", self.department_head, self.object_two
        )
        self.ppmp_without_children = self.make_ppmp(
            "PPMP-3", self.department_head, self.object_without_children
        )
        self.ppmp_unselected = self.make_ppmp(
            "PPMP-4", self.department_head, None
        )

        self.child_one = self.make_child(10, self.object_one, "5010101001", "Basic Pay")
        self.child_two = self.make_child(11, self.object_one, "5010101002", "Step Increment")
        self.make_child(
            12, self.object_one, "5010101003", "Inactive child",
            status=UACSObjectCode.STATUS_INACTIVE,
        )
        self.make_child(
            13, self.object_one, "5010101004", "Archived child", current=False,
        )
        self.make_child(
            14, None, "5010101005", "Unresolved child", object_code="Salaries",
        )
        self.make_child(
            15, self.object_one, "5010101006", "Mismatched hierarchy",
            object_code="Different parent description",
        )
        self.child_for_object_two = self.make_child(
            16, self.object_two, "5020301001", "Office Supplies Child",
        )

    def make_user(self, username, role):
        return User.objects.create_user(
            username=username,
            password="test-password",
            tenant=self.tenant,
            department=self.department,
            role=role,
        )

    def make_object_code(self, row, code, description):
        group = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_GROUP,
            classification="Expenses",
            sub_class="Maintenance and Other Operating Expenses",
            group=f"Group {row}",
            uacs_code=code[:6] + "0000",
            source_file="uacs-list-test.xlsx",
            source_version="uacs-list-test",
            source_row_number=row * 10,
            source_sha256="a" * 64,
        )
        return UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_OBJECT_CODE,
            parent=group,
            classification=group.classification,
            sub_class=group.sub_class,
            group=group.group,
            object_code=description,
            uacs_code=code,
            is_selectable=True,
            source_file="uacs-list-test.xlsx",
            source_version="uacs-list-test",
            source_row_number=row * 10 + 1,
            source_sha256="b" * 64,
        )

    def make_child(
        self,
        row,
        parent,
        code,
        description,
        *,
        status=UACSObjectCode.STATUS_ACTIVE,
        current=True,
        object_code=None,
    ):
        return UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
            parent=parent,
            classification=parent.classification if parent else "Expenses",
            sub_class=parent.sub_class if parent else "Maintenance and Other Operating Expenses",
            group=parent.group if parent else "Unresolved Group",
            object_code=object_code or (parent.object_code if parent else "Unresolved Object"),
            sub_object_code=description,
            uacs_code=code,
            status=status,
            is_current=current,
            source_file="uacs-list-test.xlsx",
            source_version="uacs-list-test",
            source_row_number=row + 100,
            source_sha256="c" * 64,
        )

    def make_ppmp(self, number, creator, object_code):
        return PPMP.objects.create(
            tenant=self.tenant,
            department=self.department,
            created_by=creator,
            fiscal_year=2026,
            ppmp_number=number,
            selected_uacs_object_code=object_code,
        )

    def invoke_list(self, view, user):
        request = self.factory.get("/api/planning/ppmps/")
        force_authenticate(request, user=user)
        return view(request)

    def get_ppmp_data(self, response, ppmp_id):
        self.assertEqual(response.status_code, 200)
        return next(
            row for row in response.data["data"] if row["id"] == str(ppmp_id)
        )

    def assert_parent_children(self, ppmp_data, parent, expected_children):
        selected = ppmp_data["selected_uacs_object_code"]
        self.assertEqual(selected["id"], str(parent.id))
        self.assertEqual(selected["uacs_code"], parent.uacs_code)
        self.assertEqual(selected["object_code"], parent.object_code)
        actual = selected["sub_object_codes"]
        self.assertEqual(
            actual,
            [
                {
                    "id": str(child.id),
                    "uacs_code": child.uacs_code,
                    "description": child.sub_object_code,
                }
                for child in expected_children
            ],
        )

    def test_department_head_list_returns_only_eligible_fk_children(self):
        response = self.invoke_list(list_ppmps, self.department_head)
        ppmp_data = self.get_ppmp_data(response, self.ppmp_one.id)

        self.assert_parent_children(
            ppmp_data,
            self.object_one,
            [self.child_one, self.child_two],
        )
        other = self.get_ppmp_data(response, self.ppmp_two.id)
        self.assert_parent_children(other, self.object_two, [self.child_for_object_two])

    def test_procurement_head_and_staff_lists_share_same_child_payload(self):
        for user in (self.procurement_head, self.procurement_staff):
            with self.subTest(role=user.role):
                response = self.invoke_list(procurement_list_ppmps, user)
                data = self.get_ppmp_data(response, self.ppmp_one.id)
                self.assert_parent_children(
                    data,
                    self.object_one,
                    [self.child_one, self.child_two],
                )

    def test_list_response_represents_unselected_and_childless_object_codes(self):
        response = self.invoke_list(list_ppmps, self.department_head)

        unselected = self.get_ppmp_data(response, self.ppmp_unselected.id)
        self.assertIsNone(unselected["selected_uacs_object_code"])

        childless = self.get_ppmp_data(response, self.ppmp_without_children.id)
        self.assertEqual(
            childless["selected_uacs_object_code"]["sub_object_codes"], []
        )

    def test_list_child_prefetch_does_not_add_queries_per_ppmp(self):
        for view, user in (
            (list_ppmps, self.department_head),
            (procurement_list_ppmps, self.procurement_head),
            (procurement_list_ppmps, self.procurement_staff),
        ):
            with self.subTest(role=user.role):
                with CaptureQueriesContext(connection) as queries:
                    response = self.invoke_list(view, user)
                self.assertEqual(response.status_code, 200)
                baseline_count = len(queries)

                for row in range(5, 9):
                    self.make_ppmp(
                        f"{user.role}-{row}", user, self.object_one
                    )
                with CaptureQueriesContext(connection) as queries:
                    response = self.invoke_list(view, user)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(
                    len(queries), baseline_count,
                    [query["sql"] for query in queries.captured_queries],
                )

    def test_procurement_list_preserves_tenant_isolation_and_ordering(self):
        other_tenant = Tenant.objects.create(
            organization_name="Other list tenant",
            subdomain="other-uacs-list-tenant",
        )
        other_department = Department.objects.create(
            tenant=other_tenant,
            name="Other Planning",
            code="OTHER",
        )
        other_user = User.objects.create_user(
            username="other-uacs-list-head",
            password="test-password",
            tenant=other_tenant,
            department=other_department,
            role="DEPARTMENT_HEAD",
        )
        PPMP.objects.create(
            tenant=other_tenant,
            department=other_department,
            created_by=other_user,
            fiscal_year=2026,
            ppmp_number="OTHER-1",
        )

        response = self.invoke_list(procurement_list_ppmps, self.procurement_head)

        ids = [row["id"] for row in response.data["data"]]
        self.assertNotIn(str(other_user.pk), ids)
        self.assertEqual(response.data["count"], 4)
