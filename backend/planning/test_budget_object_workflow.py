from decimal import Decimal
from unittest.mock import patch

from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from compliance.models import (
    BudgetObject,
    ItemCategory,
    ItemCategorization,
    ProcurementCategory,
    StandardizedItem,
)
from departments.models import Department
from procurement.models import Product, PurchaseRequest, PurchaseRequestItem
from tenants.models import Tenant
from users.models import User

from .models import APP, PPMP, PPMPItem
from procurement.serializers import CreatePRItemSerializer, PurchaseRequestItemSerializer


@override_settings(SECURE_SSL_REDIRECT=False)
class PPMPBudgetObjectWorkflowTests(TestCase):
    def setUp(self):
        self.tenant = Tenant.objects.create(
            organization_name="Tenant One", subdomain="tenant-one"
        )
        self.other_tenant = Tenant.objects.create(
            organization_name="Tenant Two", subdomain="tenant-two"
        )
        self.staff = User.objects.create_user(
            username="procurement-staff",
            password="test-password",
            role="PROCUREMENT_STAFF",
            tenant=self.tenant,
        )
        self.head = User.objects.create_user(
            username="procurement-head",
            password="test-password",
            role="PROCUREMENT_HEAD",
            tenant=self.tenant,
        )
        self.department = Department.objects.create(
            tenant=self.tenant, name="IT", code="IT"
        )
        self.ppmp = PPMP.objects.create(
            tenant=self.tenant,
            department=self.department,
            created_by=self.staff,
            fiscal_year=2026,
        )
        self.ppmp_item = PPMPItem.objects.create(
            ppmp=self.ppmp,
            requested_product_name="Laptop",
            specification="Business laptop",
            reason="Staff workstation",
            quantity=1,
            unit="each",
            estimated_unit_cost=Decimal("1000.00"),
            status="FOR_REVIEW",
        )
        self.budget_object = BudgetObject.objects.create(
            tenant=self.tenant,
            code="CO",
            name="Capital Outlay",
            active=True,
        )
        self.other_budget_object = BudgetObject.objects.create(
            tenant=self.other_tenant,
            code="CO",
            name="Other Tenant Capital Outlay",
            active=True,
        )
        self.procurement_category = ProcurementCategory.objects.create(
            name="GOODS"
        )
        self.item_category = ItemCategory.objects.create(
            tenant=self.tenant,
            procurement_category=self.procurement_category,
            name="ICT Equipment",
        )
        self.standardized_item = StandardizedItem.objects.create(
            tenant=self.tenant,
            item_category=self.item_category,
            name="Laptop",
        )
        self.client = APIClient()
        self.client.force_authenticate(self.staff)

    def create_categorization(self, confidence, budget_object=None, standardization_status="PENDING"):
        return ItemCategorization.objects.create(
            ppmp_item=self.ppmp_item,
            suggested_procurement_category=self.procurement_category,
            suggested_item_category=self.item_category,
            suggested_standardized_item="Laptop",
            suggested_budget_object=budget_object,
            budget_object_confidence=confidence,
            budget_object_reasoning="AI budget reasoning",
            confidence_score=Decimal("92.00"),
            ai_reasoning="AI item reasoning",
            analyzed_by=self.staff,
            standardization_status=standardization_status,
            compliance_status="MANUAL_REVIEW" if confidence is None or confidence < 70 else "COMPLIANT",
        )

    def manual_resolution_url(self):
        return f"/api/planning/ppmps/items/for-review/{self.ppmp_item.id}/resolve-budget-object/"

    def approve_url(self):
        return f"/api/planning/ppmps/items/for-review/{self.ppmp_item.id}/approve/"

    @patch("planning.views.create_audit_log")
    def test_below_70_and_missing_budget_object_block_standardization_approval(self, _audit):
        for confidence, budget_object in ((Decimal("69.99"), self.budget_object), (None, None)):
            categorization = self.create_categorization(confidence, budget_object)
            response = self.client.post(self.approve_url())
            self.assertEqual(response.status_code, 409)
            categorization.refresh_from_db()
            self.assertEqual(categorization.standardization_status, "PENDING")
            categorization.delete()

    @patch("planning.views.create_audit_log")
    def test_exactly_70_is_eligible_for_ai_approval(self, _audit):
        self.create_categorization(Decimal("70.00"), self.budget_object)
        response = self.client.post(self.approve_url())
        self.assertEqual(response.status_code, 200, response.data)
        product = Product.objects.get(source_ppmp_item=self.ppmp_item)
        self.assertEqual(product.budget_object, self.budget_object)
        self.assertEqual(product.budget_object_source, "AI")

    @patch("planning.views.create_audit_log")
    def test_invalid_and_cross_tenant_ai_budget_objects_are_blocked(self, _audit):
        categorization = self.create_categorization(
            Decimal("99.00"), self.other_budget_object
        )
        response = self.client.post(self.approve_url())
        self.assertEqual(response.status_code, 409)
        categorization.refresh_from_db()
        self.assertEqual(categorization.standardization_status, "PENDING")
        self.assertFalse(Product.objects.filter(source_ppmp_item=self.ppmp_item).exists())

    @patch("planning.views.create_audit_log")
    def test_manual_resolution_rejects_cross_tenant_and_preserves_ai_fields(self, _audit):
        categorization = self.create_categorization(Decimal("45.00"), None)
        response = self.client.post(
            self.manual_resolution_url(),
            {"budget_object_id": str(self.other_budget_object.id)},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

        response = self.client.post(
            self.manual_resolution_url(),
            {"budget_object_id": str(self.budget_object.id)},
            format="json",
        )
        self.assertEqual(response.status_code, 200, response.data)
        categorization.refresh_from_db()
        self.assertEqual(categorization.resolved_budget_object, self.budget_object)
        self.assertEqual(categorization.budget_object_resolved_by, self.staff)
        self.assertIsNotNone(categorization.budget_object_resolved_at)
        self.assertIsNone(categorization.suggested_budget_object)
        self.assertEqual(categorization.budget_object_confidence, Decimal("45.00"))
        self.assertEqual(categorization.budget_object_reasoning, "AI budget reasoning")
        self.assertEqual(categorization.standardization_status, "PENDING")

    @patch("planning.views.create_audit_log")
    def test_acceptance_after_manual_resolution_creates_product_with_manual_source(self, _audit):
        categorization = self.create_categorization(Decimal("45.00"), None)
        resolution = self.client.post(
            self.manual_resolution_url(),
            {"budget_object_id": str(self.budget_object.id)},
            format="json",
        )
        self.assertEqual(resolution.status_code, 200, resolution.data)

        response = self.client.post(self.approve_url())
        self.assertEqual(response.status_code, 200, response.data)
        product = Product.objects.get(source_ppmp_item=self.ppmp_item)
        categorization.refresh_from_db()
        self.assertEqual(product.budget_object, self.budget_object)
        self.assertEqual(product.budget_object_source, "MANUAL")
        self.assertEqual(categorization.standardization_status, "APPROVED")

    @patch("procurement.views.create_audit_log")
    def test_product_approval_requires_matching_resolved_budget_object(self, _audit):
        categorization = self.create_categorization(Decimal("45.00"), None)
        product = Product.objects.create(
            tenant=self.tenant,
            source_ppmp_item=self.ppmp_item,
            name="Laptop Product",
            procurement_category=self.procurement_category,
            item_category=self.item_category,
            standardized_item=self.standardized_item,
            unit="each",
            status="PENDING",
            created_by=self.staff,
        )
        client = APIClient()
        client.force_authenticate(self.head)
        response = client.post(f"/api/procurement/products/{product.id}/approve/")
        self.assertEqual(response.status_code, 409)
        product.refresh_from_db()
        self.assertEqual(product.status, "PENDING")
        self.assertEqual(categorization.standardization_status, "PENDING")

    def test_purchase_request_item_retrieves_product_budget_object(self):
        categorization = self.create_categorization(Decimal("75.00"), self.budget_object)
        product = Product.objects.create(
            tenant=self.tenant,
            source_ppmp_item=self.ppmp_item,
            name="Laptop Product",
            procurement_category=self.procurement_category,
            item_category=self.item_category,
            standardized_item=self.standardized_item,
            budget_object=self.budget_object,
            budget_object_source="AI",
            unit="each",
            status="APPROVED",
            created_by=self.staff,
        )
        self.ppmp_item.product = product
        self.ppmp_item.status = "READY"
        self.ppmp_item.save(update_fields=["product", "status"])
        app = APP.objects.create(
            tenant=self.tenant,
            fiscal_year=2026,
            generated_by=self.staff,
        )
        app.ppmps.add(self.ppmp)
        purchase_request = PurchaseRequest.objects.create(
            tenant=self.tenant,
            department=self.department,
            app=app,
            created_by=self.staff,
            pr_number="PR-2026-TEST-001",
            purpose="Test budget object retrieval",
        )

        serializer = CreatePRItemSerializer(
            data={"ppmp_item_id": str(self.ppmp_item.id), "quantity": 1},
            context={"purchase_request": purchase_request},
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)
        pr_item = serializer.save(purchase_request=purchase_request)
        detail = PurchaseRequestItemSerializer(pr_item).data
        self.assertEqual(detail["budget_object_code"], "CO")
        self.assertEqual(detail["budget_object_name"], "Capital Outlay")
        self.assertEqual(detail["budget_object_source"], "AI")
        self.assertEqual(categorization.suggested_budget_object, self.budget_object)

    @patch("planning.views.create_audit_log")
    def test_rejection_preserves_original_ai_budget_recommendation(self, _audit):
        categorization = self.create_categorization(Decimal("55.00"), self.budget_object)
        response = self.client.post(
            f"/api/planning/ppmps/items/for-review/{self.ppmp_item.id}/reject/",
            {"rejection_reason": "Please review the classification."},
            format="json",
        )
        self.assertEqual(response.status_code, 200, response.data)
        categorization.refresh_from_db()
        self.ppmp_item.refresh_from_db()
        self.assertEqual(categorization.standardization_status, "REJECTED")
        self.assertEqual(categorization.suggested_budget_object, self.budget_object)
        self.assertEqual(categorization.budget_object_confidence, Decimal("55.00"))
        self.assertEqual(categorization.budget_object_reasoning, "AI budget reasoning")
        self.assertEqual(self.ppmp_item.status, "REJECTED")

