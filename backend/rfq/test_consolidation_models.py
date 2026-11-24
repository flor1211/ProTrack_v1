from datetime import date
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.utils import timezone

from departments.models import Department
from planning.models import APP, DepartmentBudget, FiscalYear
from procurement.models import PurchaseRequest, PurchaseRequestItem
from purchaseorders.models import PurchaseOrder, PurchaseOrderBudgetAllocation
from rfq.models import (
    RFQ,
    RFQItem,
    RFQItemAllocation,
    RFQPurchaseRequest,
    Quotation,
    QuotationItem,
)
from suppliers.models import SupplierProfile
from tenants.models import Tenant


class RFQConsolidationModelTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        User = get_user_model()
        cls.tenant = Tenant.objects.create(
            organization_name="Test Tenant",
            subdomain="rfq-consolidation-test",
        )
        cls.department_a = Department.objects.create(
            tenant=cls.tenant,
            name="Department A",
        )
        cls.department_b = Department.objects.create(
            tenant=cls.tenant,
            name="Department B",
        )
        cls.user = User.objects.create_user(
            username="rfq-consolidation-user",
            password="not-used",
            role="PROCUREMENT_STAFF",
            tenant=cls.tenant,
        )
        cls.app = APP.objects.create(
            tenant=cls.tenant,
            fiscal_year=2026,
        )
        cls.pr_a = PurchaseRequest.objects.create(
            tenant=cls.tenant,
            department=cls.department_a,
            app=cls.app,
            created_by=cls.user,
            pr_number="TEST-PR-A",
            purpose="Office supplies",
        )
        cls.pr_b = PurchaseRequest.objects.create(
            tenant=cls.tenant,
            department=cls.department_b,
            app=cls.app,
            created_by=cls.user,
            pr_number="TEST-PR-B",
            purpose="Office supplies",
        )
        cls.pr_item_a = PurchaseRequestItem.objects.create(
            purchase_request=cls.pr_a,
            item_name="Bond Paper",
            specification="A4, 80 gsm",
            quantity=5,
            unit="ream",
            unit_cost=Decimal("250.00"),
        )
        cls.pr_item_b = PurchaseRequestItem.objects.create(
            purchase_request=cls.pr_b,
            item_name="Bond Paper",
            specification="A4, 80 gsm",
            quantity=2,
            unit="ream",
            unit_cost=Decimal("250.00"),
        )
        cls.rfq = RFQ.objects.create(
            tenant=cls.tenant,
            purchase_request=cls.pr_a,
            rfq_number="TEST-RFQ-1",
            title="Consolidated supplies",
            closing_date=timezone.now() + timezone.timedelta(days=7),
        )
        cls.rfq_item = RFQItem.objects.create(
            rfq=cls.rfq,
            item_name="Bond Paper",
            specification="A4, 80 gsm",
            unit="ream",
            quantity=Decimal("7.00"),
        )
        cls.allocation_a = RFQItemAllocation.objects.create(
            rfq_item=cls.rfq_item,
            pr_item=cls.pr_item_a,
            quantity=Decimal("5.00"),
        )
        cls.allocation_b = RFQItemAllocation.objects.create(
            rfq_item=cls.rfq_item,
            pr_item=cls.pr_item_b,
            quantity=Decimal("2.00"),
        )

    def test_one_rfq_can_link_prs_from_different_departments(self):
        RFQPurchaseRequest.objects.create(
            rfq=self.rfq,
            purchase_request=self.pr_a,
        )
        RFQPurchaseRequest.objects.create(
            rfq=self.rfq,
            purchase_request=self.pr_b,
        )

        linked_departments = {
            link.purchase_request.department_id
            for link in self.rfq.purchase_request_links.select_related(
                "purchase_request__department"
            )
        }

        self.assertEqual(
            linked_departments,
            {self.department_a.id, self.department_b.id},
        )
        self.assertEqual(self.rfq_item.allocations.count(), 2)
        self.assertEqual(
            sum((row.quantity for row in self.rfq_item.allocations.all()), Decimal("0")),
            self.rfq_item.quantity,
        )

    def test_duplicate_source_item_on_one_rfq_line_is_rejected(self):
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                RFQItemAllocation.objects.create(
                    rfq_item=self.rfq_item,
                    pr_item=self.pr_item_a,
                    quantity=Decimal("1.00"),
                )

    def test_nonpositive_allocation_quantity_is_rejected(self):
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                RFQItemAllocation.objects.create(
                    rfq_item=self.rfq_item,
                    pr_item=PurchaseRequestItem.objects.create(
                        purchase_request=self.pr_a,
                        item_name="Envelope",
                        quantity=1,
                        unit="box",
                        unit_cost=Decimal("10.00"),
                    ),
                    quantity=Decimal("0.00"),
                )

    def test_source_pr_item_can_be_allocated_to_a_different_rfq(self):
        rfq_two = RFQ.objects.create(
            tenant=self.tenant,
            purchase_request=self.pr_b,
            rfq_number="TEST-RFQ-2",
            title="Another RFQ",
            closing_date=timezone.now() + timezone.timedelta(days=7),
        )
        rfq_item_two = RFQItem.objects.create(
            rfq=rfq_two,
            item_name="Bond Paper",
            specification="A4, 80 gsm",
            unit="ream",
            quantity=Decimal("1.00"),
        )

        allocation = RFQItemAllocation.objects.create(
            rfq_item=rfq_item_two,
            pr_item=self.pr_item_a,
            quantity=Decimal("1.00"),
        )

        self.assertEqual(allocation.pr_item_id, self.pr_item_a.id)
        self.assertEqual(self.pr_item_a.rfq_allocations.count(), 2)

    def test_quotation_item_accepts_migrated_dual_source_and_rejects_no_source(self):
        supplier_user = get_user_model().objects.create_user(
            username="quotation-source-test-supplier",
            password="not-used",
            role="SUPPLIER",
            tenant=self.tenant,
        )
        supplier = SupplierProfile.objects.create(
            tenant=self.tenant,
            user=supplier_user,
            company_name="Quotation Source Supplier",
            email="quotation-source@example.test",
        )
        quotation = Quotation.objects.create(
            rfq=self.rfq,
            supplier=supplier,
            file_url="https://example.test/quotation.pdf",
        )
        migrated_line = QuotationItem.objects.create(
            quotation=quotation,
            pr_item=self.pr_item_a,
            rfq_item=self.rfq_item,
            item_name="Bond Paper",
            specifications="A4, 80 gsm",
            unit="ream",
            quantity=Decimal("5.00"),
            unit_price=Decimal("250.00"),
        )
        self.assertEqual(migrated_line.pr_item_id, self.pr_item_a.id)
        self.assertEqual(migrated_line.rfq_item_id, self.rfq_item.id)

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                QuotationItem.objects.create(
                    quotation=quotation,
                    item_name="No source",
                    specifications="Unlinked line",
                    unit="each",
                    quantity=Decimal("1.00"),
                    unit_price=Decimal("1.00"),
                )

    def test_po_budget_allocation_retains_source_and_department_budget(self):
        fiscal_year = FiscalYear.objects.create(
            tenant=self.tenant,
            year=2026,
            start_date=date(2026, 1, 1),
            end_date=date(2026, 12, 31),
        )
        budget = DepartmentBudget.objects.create(
            tenant=self.tenant,
            fiscal_year=fiscal_year,
            department=self.department_a,
            source_of_funds="General Fund",
        )
        supplier_user = get_user_model().objects.create_user(
            username="rfq-consolidation-supplier",
            password="not-used",
            role="SUPPLIER",
            tenant=self.tenant,
        )
        supplier = SupplierProfile.objects.create(
            tenant=self.tenant,
            user=supplier_user,
            company_name="Test Supplier",
            email="supplier@example.test",
        )
        po = PurchaseOrder.objects.create(
            tenant=self.tenant,
            rfq=self.rfq,
            supplier=supplier,
            po_number="TEST-PO-1",
            amount=Decimal("1250.00"),
        )

        allocation = PurchaseOrderBudgetAllocation.objects.create(
            purchase_order=po,
            rfq_item_allocation=self.allocation_a,
            department_budget=budget,
            quantity=Decimal("5.00"),
            amount=Decimal("1250.00"),
        )

        self.assertEqual(po.budget_allocations.get(), allocation)
        self.assertEqual(allocation.rfq_item_allocation.pr_item, self.pr_item_a)
        self.assertEqual(allocation.department_budget.department, self.department_a)
