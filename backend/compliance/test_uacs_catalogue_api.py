from django.core.exceptions import ValidationError
from django.db import connection
from rest_framework.test import APIRequestFactory, force_authenticate
from django.test import TestCase
from django.test.utils import CaptureQueriesContext

from compliance.models import UACSObjectCode
from compliance.uacs_service import (
    validate_uacs_object_code_selection,
)
from compliance.views import list_uacs_object_codes
from departments.models import Department
from tenants.models import Tenant
from users.models import User


class UACSObjectCodeCatalogueTests(TestCase):
    endpoint = "/api/compliance/uacs-object-codes/"

    def setUp(self):
        self.tenant = Tenant.objects.create(
            organization_name="Catalogue tenant",
            subdomain="catalogue-tenant",
        )
        self.department = Department.objects.create(
            tenant=self.tenant,
            name="Planning",
            code="PLAN",
        )
        self.user = User.objects.create_user(
            username="catalogue-user",
            password="test-password",
            tenant=self.tenant,
            department=self.department,
            role="DEPARTMENT_HEAD",
        )
        self.factory = APIRequestFactory()

    def make_group(self, row_number, subclass="Personnel Services", group="Salaries"):
        return UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_GROUP,
            classification="Expenses",
            sub_class=subclass,
            group=group,
            uacs_code=f"501{row_number:07d}",
            status=None,
            source_file="reference.xlsx",
            source_version="catalogue-test",
            source_row_number=row_number * 10,
            source_sha256="a" * 64,
        )

    def make_object(
        self,
        row_number,
        code,
        description=None,
        subclass="Personnel Services",
        group_name="Salaries",
        status=None,
        is_current=True,
        is_selectable=True,
        hierarchy_matches=True,
    ):
        group = self.make_group(row_number, subclass, group_name)
        return UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_OBJECT_CODE,
            parent=group,
            classification="Expenses",
            sub_class=subclass,
            group=group_name if hierarchy_matches else "Different Group",
            object_code=description or f"Object {row_number}",
            uacs_code=code,
            status=status,
            is_current=is_current,
            is_selectable=is_selectable,
            source_file="reference.xlsx",
            source_version="catalogue-test",
            source_row_number=row_number * 10 + 1,
            source_sha256="a" * 64,
        )

    def make_sub_object(self, object_code, row_number):
        return UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
            parent=object_code,
            classification=object_code.classification,
            sub_class=object_code.sub_class,
            group=object_code.group,
            object_code=object_code.object_code,
            sub_object_code="Supporting sub-object",
            uacs_code=object_code.uacs_code[:-1] + str(row_number % 10),
            status=UACSObjectCode.STATUS_ACTIVE,
            source_file="reference.xlsx",
            source_version="catalogue-test",
            source_row_number=row_number * 10 + 2,
            source_sha256="a" * 64,
        )

    def get_catalogue(self, params=None):
        request = self.factory.get(self.endpoint, params or {})
        force_authenticate(request, user=self.user)
        return list_uacs_object_codes(request)

    def test_search_matches_object_code_description(self):
        self.make_object(1, "5010101000", "Regular Salaries")
        self.make_object(2, "5010201000", "Transportation Allowance")

        response = self.get_catalogue({"search": "regular salar"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["data"][0]["object_code"], "Regular Salaries")

    def test_search_matches_uacs_code(self):
        expected = self.make_object(1, "5010101000", "Regular Salaries")
        self.make_object(2, "5010201000", "Transportation Allowance")

        response = self.get_catalogue({"search": "0101000"})

        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["data"][0]["id"], str(expected.id))

    def test_catalogue_paginates_with_bounded_page_size(self):
        for row in range(1, 6):
            self.make_object(row, f"501010{row:04d}")

        response = self.get_catalogue({"page": 2, "page_size": 2})

        self.assertEqual(response.data["count"], 5)
        self.assertEqual(response.data["page"], 2)
        self.assertEqual(response.data["page_size"], 2)
        self.assertEqual(response.data["total_pages"], 3)
        self.assertEqual(len(response.data["data"]), 2)

    def test_catalogue_excludes_sub_object_codes(self):
        object_code = self.make_object(1, "5010101000")
        self.make_sub_object(object_code, 1)

        response = self.get_catalogue()

        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["data"][0]["id"], str(object_code.id))
        self.assertNotIn("sub_object_code", response.data["data"][0])

    def test_expanded_catalogue_returns_child_with_parent_selection_id(self):
        parent = self.make_object(1, "5010101000", "Regular Salaries")
        child = self.make_sub_object(parent, 1)

        response = self.get_catalogue({"include_sub_object_codes": "true"})
        by_result_id = {row["result_id"]: row for row in response.data["data"]}

        self.assertEqual(response.data["count"], 2)
        self.assertEqual(by_result_id[str(parent.id)]["result_type"], "OBJECT_CODE")
        child_result = by_result_id[str(child.id)]
        self.assertEqual(child_result["result_type"], "SUB_OBJECT_CODE")
        self.assertEqual(child_result["id"], str(parent.id))
        self.assertEqual(child_result["sub_object_code"], child.sub_object_code)
        self.assertEqual(child_result["sub_object_uacs_code"], child.uacs_code)
        self.assertEqual(child_result["object_code"], parent.object_code)
        self.assertEqual(child_result["uacs_code"], parent.uacs_code)
        self.assertEqual(child_result["sub_class"], parent.sub_class)
        self.assertEqual(child_result["group"], parent.group)

    def test_expanded_catalogue_searches_child_and_parent_fields(self):
        parent = self.make_object(1, "5010101000", "Regular Salaries")
        child = self.make_sub_object(parent, 1)

        child_description = self.get_catalogue({
            "include_sub_object_codes": "true",
            "search": "Supporting sub-object",
        })
        self.assertEqual(child_description.data["count"], 1)
        self.assertEqual(child_description.data["data"][0]["result_id"], str(child.id))

        child_code = self.get_catalogue({
            "include_sub_object_codes": "true",
            "search": child.uacs_code[-4:],
        })
        self.assertEqual(child_code.data["count"], 1)
        self.assertEqual(child_code.data["data"][0]["result_id"], str(child.id))

        parent_description = self.get_catalogue({
            "include_sub_object_codes": "true",
            "search": "Regular Salaries",
        })
        result_types = {row["result_type"] for row in parent_description.data["data"]}
        self.assertEqual(result_types, {"OBJECT_CODE", "SUB_OBJECT_CODE"})

        parent_code = self.get_catalogue({
            "include_sub_object_codes": "true",
            "search": parent.uacs_code,
        })
        self.assertEqual(parent_code.data["count"], 2)
        self.assertEqual(
            {row["result_type"] for row in parent_code.data["data"]},
            {"OBJECT_CODE", "SUB_OBJECT_CODE"},
        )

    def test_expanded_catalogue_excludes_inactive_unresolved_and_ineligible_children(self):
        eligible_parent = self.make_object(1, "5010101000", "Eligible Parent")
        eligible_child = self.make_sub_object(eligible_parent, 1)
        inactive_child = self.make_sub_object(eligible_parent, 2)
        inactive_child.status = UACSObjectCode.STATUS_INACTIVE
        inactive_child.save(update_fields=["status"])
        noncurrent_child = self.make_sub_object(eligible_parent, 3)
        noncurrent_child.is_current = False
        noncurrent_child.save(update_fields=["is_current"])
        unresolved_child = self.make_sub_object(eligible_parent, 4)
        unresolved_child.parent = None
        unresolved_child.save(update_fields=["parent"])

        ineligible_parent = self.make_object(
            5, "5010501000", "Ineligible Parent", is_selectable=False
        )
        ineligible_child = self.make_sub_object(ineligible_parent, 5)

        response = self.get_catalogue({
            "include_sub_object_codes": "true",
            "search": "Supporting sub-object",
        })
        returned_result_ids = {row["result_id"] for row in response.data["data"]}

        self.assertEqual(response.data["count"], 1)
        self.assertEqual(returned_result_ids, {str(eligible_child.id)})
        self.assertNotIn(str(inactive_child.id), returned_result_ids)
        self.assertNotIn(str(noncurrent_child.id), returned_result_ids)
        self.assertNotIn(str(unresolved_child.id), returned_result_ids)
        self.assertNotIn(str(ineligible_child.id), returned_result_ids)

    def test_expanded_catalogue_duplicate_child_codes_keep_unique_result_ids(self):
        parent = self.make_object(1, "5010101000", "Regular Salaries")
        first = self.make_sub_object(parent, 1)
        second = self.make_sub_object(parent, 2)
        second.uacs_code = first.uacs_code
        second.save(update_fields=["uacs_code"])

        response = self.get_catalogue({
            "include_sub_object_codes": "true",
            "search": first.uacs_code,
        })
        child_results = [
            row for row in response.data["data"]
            if row["result_type"] == "SUB_OBJECT_CODE"
        ]

        self.assertEqual(len(child_results), 2)
        self.assertEqual({row["id"] for row in child_results}, {str(parent.id)})
        self.assertEqual(
            {row["result_id"] for row in child_results},
            {str(first.id), str(second.id)},
        )

    def test_expanded_catalogue_paginates_combined_rows_and_avoids_n_plus_one(self):
        for row in range(1, 4):
            parent = self.make_object(row, f"501010{row:04d}")
            self.make_sub_object(parent, row)

        with CaptureQueriesContext(connection) as queries:
            response = self.get_catalogue({
                "include_sub_object_codes": "true",
                "page": 2,
                "page_size": 2,
            })

        self.assertEqual(response.data["count"], 6)
        self.assertEqual(response.data["total_pages"], 3)
        self.assertEqual(len(response.data["data"]), 2)
        self.assertEqual(len(queries), 2)  # count plus joined result page

    def test_default_catalogue_response_remains_object_code_only(self):
        parent = self.make_object(1, "5010101000", "Regular Salaries")
        self.make_sub_object(parent, 1)

        response = self.get_catalogue()
        result = response.data["data"][0]

        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            set(result),
            {"id", "object_code", "uacs_code", "classification", "sub_class", "group"},
        )
        self.assertNotIn("result_id", result)

    def test_catalogue_excludes_inactive_noncurrent_nonselectable_and_bad_hierarchy(self):
        self.make_object(1, "5010101000", status=UACSObjectCode.STATUS_INACTIVE)
        self.make_object(2, "5010201000", is_current=False, is_selectable=False)
        self.make_object(3, "5010301000", is_selectable=False)
        self.make_object(4, "5010401000", hierarchy_matches=False)
        eligible = self.make_object(5, "5010501000")

        response = self.get_catalogue()

        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["data"][0]["id"], str(eligible.id))

    def test_serializer_returns_hierarchy_and_exact_classification_mapping(self):
        objects = [
            self.make_object(1, "5010101000", subclass="Personnel Services"),
            self.make_object(
                2,
                "5020101000",
                subclass="Maintenance and Other Operating Expenses",
                group_name="Operating Costs",
            ),
            self.make_object(
                3,
                "5060101000",
                subclass="Capital Outlays",
                group_name="Capital Assets",
            ),
        ]

        response = self.get_catalogue()
        by_id = {record["id"]: record for record in response.data["data"]}

        self.assertEqual(by_id[str(objects[0].id)]["classification"], "PS")
        self.assertEqual(by_id[str(objects[1].id)]["classification"], "MOOE")
        self.assertEqual(by_id[str(objects[2].id)]["classification"], "CO")
        self.assertEqual(by_id[str(objects[1].id)]["sub_class"], "Maintenance and Other Operating Expenses")
        self.assertEqual(by_id[str(objects[2].id)]["group"], "Capital Assets")
        self.assertEqual(by_id[str(objects[0].id)]["uacs_code"], "5010101000")

    def test_valid_selection_helper_accepts_eligible_database_id(self):
        expected = self.make_object(1, "5010101000")

        selected = validate_uacs_object_code_selection(str(expected.id))

        self.assertEqual(selected, expected)

    def test_selection_helper_rejects_missing_and_ineligible_records(self):
        self.make_object(1, "5010101000", is_selectable=False)

        with self.assertRaises(ValidationError):
            validate_uacs_object_code_selection("00000000-0000-0000-0000-000000000000")
        with self.assertRaises(ValidationError):
            validate_uacs_object_code_selection("not-a-uuid")

    def test_duplicate_uacs_codes_are_distinguished_by_database_id(self):
        first = self.make_object(1, "5010101000", "Object Alpha")
        second = self.make_object(2, "5010101000", "Object Beta")

        response = self.get_catalogue({"search": "5010101000"})
        ids = {record["id"] for record in response.data["data"]}

        self.assertEqual(response.data["count"], 2)
        self.assertEqual(ids, {str(first.id), str(second.id)})
        self.assertNotEqual(first.id, second.id)

    def test_catalogue_requires_authentication(self):
        request = self.factory.get(self.endpoint)
        response = list_uacs_object_codes(request)

        self.assertEqual(response.status_code, 401)

    def test_catalogue_is_read_only(self):
        request = self.factory.post(self.endpoint, {}, format="json")
        force_authenticate(request, user=self.user)

        response = list_uacs_object_codes(request)

        self.assertEqual(response.status_code, 405)

    def test_eligible_queryset_uses_parent_join_without_n_plus_one(self):
        for row in range(1, 4):
            self.make_object(row, f"501010{row:04d}")

        with CaptureQueriesContext(connection) as queries:
            response = self.get_catalogue()

        self.assertEqual(response.data["count"], 3)
        self.assertEqual(len(queries), 2)  # count plus joined result page
