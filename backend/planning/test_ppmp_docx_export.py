from datetime import date
from decimal import Decimal
from io import BytesIO
from uuid import uuid4

from docx import Document
from django.test import TestCase
from rest_framework.test import APIRequestFactory, force_authenticate

from compliance.models import UACSObjectCode
from departments.models import Department
from planning.models import (
    DepartmentBudget, FiscalYear, PPMP, PPMPItem, PPMPItemQuarter, PPMPUACSAnalysis,
)
from planning.views import download_ppmp_docx
from tenants.models import Tenant
from users.models import User


class PPMPDocxExportTests(TestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.tenant = Tenant.objects.create(
            organization_name="Export Test University", subdomain=f"export-{uuid4().hex[:10]}"
        )
        self.department = Department.objects.create(tenant=self.tenant, name="Registrar")
        self.head = self.make_user("DEPARTMENT_HEAD", self.tenant, self.department)
        year = FiscalYear.objects.create(
            tenant=self.tenant, year=2026, start_date=date(2026, 1, 1),
            end_date=date(2026, 12, 31), is_active=True,
        )
        budget = DepartmentBudget.objects.create(
            tenant=self.tenant, department=self.department, fiscal_year=year,
            source_of_funds="General Fund", allocated_budget=Decimal("10000.00"),
            created_by=self.head,
        )
        self.ppmp = PPMP.objects.create(
            tenant=self.tenant, department=self.department, department_budget=budget,
            created_by=self.head, fiscal_year=2026, project_description="Office Supplies",
            source_of_funds="General Fund", ppmp_number=f"PPMP-{uuid4().hex[:8]}",
        )
        self.object_code, self.sub_object_code = self.make_uacs_pair()
        self.ppmp.selected_uacs_object_code = self.object_code
        self.ppmp.selected_uacs_sub_object_code = self.sub_object_code
        self.ppmp.save(update_fields=["selected_uacs_object_code", "selected_uacs_sub_object_code"])

    def make_user(self, role, tenant, department=None):
        return User.objects.create_user(
            username=f"{role.lower()}-{uuid4().hex[:8]}", password="test-password",
            tenant=tenant, department=department, role=role,
        )

    def make_uacs_pair(self):
        group = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_GROUP, classification="Expenses",
            sub_class="MOOE", group="Office Supplies", uacs_code="50203",
            source_file="test.xlsx", source_version=f"test-{uuid4()}",
            source_row_number=1, source_sha256="a" * 64,
        )
        object_code = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_OBJECT_CODE, parent=group,
            classification="Expenses", sub_class="MOOE", group="Office Supplies",
            object_code="Office Supplies Expenses", uacs_code="50203010",
            is_selectable=True, source_file="test.xlsx", source_version=f"test-{uuid4()}",
            source_row_number=2, source_sha256="b" * 64,
        )
        sub_object_code = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE, parent=object_code,
            classification="Expenses", sub_class="MOOE", group="Office Supplies",
            object_code=object_code.object_code, sub_object_code="Consumables",
            uacs_code="5020301001", source_file="test.xlsx",
            source_version=f"test-{uuid4()}", source_row_number=3,
            source_sha256="c" * 64,
        )
        return object_code, sub_object_code

    def add_item(self, name, quantity, unit_cost, allocations=(), specification=""):
        item = PPMPItem.objects.create(
            ppmp=self.ppmp, requested_product_name=name, specification=specification,
            quantity=quantity, unit="unit", estimated_unit_cost=Decimal(unit_cost),
        )
        for quarter, qty in allocations:
            PPMPItemQuarter.objects.create(ppmp_item=item, quarter=quarter, quantity=qty)
        return item

    def request_export(self, user, ppmp_id=None):
        request = self.factory.get("/download-docx/")
        force_authenticate(request, user=user)
        return download_ppmp_docx(request, ppmp_id or self.ppmp.pk)

    def test_department_head_download_uses_final_sub_object_code_and_editable_tables(self):
        self.add_item("Bond Paper", 4, "12.50", [("Q1", 2), ("Q3", 2)], "A4, 80 gsm")
        response = self.request_export(self.head)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response["Content-Type"],
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        )
        self.assertIn("PPMP_2026_registrar.docx", response["Content-Disposition"])
        doc = Document(BytesIO(response.content))
        self.assertEqual(len(doc.tables), 3)
        item_table = doc.tables[1]
        self.assertIn("5020301001 Consumables", item_table.cell(2, 0).text)
        self.assertNotIn("50203010 Office Supplies Expenses", item_table.cell(2, 0).text)
        self.assertIn("Office Supplies", item_table.cell(2, 1).text)
        self.assertIn("Bond Paper", item_table.cell(2, 1).text)
        self.assertIn("A4, 80 gsm", item_table.cell(2, 1).text)
        self.assertEqual(item_table.cell(2, 2).text, "50.00")
        self.assertEqual(item_table.cell(2, 3).text, "12.50")
        self.assertEqual(item_table.cell(2, 4).text, "2")
        self.assertEqual(item_table.cell(2, 5).text, "25.00")
        self.assertEqual(item_table.cell(2, 6).text, "—")
        self.assertEqual(item_table.cell(2, 8).text, "2")
        self.assertEqual(item_table.cell(2, 9).text, "25.00")
        self.assertEqual(item_table.cell(3, 2).text, "50.00")
        self.assertEqual(item_table.cell(3, 9).text, "25.00")
        self.assertEqual(item_table.cell(4, 0).text, "GRAND TOTAL")
        self.assertEqual(item_table.cell(4, 2).text, "50.00")
        self.assertIn("Office Supplies", item_table.cell(2, 1).text)
        self.assertTrue(doc.sections[0].page_width > doc.sections[0].page_height)
        self.assertEqual(sum("tblHeader" in row._tr.xml for row in item_table.rows), 2)

    def test_zero_allocation_is_distinct_from_missing_allocation(self):
        self.add_item("Zero Quarter", 1, "8.25", [("Q1", 0)])
        response = self.request_export(self.head)
        doc = Document(BytesIO(response.content))
        item_table = doc.tables[1]
        self.assertEqual(item_table.cell(2, 4).text, "0")
        self.assertEqual(item_table.cell(2, 5).text, "0.00")
        self.assertEqual(item_table.cell(2, 6).text, "—")
        self.assertEqual(item_table.cell(3, 5).text, "0.00")
        self.assertEqual(item_table.cell(3, 7).text, "—")

    def test_multiple_items_keep_separate_costs_and_allocations(self):
        self.add_item("Paper", 2, "10.00", [("Q1", 2)])
        self.add_item("Ink", 1, "75.00", [("Q4", 1)], "Black")
        response = self.request_export(self.head)
        doc = Document(BytesIO(response.content))
        table = doc.tables[1]
        self.assertIn("Paper", table.cell(2, 1).text)
        self.assertEqual(table.cell(2, 3).text, "10.00")
        self.assertEqual(table.cell(2, 4).text, "2")
        self.assertIn("Ink", table.cell(3, 1).text)
        self.assertEqual(table.cell(3, 3).text, "75.00")
        self.assertEqual(table.cell(3, 10).text, "1")
        self.assertEqual(table.cell(3, 11).text, "75.00")
        self.assertEqual(table.cell(5, 2).text, "95.00")

    def test_unconfirmed_recommendation_is_not_used_as_final_category(self):
        recommended = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE, parent=self.object_code,
            classification="Expenses", sub_class="MOOE", group="Office Supplies",
            object_code=self.object_code.object_code, sub_object_code="Recommended Only",
            uacs_code="5020301099", source_file="test.xlsx",
            source_version=f"recommendation-{uuid4()}", source_row_number=4,
            source_sha256="d" * 64,
        )
        PPMPUACSAnalysis.objects.create(
            ppmp=self.ppmp, recommended_uacs_object_code=self.object_code,
            recommended_uacs_sub_object_code=recommended, analyzed_by=self.head,
        )
        self.add_item("Saved selection", 1, "1.00")
        response = self.request_export(self.head)
        table = Document(BytesIO(response.content)).tables[1]
        self.assertIn("5020301001 Consumables", table.cell(2, 0).text)
        self.assertNotIn("Recommended Only", table.cell(2, 0).text)

    def test_long_content_many_items_and_optional_headers_remain_in_docx(self):
        long_specification = "Long specification " * 100
        for index in range(45):
            self.add_item(
                f"Distinct item {index}", 1, "1.00", [("Q2", 1)], long_specification
            )
        self.ppmp.source_of_funds = None
        self.ppmp.save(update_fields=["source_of_funds"])
        self.ppmp.tenant.organization_name = ""
        self.ppmp.tenant.save(update_fields=["organization_name"])
        response = self.request_export(self.head)
        doc = Document(BytesIO(response.content))
        table = doc.tables[1]
        self.assertEqual(doc.tables[0].cell(0, 1).text, "Campus/Location: ")
        self.assertEqual(doc.tables[0].cell(1, 0).text, "Fund Source: ")
        self.assertEqual(len(table.rows), 49)
        self.assertIn("Distinct item 44", "\n".join(cell.text for row in table.rows for cell in row.cells))
        self.assertIn(long_specification, "\n".join(cell.text for row in table.rows for cell in row.cells))
        self.assertEqual(sum("tblHeader" in row._tr.xml for row in table.rows), 2)
        self.assertAlmostEqual(doc.sections[0].page_width.inches, 11.69, places=2)
        self.assertAlmostEqual(doc.sections[0].page_height.inches, 8.27, places=2)

    def test_missing_final_sub_object_code_is_a_clear_validation_error(self):
        self.ppmp.selected_uacs_sub_object_code = None
        self.ppmp.save(update_fields=["selected_uacs_sub_object_code"])
        response = self.request_export(self.head)
        self.assertEqual(response.status_code, 400)
        self.assertIn("final UACS Sub-Object Code", response.data["message"])

    def test_parent_object_code_cannot_be_used_as_final_category(self):
        self.ppmp.selected_uacs_sub_object_code = self.object_code
        self.ppmp.save(update_fields=["selected_uacs_sub_object_code"])
        response = self.request_export(self.head)
        self.assertEqual(response.status_code, 400)
        self.assertIn("Sub-Object Code", response.data["message"])

    def test_department_head_cannot_export_another_tenant_ppmp(self):
        other_tenant = Tenant.objects.create(
            organization_name="Other University", subdomain=f"other-{uuid4().hex[:10]}"
        )
        other_department = Department.objects.create(tenant=other_tenant, name="Other")
        other_head = self.make_user("DEPARTMENT_HEAD", other_tenant, other_department)
        self.assertEqual(self.request_export(other_head).status_code, 404)

    def test_procurement_roles_can_export_within_tenant(self):
        for role in ("PROCUREMENT_STAFF", "PROCUREMENT_HEAD"):
            with self.subTest(role=role):
                user = self.make_user(role, self.tenant)
                response = self.request_export(user)
                self.assertEqual(response.status_code, 200)

    def test_unauthorized_role_is_rejected(self):
        user = self.make_user("BAC_MEMBER", self.tenant)
        self.assertEqual(self.request_export(user).status_code, 403)
