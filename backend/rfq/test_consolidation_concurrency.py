"""PostgreSQL-only tests for concurrent consolidated RFQ creation."""

from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from decimal import Decimal
from threading import Barrier
from unittest import SkipTest

from django.contrib.auth import get_user_model
from django.db import close_old_connections, connection, connections
from django.db.models import Sum
from django.test import TransactionTestCase, skipUnlessDBFeature
from django.utils import timezone
from rest_framework.test import APIClient

from compliance.models import ItemCategory, ProcurementCategory, StandardizedItem
from departments.models import Department
from planning.models import APP, DepartmentBudget, FiscalYear, PPMP, PPMPItem
from procurement.models import ProcurementActivity, PurchaseRequest, PurchaseRequestItem
from tenants.models import Tenant
from rfq.models import RFQ, RFQItem, RFQItemAllocation, RFQPurchaseRequest


@skipUnlessDBFeature("has_select_for_update")
class ConsolidatedRFQCreationConcurrencyTests(TransactionTestCase):
    """Exercise source item locks using separate PostgreSQL connections."""

    reset_sequences = True

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        if connection.vendor != "postgresql":
            raise SkipTest("These tests require PostgreSQL row-level locks.")

    @classmethod
    def setUpTestData(cls):
        User = get_user_model()
        cls.tenant = Tenant.objects.create(
            organization_name="RFQ Concurrency Test Tenant",
            subdomain="rfq-concurrency-test",
        )
        cls.staff = User.objects.create_user(
            username="rfq-concurrency-staff",
            password="test-only",
            role="PROCUREMENT_STAFF",
            tenant=cls.tenant,
        )
        cls.app = APP.objects.create(tenant=cls.tenant, fiscal_year=2026)
        category = ProcurementCategory.objects.create(name="RFQ Concurrency Goods")
        item_category = ItemCategory.objects.create(
            tenant=cls.tenant,
            procurement_category=category,
            name="RFQ Concurrency Supplies",
        )
        standardized_item = StandardizedItem.objects.create(
            tenant=cls.tenant,
            item_category=item_category,
            name="Concurrency Test Paper",
        )

        cls.purchase_requests = []
        cls.purchase_request_items = []
        for index, department_name in enumerate(("Concurrency A", "Concurrency B"), start=1):
            department = Department.objects.create(tenant=cls.tenant, name=department_name)
            fiscal_year, _ = FiscalYear.objects.get_or_create(
                tenant=cls.tenant,
                year=2026,
                defaults={"start_date": date(2026, 1, 1), "end_date": date(2026, 12, 31)},
            )
            budget = DepartmentBudget.objects.create(
                tenant=cls.tenant,
                fiscal_year=fiscal_year,
                department=department,
                source_of_funds="General Fund",
            )
            ppmp = PPMP.objects.create(
                tenant=cls.tenant,
                department=department,
                department_budget=budget,
                created_by=cls.staff,
                fiscal_year=2026,
            )
            ppmp_item = PPMPItem.objects.create(
                ppmp=ppmp,
                requested_product_name="Concurrency Test Paper",
                specification="A4, 80 gsm",
                quantity=5,
                unit="ream",
                estimated_unit_cost=Decimal("100.00"),
            )
            pr = PurchaseRequest.objects.create(
                tenant=cls.tenant,
                department=department,
                app=cls.app,
                created_by=cls.staff,
                pr_number=f"CONC-PR-{index:03d}",
                purpose="RFQ concurrency test",
                status="APPROVED",
            )
            ProcurementActivity.objects.create(
                tenant=cls.tenant,
                purchase_request=pr,
                procurement_method="SMALL_VALUE_PROCUREMENT",
                requires_bac=True,
                status="BAC_IN_PROGRESS",
            )
            pr_item = PurchaseRequestItem.objects.create(
                purchase_request=pr,
                ppmp_item=ppmp_item,
                standardized_item=standardized_item,
                item_name="Concurrency Test Paper",
                specification="A4, 80 gsm",
                quantity=5,
                unit="ream",
                unit_cost=Decimal("100.00"),
            )
            cls.purchase_requests.append(pr)
            cls.purchase_request_items.append(pr_item)

    def _payload(self, primary_quantity, *, reverse=False):
        prs = list(reversed(self.purchase_requests)) if reverse else self.purchase_requests
        items = list(reversed(self.purchase_request_items)) if reverse else self.purchase_request_items
        allocations = [
            {
                "pr_item_id": str(pr_item.id),
                "quantity": str(
                    primary_quantity
                    if pr_item.id == self.purchase_request_items[0].id
                    else Decimal("1.00")
                ),
            }
            for pr_item in items
        ]
        return {
            "purchase_request_ids": [str(pr.id) for pr in prs],
            "closing_date": (timezone.now() + timedelta(days=7)).isoformat(),
            "items": [{"allocations": allocations}],
        }

    def _post_concurrently(self, requests):
        barrier = Barrier(len(requests))

        def worker(payload):
            # Each worker starts with a clean thread-local connection and
            # obtains its own connection when it makes the request.
            close_old_connections()
            try:
                with connections["default"].cursor() as cursor:
                    cursor.execute("SET lock_timeout = '15s'")
                client = APIClient()
                client.force_authenticate(user=self.staff)
                barrier.wait(timeout=10)
                response = client.post(
                    "/api/rfq/consolidation/create/",
                    payload,
                    format="json",
                )
                body = getattr(response, "data", None)
                return response.status_code, body
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=len(requests)) as executor:
            futures = [executor.submit(worker, payload) for payload in requests]
            return [future.result(timeout=25) for future in futures]

    def _allocated(self, pr_item):
        return RFQItemAllocation.objects.filter(pr_item=pr_item).aggregate(
            total=Sum("quantity")
        )["total"] or Decimal("0.00")

    def test_concurrent_partial_allocations_both_succeed(self):
        results = self._post_concurrently([
            self._payload(Decimal("2.00")),
            self._payload(Decimal("2.00"), reverse=True),
        ])

        self.assertEqual([status for status, _ in results], [201, 201], results)
        primary_item = self.purchase_request_items[0]
        total = self._allocated(primary_item)
        self.assertEqual(total, Decimal("4.00"))
        self.assertEqual(Decimal(primary_item.quantity) - total, Decimal("1.00"))
        self.assertEqual(RFQ.objects.count(), 2)
        self.assertEqual(RFQItem.objects.count(), 2)
        self.assertEqual(RFQPurchaseRequest.objects.count(), 4)
        self.assertEqual(RFQItemAllocation.objects.count(), 4)

    def test_competing_overallocation_rolls_back_the_loser(self):
        results = self._post_concurrently([
            self._payload(Decimal("3.00")),
            self._payload(Decimal("3.00"), reverse=True),
        ])

        self.assertEqual(sorted(status for status, _ in results), [201, 400], results)
        primary_item = self.purchase_request_items[0]
        total = self._allocated(primary_item)
        self.assertEqual(total, Decimal("3.00"))
        self.assertLessEqual(total, Decimal(primary_item.quantity))
        self.assertEqual(RFQ.objects.count(), 1)
        self.assertEqual(RFQItem.objects.count(), 1)
        self.assertEqual(RFQPurchaseRequest.objects.count(), 2)
        self.assertEqual(RFQItemAllocation.objects.count(), 2)
        self.assertEqual(
            self._allocated(self.purchase_request_items[1]),
            Decimal("1.00"),
        )

    def test_opposite_source_order_requests_complete_without_deadlock(self):
        results = self._post_concurrently([
            self._payload(Decimal("1.00"), reverse=False),
            self._payload(Decimal("1.00"), reverse=True),
        ])

        self.assertEqual([status for status, _ in results], [201, 201], results)
        self.assertEqual(RFQ.objects.count(), 2)
        for pr_item in self.purchase_request_items:
            total = self._allocated(pr_item)
            self.assertEqual(total, Decimal("2.00"))
            self.assertLessEqual(total, Decimal(pr_item.quantity))
