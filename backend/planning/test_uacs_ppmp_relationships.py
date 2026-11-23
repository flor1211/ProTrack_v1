from datetime import date
from decimal import Decimal

from django.db.models.deletion import ProtectedError
from django.test import TestCase

from compliance.models import BudgetObject, ItemCategorization, UACSObjectCode
from departments.models import Department
from planning.models import (
    DepartmentBudget,
    FiscalYear,
    PPMP,
    PPMPItem,
    PPMPUACSAnalysis,
)
from tenants.models import Tenant
from users.models import User


class PPMPUACSRelationshipTests(TestCase):
    def setUp(self):
        self.tenant = Tenant.objects.create(
            organization_name="UACS relationship tenant",
            subdomain="uacs-relationship-tenant",
        )
        self.department = Department.objects.create(
            tenant=self.tenant,
            name="Planning",
            code="PLAN",
        )
        self.user = User.objects.create_user(
            username="uacs-relationship-head",
            password="test-password",
            tenant=self.tenant,
            department=self.department,
            role="DEPARTMENT_HEAD",
        )
        fiscal_year = FiscalYear.objects.create(
            tenant=self.tenant,
            year=2026,
            start_date=date(2026, 1, 1),
            end_date=date(2026, 12, 31),
        )
        self.budget = DepartmentBudget.objects.create(
            tenant=self.tenant,
            department=self.department,
            fiscal_year=fiscal_year,
            source_of_funds="General Fund",
        )
        self.ppmp = self.make_ppmp("PPMP One")
        self.item_one = self.make_item(self.ppmp, "Paper")
        self.item_two = self.make_item(self.ppmp, "Ink")
        self.object_code_one = self.make_uacs_object_code(10, "5010101000")
        self.object_code_two = self.make_uacs_object_code(11, "5010201000")

    def make_ppmp(self, name):
        return PPMP.objects.create(
            tenant=self.tenant,
            department=self.department,
            department_budget=self.budget,
            created_by=self.user,
            fiscal_year=2026,
            project_description=name,
        )

    def make_item(self, ppmp, name):
        return PPMPItem.objects.create(
            ppmp=ppmp,
            requested_product_name=name,
            specification="Test specification",
            reason="Test purpose",
            quantity=1,
            unit="unit",
            estimated_unit_cost=Decimal("25.00"),
        )

    def make_uacs_object_code(self, row_number, code):
        return UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_OBJECT_CODE,
            classification="Expenses",
            sub_class="Personnel Services",
            group="Salaries and Wages",
            object_code=f"Test Object Code {row_number}",
            uacs_code=code,
            source_file="reference.xlsx",
            source_version="reference-2026",
            source_row_number=row_number,
            source_sha256="a" * 64,
        )

    def test_ppmp_has_one_nullable_final_selection_shared_by_its_items(self):
        self.assertIsNone(self.ppmp.selected_uacs_object_code)

        self.ppmp.selected_uacs_object_code = self.object_code_one
        self.ppmp.save(update_fields=["selected_uacs_object_code"])
        self.item_one.refresh_from_db()
        self.item_two.refresh_from_db()

        self.assertEqual(
            self.item_one.ppmp.selected_uacs_object_code,
            self.object_code_one,
        )
        self.assertEqual(
            self.item_two.ppmp.selected_uacs_object_code,
            self.object_code_one,
        )
        self.assertFalse(hasattr(self.item_one, "selected_uacs_object_code"))

    def test_different_ppmps_can_select_different_object_codes(self):
        other_ppmp = self.make_ppmp("PPMP Two")
        self.ppmp.selected_uacs_object_code = self.object_code_one
        self.ppmp.save(update_fields=["selected_uacs_object_code"])
        other_ppmp.selected_uacs_object_code = self.object_code_two
        other_ppmp.save(update_fields=["selected_uacs_object_code"])

        self.assertEqual(self.ppmp.selected_uacs_object_code, self.object_code_one)
        self.assertEqual(other_ppmp.selected_uacs_object_code, self.object_code_two)

    def test_existing_ppmp_items_remain_valid_without_a_selection(self):
        self.assertIsNone(self.ppmp.selected_uacs_object_code)
        self.assertEqual(self.ppmp.items.count(), 2)
        self.assertEqual(self.item_one.requested_product_name, "Paper")

    def test_existing_item_categorization_functionality_is_unchanged(self):
        budget_object = BudgetObject.objects.create(
            tenant=self.tenant,
            code="MOOE",
            name="Maintenance and Other Operating Expenses",
        )
        categorization = ItemCategorization.objects.create(
            ppmp_item=self.item_one,
            suggested_budget_object=budget_object,
            confidence_score=Decimal("90.00"),
            ai_reasoning="Existing item analysis",
        )

        self.assertEqual(categorization.suggested_budget_object, budget_object)
        self.assertEqual(categorization.ai_reasoning, "Existing item analysis")

    def test_ppmp_analysis_recommendation_is_separate_from_final_selection(self):
        self.ppmp.selected_uacs_object_code = self.object_code_one
        self.ppmp.save(update_fields=["selected_uacs_object_code"])
        analysis = PPMPUACSAnalysis.objects.create(
            ppmp=self.ppmp,
            recommended_uacs_object_code=self.object_code_two,
            analyzed_by=self.user,
            reasoning="Recommendation for the full PPMP",
        )

        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.selected_uacs_object_code, self.object_code_one)
        self.assertEqual(analysis.recommended_uacs_object_code, self.object_code_two)

    def test_reanalysis_history_does_not_overwrite_final_selection(self):
        self.ppmp.selected_uacs_object_code = self.object_code_one
        self.ppmp.save(update_fields=["selected_uacs_object_code"])
        PPMPUACSAnalysis.objects.create(
            ppmp=self.ppmp,
            recommended_uacs_object_code=self.object_code_two,
            analyzed_by=self.user,
        )
        second_analysis = PPMPUACSAnalysis.objects.create(
            ppmp=self.ppmp,
            recommended_uacs_object_code=None,
            analyzed_by=self.user,
            reasoning="No suitable recommendation on reanalysis",
        )

        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.selected_uacs_object_code, self.object_code_one)
        self.assertEqual(self.ppmp.uacs_analyses.count(), 2)
        self.assertIsNone(second_analysis.recommended_uacs_object_code)

    def test_uacs_object_code_is_protected_while_referenced(self):
        self.ppmp.selected_uacs_object_code = self.object_code_one
        self.ppmp.save(update_fields=["selected_uacs_object_code"])
        PPMPUACSAnalysis.objects.create(
            ppmp=self.ppmp,
            recommended_uacs_object_code=self.object_code_two,
        )

        with self.assertRaises(ProtectedError):
            self.object_code_one.delete()
        with self.assertRaises(ProtectedError):
            self.object_code_two.delete()
