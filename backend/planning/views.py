from decimal import Decimal
from uuid import UUID

from django.db import transaction
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils import timezone

from django.db.models import Sum, Count, Prefetch
from django.db.models.functions import Coalesce

from auditlogs.utils import create_audit_log

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.permissions import IsAuthenticated

from rest_framework.response import Response

from .models import (
    FiscalYear,
    DepartmentBudget,
    PPMP,
    PPMPItem,
    PPMPItemQuarter,
    APP
) 

from procurement.models import (
    Product
)

from compliance.models import BudgetObject, StandardizedItem

from compliance.analysis_service import analyze_ppmp_item

from .serializers import (
    FiscalYearSerializer,
    FiscalYearDetailsSerializer,
    CreateFiscalYearSerializer,
    DepartmentBudgetSerializer,
    CreateDepartmentBudgetSerializer,
    UpdateDepartmentBudgetSerializer,

    PPMPListSerializer,
    PPMPSerializer,
    PPMPItemSerializer,

    PPMPItemAIReviewSerializer,

    APPListSerializer,
    APPSerializer,
    ApprovedAPPSerializer
)

from .permissions import (
    IsTenantAdmin,
    IsDepartmentHead,
    IsProcurementStaff,
    IsProcurementHead,
    CanManagePPMP,
    CanManageAPP
)

from .utils import (
    generate_ppmp_number,
    get_total_ppmp_planned_budget,

    get_reserved_ppmp_item_quantity,
    synchronize_apps_for_ppmp,
    synchronize_app_budget,
    get_effective_budget_object,
)

@api_view(["POST"])
@permission_classes([IsTenantAdmin])
def create_fiscal_year(request):

    serializer = CreateFiscalYearSerializer(
        data=request.data
    )

    serializer.is_valid(raise_exception=True)

    if serializer.validated_data["is_active"]:

        FiscalYear.objects.filter(
            tenant=request.user.tenant,
            is_active=True
        ).update(
            is_active=False
        )

    fiscal_year = serializer.save(
        tenant=request.user.tenant,
        created_by=request.user
    )

    return Response(
        {
            "success": True,
            "message": "Fiscal Year created successfully.",
            "data": FiscalYearSerializer(fiscal_year).data
        },
        status=201
    )

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_fiscal_years(request):

    fiscal_years = FiscalYear.objects.filter(
        tenant=request.user.tenant
    ).order_by("-year")

    serializer = FiscalYearSerializer(
        fiscal_years,
        many=True
    )

    return Response(
        {
            "success": True,
            "count": fiscal_years.count(),
            "data": serializer.data
        }
    )

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def fiscal_year_details(request, fiscal_year_id):

    try:
        fiscal_year = (
            FiscalYear.objects
            .filter(
                id=fiscal_year_id,
                tenant=request.user.tenant,
            )
            .annotate(
                total_departments=Count(
                    "department_budgets",
                    distinct=True
                ),
                total_allocated_budget=Coalesce(
                    Sum("department_budgets__allocated_budget"),
                    Decimal("0.00"),
                ),
                total_committed_budget=Coalesce(
                    Sum("department_budgets__committed_budget"),
                    Decimal("0.00"),
                ),
                total_utilized_budget=Coalesce(
                    Sum("department_budgets__utilized_budget"),
                    Decimal("0.00"),
                ),
                total_po_committed_budget=Coalesce(
                    Sum("department_budgets__po_committed_budget"),
                    Decimal("0.00"),
                ),
            )
            .prefetch_related(
                Prefetch(
                    "department_budgets",
                    queryset=(
                        DepartmentBudget.objects
                        .select_related("department")
                        .prefetch_related("ppmps")
                        .order_by("department__name")
                    ),
                    to_attr="optimized_department_budgets",
                )
            )
            .first()
        )

    except FiscalYear.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Fiscal Year not found."
            },
            status=404
        )

    if fiscal_year is None:
        return Response(
            {
                "success": False,
                "message": "Fiscal Year not found."
            },
            status=404
        )

    serializer = FiscalYearDetailsSerializer(fiscal_year)

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_fiscal_year(request, fiscal_year_id):

    try:
        fiscal_year = FiscalYear.objects.get(
            id=fiscal_year_id,
            tenant=request.user.tenant
        )

    except FiscalYear.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Fiscal Year not found."
            }, status=404
        )

    serializer = FiscalYearSerializer(fiscal_year)

    return Response(
        {
            "success": True,
            "data": serializer.data
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_active_fiscal_year(request):

    try:

        fiscal_year = FiscalYear.objects.get(
            tenant=request.user.tenant,
            is_active = True
        )

    except FiscalYear.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "No active Fiscal Year found."
            },
            status=404
        )

    serializer = FiscalYearSerializer(fiscal_year)

    return Response(
        {
            "success": True,
            "data": serializer.data
        }
    )

@api_view(["PATCH"])
@permission_classes([IsTenantAdmin])
def update_fiscal_year(request, fiscal_year_id):

    try:

        fiscal_year = FiscalYear.objects.get(
            id=fiscal_year_id,
            tenant=request.user.tenant
        )

    except FiscalYear.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Fiscal Year not found."
            },
            status=404
        )

    serializer = CreateFiscalYearSerializer(
        fiscal_year,
        data=request.data,
        partial=True
    )

    serializer.is_valid(raise_exception=True)

    if serializer.validated_data.get("is_active"):

        FiscalYear.objects.filter(
            tenant=request.user.tenant,
            is_active=True
        ).exclude(
            id=fiscal_year.id
        ).update(
            is_active=False
        )

    serializer.save()

    return Response(
        {
            "success": True,
            "message": "Fiscal Year updated successfully.",
            "data": FiscalYearSerializer(fiscal_year).data
        }
    )

@api_view(["PATCH"])
@permission_classes([IsTenantAdmin])
def activate_fiscal_year(request, fiscal_year_id):

    try:

        fiscal_year = FiscalYear.objects.get(
            id=fiscal_year_id,
            tenant=request.user.tenant
        )

    except FiscalYear.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Fiscal Year not found."
            },
            status=404
        )

    FiscalYear.objects.filter(
        tenant=request.user.tenant
    ).update(
        is_active=False
    )

    fiscal_year.is_active = True
    fiscal_year.save(update_fields=["is_active"])

    return Response(
        {
            "success": True,
            "message": f"FY {fiscal_year.year} is now the active fiscal year."
        }
    )


# =====================================================
# DEPARTMENT BUDGET MANAGEMENT
# =====================================================
@api_view(["POST"])
@permission_classes([IsTenantAdmin])
def create_department_budget(request):

    serializer = CreateDepartmentBudgetSerializer(
        data=request.data
    )

    serializer.is_valid(raise_exception=True)

    fiscal_year = serializer.validated_data["fiscal_year"]

    if fiscal_year.tenant != request.user.tenant:

        return Response(
            {
                "success": False,
                "message": "Invalid Fiscal Year."
            },
            status=400
        )

    department = serializer.validated_data["department"]

    budget = DepartmentBudget.objects.create(
        tenant=request.user.tenant,
        fiscal_year=fiscal_year,
        department=department,
        source_of_funds=serializer.validated_data["source_of_funds"],
        allocated_budget=serializer.validated_data["allocated_budget"],
        created_by=request.user
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='BUDGET',
        action='CREATE',
        record_id=budget.id,
        description=f'Budget allocated successfully for {department.name} - {serializer.validated_data["allocated_budget"]} ({serializer.validated_data["allocated_budget"]})  '
    )

    return Response(
        {
            "success": True,
            "message": "Department Budget created successfully.",
            "data": DepartmentBudgetSerializer(budget).data
        }
    )

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_department_budgets(request):

    budgets = DepartmentBudget.objects.filter(
        tenant=request.user.tenant
    ).select_related(
        "department",
        "fiscal_year"
    ).order_by(
        "-fiscal_year__year",
        "department__name"
    )

    serializer = DepartmentBudgetSerializer(
        budgets,
        many=True
    )

    data = serializer.data

    return Response({
        "success": True,
        "count": len(data),
        "data": data,
    })

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def my_department_budget(request):

    budgets = DepartmentBudget.objects.select_related(
        "department",
        "fiscal_year"
    ).filter(
        tenant=request.user.tenant,
        department=request.user.department,
        fiscal_year__is_active=True
    )

    serializer = DepartmentBudgetSerializer(
        budgets,
        many=True
    )

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_department_budget(request, budget_id):

    try:

        budget = DepartmentBudget.objects.select_related(
            "department",
            "fiscal_year"
        ).get(
            id=budget_id,
            tenant=request.user.tenant
        )

    except DepartmentBudget.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Department Budget not found."
            },
            status=404
        )

    return Response(
        {
            "success": True,
            "data": DepartmentBudgetSerializer(budget).data
        }
    )

@api_view(["PATCH"])
@permission_classes([IsTenantAdmin])
def update_department_budget(request, budget_id):

    try:
        budget = DepartmentBudget.objects.get(
            id=budget_id,
            tenant=request.user.tenant
        )

    except DepartmentBudget.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Department Budget not found."
            }, status=404
        )

    # Only DRAFT budgets can be modified
    # if budget.status != "DRAFT":
    #     return Response(
    #         {
    #             "success": False,
    #             "message": (
    #                 "Only draft department budgets can be modified. "
    #                 "Approved and closed budgets cannot be edited."
    #             )
    #         }, status=400
    #     )

    serializer = UpdateDepartmentBudgetSerializer(
        budget,
        data=request.data,
        partial=True
    )

    serializer.is_valid(raise_exception=True)

    new_allocated_budget = serializer.validated_data.get(
        "allocated_budget",
        budget.allocated_budget
    )

    # PPMP amounts already planned cannot be exceeded by reducing
    # the department allocation.
    total_ppmp_planned = budget.total_ppmp_planned_budget

    if new_allocated_budget < total_ppmp_planned:
        return Response(
            {
                "success": False,
                "message": (
                    f"Allocated budget cannot be reduced below the "
                    f"current PPMP planned amount of "
                    f"₱{total_ppmp_planned:,.2f}."
                )
            }, status=400
        )

    serializer.save()

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="BUDGET",
        action="UPDATE",
        record_id=budget.id,
        description=(
            f"Department Budget updated for "
            f"{budget.department.name} - "
            f"{budget.source_of_funds}. "
            f"Allocated budget: {budget.allocated_budget}"
        )
    )

    return Response(
        {
            "success": True,
            "message": "Department Budget updated successfully.",
            "data": DepartmentBudgetSerializer(budget).data
        }
    )

@api_view(["PATCH"])
@permission_classes([IsTenantAdmin])
def approve_department_budget(request, budget_id):

    try:
        budget = DepartmentBudget.objects.select_related(
            "department",
            "fiscal_year"
        ).get(
            id=budget_id,
            tenant=request.user.tenant
        )

    except DepartmentBudget.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Department Budget not found."
            }, status=404
        )

    if budget.status != "DRAFT":
        return Response(
            {
                "success": False,
                "message": "Only draft department budgets can be approved."
            }, status=400
        )

    budget.status = "APPROVED"
    budget.save(update_fields=["status", "updated_at"])

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="BUDGET",
        action="APPROVE",
        record_id=budget.id,
        description=(
            f"Department Budget approved for "
            f"{budget.department.name} - "
            f"{budget.source_of_funds} - "
            f"{budget.allocated_budget}"
        )
    )

    return Response(
        {
            "success": True,
            "message": "Department Budget approved successfully.",
            "data": DepartmentBudgetSerializer(budget).data
        }
    )

@api_view(["PATCH"])
@permission_classes([IsTenantAdmin])
def close_department_budget(request, budget_id):

    try:
        budget = DepartmentBudget.objects.select_related(
            "department",
            "fiscal_year"
        ).get(
            id=budget_id,
            tenant=request.user.tenant
        )

    except DepartmentBudget.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Department Budget not found."
            }, status=404
        )

    if budget.status != "APPROVED":
        return Response(
            {
                "success": False,
                "message": "Only approved department budgets can be closed."
            }, status=400
        )

    budget.status = "CLOSED"
    budget.save(update_fields=["status", "updated_at"])

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="BUDGET",
        action="CLOSE",
        record_id=budget.id,
        description=(
            f"Department Budget closed for "
            f"{budget.department.name} - "
            f"{budget.source_of_funds} - "
            f"{budget.allocated_budget}"
        )
    )

    return Response(
        {
            "success": True,
            "message": "Department Budget closed successfully.",
            "data": DepartmentBudgetSerializer(budget).data
        }
    )


# Action by DEPARTMENT HEAD

@api_view(['POST'])
@permission_classes([IsDepartmentHead])
def create_ppmp(request):

    try:
        budget = DepartmentBudget.objects.select_related(
            "fiscal_year",
            "department"
        ).get(
            id=request.data.get("department_budget"),
            tenant=request.user.tenant,
            department=request.user.department
        )

    except DepartmentBudget.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Department budget not found."
            }, status=404
        )

    fiscal_year = budget.fiscal_year

    if fiscal_year.is_closed:
        return Response(
            {
                "success": False,
                "message": "Fiscal Year is already closed."
            }, status=400
        )

    if not fiscal_year.is_active:
        return Response(
            {
                "success": False,
                "message": "Fiscal Year is not active."
            }, status=400
        )

    ppmp_type = request.data.get(
        "ppmp_type",
        "REGULAR"
    )

    if ppmp_type not in [
        "REGULAR",
        "SUPPLEMENTAL"
    ]:
        return Response(
            {
                "success": False,
                "message": "Invalid PPMP type."
            }, status=400
        )

    # The PPMP inherits the source of funds
    # from the selected DepartmentBudget.
    source_of_funds = budget.source_of_funds

    if not source_of_funds:
        return Response(
            {
                "success": False,
                "message": (
                    "The selected Department Budget "
                    "does not have a source of funds."
                )
            }, status=400
        )

    project_description = str(request.data.get("project_description", "")
    ).strip()

    if not project_description:
        return Response(
            {
                "success": False,
                "message": "Project description is required."
            }, status=400
        )

    ppmp = PPMP.objects.create(
        tenant=request.user.tenant,
        department=request.user.department,
        department_budget=budget,
        created_by=request.user,
        fiscal_year=fiscal_year.year,
        ppmp_type=ppmp_type,
        source_of_funds=source_of_funds,
        project_description = project_description
    )

    ppmp.ppmp_number = generate_ppmp_number(ppmp)

    ppmp.save( update_fields=["ppmp_number"])

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="PPMP",
        action="CREATED",
        record_id=ppmp.id,
        description=f"PPMP created for FY {ppmp.fiscal_year}"
    )

    serializer = PPMPSerializer(ppmp)

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(['GET'])
@permission_classes([IsDepartmentHead])
def list_ppmps(request):

    ppmps = (
        PPMP.objects
        .filter(
            tenant=request.user.tenant,
            created_by=request.user,
        )
        .select_related(
            "department",
            # "department_budget",
        )
        .only(
            "id",
            "department__id",
            "department__name",
            "created_by",
            "created_by__first_name",
            "created_by__last_name",
            "fiscal_year",
            "ppmp_number",
            "ppmp_type",
            "source_of_funds",
            "status",
            "total_budget",
            "created_at",
        )
        # .prefetch_related(
        #     "items",
        #     "items__quarter_allocations",
        # )
        .order_by(
            "-fiscal_year",
            "-created_at",
        )
    )
    
    serializer = PPMPListSerializer(ppmps, many=True)
    data = serializer.data

    return Response({
        "success": True,
        "count": len(data),
        "data": data,
    })

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def ppmp_detail(request, ppmp_id):

    try:
        ppmp = (
            PPMP.objects
            .select_related(
                "department",
                "department_budget",
                "created_by",
            )
            .prefetch_related(
                "items",
                "items__product",
                "items__product__procurement_category",
                "items__product__item_category",
                "items__product__standardized_item",
                "items__quarter_allocations",
            )
            .get(
                id=ppmp_id,
                tenant=request.user.tenant,
                created_by=request.user,
            )
        )

    except PPMP.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP not found."
            },
            status=404
        )

    serializer = PPMPSerializer(ppmp)

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(["POST"])
@permission_classes([IsDepartmentHead])
@transaction.atomic
def add_ppmp_items(request, ppmp_id):

    try:
        ppmp = PPMP.objects.select_for_update(of=("self",)).select_related(
            "department_budget"
        ).get(
            id=ppmp_id,
            tenant=request.user.tenant,
            created_by=request.user
        )

    except PPMP.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP not found."
            },
            status=404
        )

    if ppmp.department != request.user.department:
        return Response(
            {
                "success": False,
                "message": "You can only modify PPMPs for your department."
            },
            status=403
        )

    if ppmp.status != "DRAFT":
        return Response(
            {
                "success": False,
                "message": "Only draft PPMPs can be modified."
            },
            status=400
        )

    department_budget = ppmp.department_budget

    if not department_budget:
        return Response(
            {
                "success": False,
                "message": "This PPMP has no Department Budget allocation."
            },
            status=400
        )

    product_id = request.data.get("product")
    requested_product_name = request.data.get("requested_product_name")
    specification = request.data.get("specification")
    reason = request.data.get("reason")
    quantity = request.data.get("quantity")
    unit = request.data.get("unit")
    estimated_unit_cost = request.data.get("estimated_unit_cost")
    quarter_allocations = request.data.get("quarter_allocations", [])

    if not product_id and not requested_product_name:
        return Response(
            {
                "success": False,
                "message": "Please select an existing product or enter a new product name."
            },
            status=400
        )

    if requested_product_name:
        requested_product_name = str(
            requested_product_name
        ).strip()

        if not requested_product_name:
            return Response(
                {
                    "success": False,
                    "message": "New product name cannot be empty."
                }, status=400
            )

    if not specification or not str(specification).strip():
        return Response(
            {
                "success": False,
                "message": "Specification is required."
            }, status=400
        )

    if not reason or not str(reason).strip():
        return Response(
            {
                "success": False,
                "message": "Reason / Purpose is required."
            }, status=400
        )

    if not quantity:
        return Response(
            {
                "success": False,
                "message": "Quantity is required."
            },
            status=400
        )

    if not unit or not str(unit).strip():
        return Response(
            {
                "success": False,
                "message": "Unit is required."
            },
            status=400
        )

    if estimated_unit_cost is None:
        return Response(
            {
                "success": False,
                "message": "Estimated unit cost is required."
            },
            status=400
        )

    try:
        quantity = int(quantity)
    except (TypeError, ValueError):
        return Response(
            {
                "success": False,
                "message": "Quantity must be a valid whole number."
            },
            status=400
        )

    if quantity <= 0:
        return Response(
            {
                "success": False,
                "message": "Quantity must be greater than zero."
            },
            status=400
        )

    try:
        estimated_unit_cost = Decimal(str(estimated_unit_cost))
    except Exception:
        return Response(
            {
                "success": False,
                "message": "Estimated unit cost must be a valid amount."
            },
            status=400
        )

    if estimated_unit_cost <= 0:
        return Response(
            {
                "success": False,
                "message": "Estimated unit cost must be greater than zero."
            },
            status=400
        )

    product = None
    item_status = "FOR_REVIEW"

    if product_id:
        try:
            product = Product.objects.select_related(
                "procurement_category",
                "item_category",
                "standardized_item"
            ).get(
                id=product_id,
                tenant=request.user.tenant
            )

        except Product.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": "Product not found."
                },
                status=404
            )

        if product.status != "APPROVED":
            return Response(
                {
                    "success": False,
                    "message": (
                        "Only approved products from the Product List "
                        "can be used in a PPMP."
                    )
                },
                status=400
            )

        item_status = "READY"

    else:
        # New product entered by the Department Head.
        # It will be reviewed by Procurement.
        product = None
        item_status = "FOR_REVIEW"

    if not isinstance(quarter_allocations, list):
        return Response(
            {
                "success": False,
                "message": "Quarter allocations must be a list."
            },
            status=400
        )

    allowed_quarters = {"Q1", "Q2", "Q3", "Q4"}

    quarter_totals = {
        "Q1": 0,
        "Q2": 0,
        "Q3": 0,
        "Q4": 0,
    }

    for allocation in quarter_allocations:

        if not isinstance(allocation, dict):
            return Response(
                {
                    "success": False,
                    "message": "Invalid quarter allocation format."
                },
                status=400
            )

        quarter = allocation.get("quarter")
        quarter_quantity = allocation.get("quantity")

        if quarter not in allowed_quarters:
            return Response(
                {
                    "success": False,
                    "message": (
                        f"Invalid quarter '{quarter}'. "
                        "Allowed values are Q1, Q2, Q3, and Q4."
                    )
                },
                status=400
            )

        try:
            quarter_quantity = int(quarter_quantity)
        except (TypeError, ValueError):
            return Response(
                {
                    "success": False,
                    "message": (
                        f"Quantity for {quarter} must be a valid "
                        "whole number."
                    )
                },
                status=400
            )

        if quarter_quantity <= 0:
            return Response(
                {
                    "success": False,
                    "message": (
                        f"Quantity for {quarter} must be greater than zero."
                    )
                },
                status=400
            )

        if quarter_totals[quarter] > 0:
            return Response(
                {
                    "success": False,
                    "message": (
                        f"{quarter} has been entered more than once."
                    )
                },
                status=400
            )

        quarter_totals[quarter] = quarter_quantity

    total_quarter_quantity = sum(quarter_totals.values())

    if total_quarter_quantity != quantity:
        return Response(
            {
                "success": False,
                "message": (
                    "The total quantity of the quarter allocations "
                    "must equal the PPMP item quantity."
                ),
                "item_quantity": quantity,
                "quarter_quantity": total_quarter_quantity,
                "quarter_allocations": quarter_totals
            },
            status=400
        )


    new_item_total = (
        Decimal(quantity) * estimated_unit_cost
    )

    old_ppmp_total = ppmp.total_budget

    new_ppmp_total = (
        old_ppmp_total + new_item_total
    )

    other_ppmps_planned = get_total_ppmp_planned_budget(
        department_budget,
        exclude_ppmp=ppmp
    )

    available_for_this_ppmp = (
        department_budget.allocated_budget
        - other_ppmps_planned
    )

    if new_ppmp_total > available_for_this_ppmp:
        return Response(
            {
                "success": False,
                "message": (
                    "Adding this item would exceed the "
                    "available department budget."
                ),
                "available_budget": available_for_this_ppmp,
                "current_ppmp_total": old_ppmp_total,
                "new_item_total": new_item_total,
                "new_ppmp_total": new_ppmp_total,
                "other_ppmps_planned": other_ppmps_planned
            },
            status=400
        )

    item = PPMPItem.objects.create(
        ppmp=ppmp,
        product=product,
        requested_product_name=requested_product_name,
        specification=str(specification).strip(),
        reason=str(reason).strip(),
        quantity=quantity,
        unit=str(unit).strip(),
        estimated_unit_cost=estimated_unit_cost,
        status=item_status
    )

    for quarter, quarter_quantity in quarter_totals.items():
        if quarter_quantity > 0:
            PPMPItemQuarter.objects.create(
                ppmp_item=item,
                quarter=quarter,
                quantity=quarter_quantity
            )

    ppmp.total_budget = new_ppmp_total

    ppmp.save(
        update_fields=["total_budget"]
    )
    synchronize_apps_for_ppmp(ppmp)

    product_label = (
        product.name
        if product
        else requested_product_name
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="PPMP",
        action="ITEM_ADDED",
        record_id=ppmp.id,
        description=(
            f"Added product {product_label} "
            f"to PPMP {ppmp.ppmp_number} "
            f"with status {item_status}"
        )
    )

    return Response(
        {
            "success": True,
            "message": "PPMP item added successfully.",
            "item": PPMPItemSerializer(item).data,
            "total_budget": ppmp.total_budget
        },
        status=201
    )

@api_view(["PATCH"])
@permission_classes([IsDepartmentHead])
@transaction.atomic
def update_ppmp_item(request, item_id):

    try:
        item = (
            PPMPItem.objects
            .select_related(
                "ppmp",
                "ppmp__department_budget",
                "product"
            )
            .get(
                id=item_id,
                ppmp__tenant=request.user.tenant,
                ppmp__created_by=request.user
            )
        )

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP item not found."
            },
            status=404
        )

    ppmp = item.ppmp
    ppmp = PPMP.objects.select_for_update(of=("self",)).select_related(
        "department_budget"
    ).get(id=ppmp.id, tenant=request.user.tenant)
    item = PPMPItem.objects.select_related(
        "ppmp", "ppmp__department_budget", "product"
    ).get(id=item.id, ppmp=ppmp)
    department_budget = ppmp.department_budget

    if ppmp.status != "DRAFT":
        return Response(
            {
                "success": False,
                "message": "Only draft PPMPs can be modified."
            },
            status=400
        )

    if not department_budget:
        return Response(
            {
                "success": False,
                "message": "This PPMP has no Department Budget allocation."
            },
            status=400
        )

    # ---------------------------------------------------------
    # GET COMMON PPMP ITEM DATA
    # ---------------------------------------------------------

    requested_product_name = request.data.get(
        "requested_product_name",
        item.requested_product_name
    )

    specification = request.data.get(
        "specification",
        item.specification
    )

    reason = request.data.get(
        "reason",
        item.reason
    )

    quantity = request.data.get(
        "quantity",
        item.quantity
    )

    unit = request.data.get(
        "unit",
        item.unit
    )

    estimated_unit_cost = request.data.get(
        "estimated_unit_cost",
        item.estimated_unit_cost
    )

    quarter_allocations = request.data.get(
        "quarter_allocations",
        None
    )

    # ---------------------------------------------------------
    # PRODUCT HANDLING
    # ---------------------------------------------------------

    product_id = request.data.get(
        "product",
        str(item.product_id) if item.product_id else None
    )

    # ---------------------------------------------------------
    # REJECTED NEW PRODUCT RESUBMISSION
    # ---------------------------------------------------------

    is_rejected_new_product = (
        item.status == "REJECTED"
        and not item.product
    )

    if is_rejected_new_product:

        if not requested_product_name or not str(
            requested_product_name
        ).strip():
            return Response(
                {
                    "success": False,
                    "message": "Product name is required."
                },
                status=400
            )

        if not specification or not str(specification).strip():
            return Response(
                {
                    "success": False,
                    "message": "Specification is required."
                },
                status=400
            )

        if not reason or not str(reason).strip():
            return Response(
                {
                    "success": False,
                    "message": "Reason / purpose is required."
                },
                status=400
            )

    # ---------------------------------------------------------
    # NORMAL PRODUCT VALIDATION
    # ---------------------------------------------------------

    if not product_id and not is_rejected_new_product:
        return Response(
            {
                "success": False,
                "message": "Product is required."
            },
            status=400
        )

    product = None

    if product_id:

        try:
            product = (
                Product.objects
                .select_related(
                    "procurement_category",
                    "item_category",
                    "standardized_item"
                )
                .get(
                    id=product_id,
                    tenant=request.user.tenant
                )
            )

        except Product.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": "Product not found."
                },
                status=404
            )

        if product.status != "APPROVED":
            return Response(
                {
                    "success": False,
                    "message": (
                        "Only approved products from the Product List "
                        "can be used in a PPMP."
                    )
                },
                status=400
            )

    # ---------------------------------------------------------
    # COMMON FIELD VALIDATION
    # ---------------------------------------------------------

    if not specification or not str(specification).strip():
        return Response(
            {
                "success": False,
                "message": "Specification is required."
            },
            status=400
        )

    if not unit or not str(unit).strip():
        return Response(
            {
                "success": False,
                "message": "Unit is required."
            },
            status=400
        )

    try:
        quantity = int(quantity)

    except (TypeError, ValueError):
        return Response(
            {
                "success": False,
                "message": "Quantity must be a valid whole number."
            },
            status=400
        )

    if quantity <= 0:
        return Response(
            {
                "success": False,
                "message": "Quantity must be greater than zero."
            },
            status=400
        )

    reserved_quantity = get_reserved_ppmp_item_quantity(item)

    if quantity < reserved_quantity:
        return Response(
            {
                "success": False,
                "message": (
                    f"Quantity cannot be reduced below "
                    f"{reserved_quantity}. "
                    f"{reserved_quantity} unit(s) are already "
                    f"reserved by Purchase Requests."
                ),
                "reserved_quantity": reserved_quantity,
                "requested_quantity": quantity
            },
            status=400
        )

    try:
        estimated_unit_cost = Decimal(
            str(estimated_unit_cost)
        )

    except Exception:
        return Response(
            {
                "success": False,
                "message": (
                    "Estimated unit cost must be a valid amount."
                )
            },
            status=400
        )

    if estimated_unit_cost <= 0:
        return Response(
            {
                "success": False,
                "message": (
                    "Estimated unit cost must be greater than zero."
                )
            },
            status=400
        )

    # ---------------------------------------------------------
    # QUARTER ALLOCATION VALIDATION
    # ---------------------------------------------------------

    if quarter_allocations is None:

        # Keep existing quarter allocations
        quarter_totals = {
            "Q1": 0,
            "Q2": 0,
            "Q3": 0,
            "Q4": 0,
        }

        for allocation in item.quarter_allocations.all():
            quarter_totals[allocation.quarter] = allocation.quantity

    else:

        if not isinstance(quarter_allocations, list):
            return Response(
                {
                    "success": False,
                    "message": "Quarter allocations must be a list."
                },
                status=400
            )

        allowed_quarters = {
            "Q1",
            "Q2",
            "Q3",
            "Q4"
        }

        quarter_totals = {
            "Q1": 0,
            "Q2": 0,
            "Q3": 0,
            "Q4": 0,
        }

        for allocation in quarter_allocations:

            if not isinstance(allocation, dict):
                return Response(
                    {
                        "success": False,
                        "message": (
                            "Invalid quarter allocation format."
                        )
                    },
                    status=400
                )

            quarter = allocation.get("quarter")
            quarter_quantity = allocation.get("quantity")

            if quarter not in allowed_quarters:
                return Response(
                    {
                        "success": False,
                        "message": (
                            f"Invalid quarter '{quarter}'. "
                            "Allowed values are Q1, Q2, Q3, and Q4."
                        )
                    },
                    status=400
                )

            try:
                quarter_quantity = int(quarter_quantity)

            except (TypeError, ValueError):
                return Response(
                    {
                        "success": False,
                        "message": (
                            f"Quantity for {quarter} must be "
                            "a valid whole number."
                        )
                    },
                    status=400
                )

            if quarter_quantity <= 0:
                return Response(
                    {
                        "success": False,
                        "message": (
                            f"Quantity for {quarter} "
                            "must be greater than zero."
                        )
                    }, status=400
                )

            if quarter_totals[quarter] > 0:
                return Response(
                    {
                        "success": False,
                        "message": (
                            f"{quarter} has been entered more than once."
                        )
                    }, status=400
                )

            quarter_totals[quarter] = quarter_quantity

    total_quarter_quantity = sum(
        quarter_totals.values()
    )

    if total_quarter_quantity != quantity:
        return Response(
            {
                "success": False,
                "message": (
                    "The total quantity of the quarter allocations "
                    "must equal the PPMP item quantity."
                ),
                "item_quantity": quantity,
                "quarter_quantity": total_quarter_quantity,
                "quarter_allocations": quarter_totals
            },
            status=400
        )

    # ---------------------------------------------------------
    # BUDGET VALIDATION
    # ---------------------------------------------------------

    new_line_total = Decimal(quantity) * estimated_unit_cost

    other_items_total = sum(
        (
            Decimal(ppmp_item.quantity)
            * ppmp_item.estimated_unit_cost
        )
        for ppmp_item in ppmp.items.exclude(
            id=item.id
        )
    )

    new_ppmp_total = other_items_total + new_line_total

    other_ppmps_planned = get_total_ppmp_planned_budget(
        department_budget,
        exclude_ppmp=ppmp
    )

    available_for_this_ppmp = department_budget.allocated_budget - other_ppmps_planned

    if new_ppmp_total > available_for_this_ppmp:
        return Response(
            {
                "success": False,
                "message": (
                    "Updating this item would exceed "
                    "the available department budget allocation."
                ),
                "available_budget": available_for_this_ppmp,
                "new_ppmp_total": new_ppmp_total,
                "other_ppmps_planned": other_ppmps_planned
            }, status=400
        )

    # ---------------------------------------------------------
    # UPDATE PPMP ITEM
    # ---------------------------------------------------------

    item.product = product

    item.requested_product_name = (
        str(requested_product_name).strip()
        if requested_product_name
        else None
    )

    item.specification = str(specification).strip()

    item.reason = (
        str(reason).strip()
        if reason
        else ""
    )

    item.quantity = quantity

    item.unit = str(unit).strip()

    item.estimated_unit_cost = estimated_unit_cost

    # ---------------------------------------------------------
    # RESUBMISSION STATUS
    # ---------------------------------------------------------

    if is_rejected_new_product:
        item.status = "FOR_REVIEW"

    item.save()

    # ---------------------------------------------------------
    # UPDATE QUARTER ALLOCATIONS
    # ---------------------------------------------------------

    item.quarter_allocations.all().delete()
    for quarter, quarter_quantity in quarter_totals.items():

        if quarter_quantity > 0:
            PPMPItemQuarter.objects.create(
                ppmp_item=item,
                quarter=quarter,
                quantity=quarter_quantity
            )
            
    ppmp.total_budget = new_ppmp_total
    ppmp.save(update_fields=["total_budget"])
    synchronize_apps_for_ppmp(ppmp)

    if is_rejected_new_product:
        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PPMP",
            action="PPMP_ITEM_RESUBMITTED",
            record_id=item.id,
            description=(
                f'Resubmitted rejected new product '
                f'"{item.requested_product_name}" '
                f'for Procurement Staff review '
                f'in PPMP {ppmp.ppmp_number}.'
            )
        )

    else:

        product_name = (
            product.name
            if product
            else item.requested_product_name
        )

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PPMP",
            action="ITEM_UPDATED",
            record_id=ppmp.id,
            description=(
                f"Updated product {product_name} "
                f"in PPMP {ppmp.ppmp_number}"
            )
        )

    if is_rejected_new_product:
        return Response(
            {
                "success": True,
                "message": (
                    "PPMP item updated and resubmitted "
                    "for Procurement Staff review."
                ),
                "item": PPMPItemSerializer(item).data,
                "total_budget": ppmp.total_budget
            }
        )

    return Response(
        {
            "success": True,
            "message": "PPMP item updated successfully.",
            "item": PPMPItemSerializer(item).data,
            "total_budget": ppmp.total_budget
        }
    )

@api_view(["DELETE"])
@permission_classes([IsAuthenticated, CanManagePPMP])
@transaction.atomic
def delete_ppmp_item(request, item_id):
    try:
        item = PPMPItem.objects.select_related(
            "ppmp",
            "ppmp__department_budget",
            "product"
        ).get(
            id=item_id,
            ppmp__tenant=request.user.tenant
        )
    except PPMPItem.DoesNotExist:
        return Response(
            {"error": "PPMP item not found."},
            status=404
        )

    ppmp = PPMP.objects.select_for_update(of=("self",)).select_related(
        "department_budget"
    ).get(id=item.ppmp_id, tenant=request.user.tenant)
    item = PPMPItem.objects.select_related(
        "ppmp", "ppmp__department_budget", "product"
    ).get(id=item.id, ppmp=ppmp)

    # Only draft PPMPs can be edited
    if ppmp.status != "DRAFT":
        return Response(
            {"error": "Only draft PPMPs can be edited."},
            status=400
        )

    # Check if this item is already being used by a PR
    reserved_quantity = get_reserved_ppmp_item_quantity(item)

    if reserved_quantity > 0:
        return Response(
            {
                "error": (
                    "This PPMP item cannot be deleted because "
                    f"{reserved_quantity} unit(s) have already been requested "
                    "through a Purchase Request."
                )
            },
            status=400
        )

    product_name = item.product.name if item.product else "Unknown Product"

    # Delete quarter allocations and item
    item.delete()

    # Recalculate PPMP total
    ppmp.total_budget = sum(
        existing_item.estimated_total_cost
        for existing_item in ppmp.items.all()
    )

    ppmp.save(update_fields=["total_budget"])
    synchronize_apps_for_ppmp(ppmp)
    
    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="PPMP",
        action="ITEM_DELETED",
        record_id=ppmp.id,
        description=(
            f"Deleted product {product_name} "
            f"in PPMP {ppmp.ppmp_number}"
        )
    )

    return Response(
        {
            "message": "PPMP item deleted successfully.",
            "ppmp_total_budget": ppmp.total_budget,
        }
    )



# Action by PROCUREMENT STAFF

@api_view(['GET'])
@permission_classes([CanManagePPMP])
def procurement_list_ppmps(request):

    ppmps = (
        PPMP.objects
        .filter(
            tenant=request.user.tenant
        )
        .select_related(
            "department",
            # "department_budget",
            "created_by",
        ) 
        .only(
            "id",
            "department__id",
            "department__name",
            "created_by__id",
            "created_by__first_name",
            "created_by__last_name",
            "fiscal_year",
            "ppmp_number",
            "ppmp_type",
            "source_of_funds",
            "status",
            "total_budget",
            "created_at",
        )
        # .prefetch_related(
        #     "items",
        #     "items__quarter_allocations",
        # )
        .order_by(
            "-fiscal_year",
            "department__name",
            "ppmp_number",
        )
    )

    serializer = PPMPListSerializer(ppmps, many=True)

    return Response({
        'success': True,
        'count': ppmps.count(),
        'data': serializer.data
    })

@api_view(["GET"])
@permission_classes([CanManagePPMP])
def procurement_ppmp_detail(request, ppmp_id):
    try:
        ppmp = (
            PPMP.objects
            .filter(
                id=ppmp_id,
                tenant=request.user.tenant,
            )
            .select_related(
                "department",
                "department_budget",
                "created_by",
            )
            .prefetch_related(
                "items",
                "items__product",
                "items__product__procurement_category",
                "items__product__item_category",
                "items__product__standardized_item",
                "items__quarter_allocations",
            )
            .get()
        )

    except PPMP.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP not found.",
            }, status=404,
        )

    serializer = PPMPSerializer(ppmp)

    return Response(
        {
            "success": True,
            "data": serializer.data,
        }
    )

@api_view(["GET"])
@permission_classes([CanManagePPMP])
def procurement_items_for_review(request):

    items = (
        PPMPItem.objects
        .filter(
            ppmp__tenant=request.user.tenant,
            status="FOR_REVIEW"
        )
        .select_related(
            "ppmp",
            "ppmp__department",
            "product",
            "product__procurement_category",
            "product__item_category",
            "product__standardized_item",
        )
        .prefetch_related(
            "quarter_allocations",
            "created_products",
        )
        .order_by(
            "ppmp__department__name",
            "ppmp__ppmp_number",
            "-created_at"
        )
    )

    serializer = PPMPItemSerializer(
        items,
        many=True
    )

    return Response({
        "success": True,
        "count": items.count(),
        "data": serializer.data
    })

@api_view(["GET"])
@permission_classes([CanManagePPMP])
def procurement_ppmp_item_review_detail(request, item_id):

    try:
        item = (
            PPMPItem.objects
            .select_related(
                "ppmp",
                "ppmp__department",
                "ppmp__department_budget",
                "product",
                "product__procurement_category",
                "product__item_category",
                "product__standardized_item",
            )
            .prefetch_related("quarter_allocations", "created_products",)
            .get(
                id=item_id,
                ppmp__tenant=request.user.tenant,
                status__in=["FOR_REVIEW", "REJECTED"],
            )
        )

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP item for review not found."
            }, status=404
        )

    categorization = (
        item.categorizations
        .select_related(
            "suggested_procurement_category",
            "suggested_item_category",
            "suggested_budget_object",
        )
        .order_by("-analyzed_at")
        .first()
    )

    item_serializer = PPMPItemSerializer(item)

    return Response({
        "success": True,
        "data": {
            **item_serializer.data,
            "ai_review": (
                PPMPItemAIReviewSerializer(categorization).data
                if categorization
                else None
            ),
        }
    })

# STANDARDIZATION
@api_view(["GET"])
@permission_classes([IsProcurementStaff])
def standardized_item_list(request):

    standardized_items = (
        StandardizedItem.objects
        .filter(
            tenant=request.user.tenant,
            active=True
        )
        .select_related("item_category")
        .order_by("name")
    )

    data = [
        {
            "id": str(item.id),
            "name": item.name,
            "category": item.item_category.name,
        }
        for item in standardized_items
    ]

    return Response({
        "success": True,
        "count": len(data),
        "data": data,
    })

@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def assign_standardized_item(request, item_id):

    try:
        item = (
            PPMPItem.objects
            .select_related("ppmp")
            .get(
                id=item_id,
                ppmp__tenant=request.user.tenant,
                status="REJECTED",
            )
        )

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": (
                    "PPMP item not found or is not available "
                    "for manual standardization."
                ),
            },
            status=404,
        )

    # ---------------------------------------------------------
    # GET CURRENT AI CATEGORIZATION
    # ---------------------------------------------------------

    categorization = (
        item.categorizations
        .select_related(
            "suggested_procurement_category",
            "suggested_item_category",
        )
        .order_by("-analyzed_at")
        .first()
    )

    if not categorization:
        return Response(
            {
                "success": False,
                "message": "No AI categorization found for this item.",
            },
            status=400,
        )

    if categorization.standardization_status not in [
        "PENDING",
        "REJECTED",
    ]:
        return Response(
            {
                "success": False,
                "message": (
                    "This item no longer requires "
                    "standardization assignment."
                ),
            },
            status=400,
        )

    effective_budget_object, budget_object_source = get_effective_budget_object(
        categorization, request.user.tenant
    )
    if not effective_budget_object:
        return Response(
            {
                "success": False,
                "budget_object_review_required": True,
                "message": (
                    "Resolve the Budget Object before assigning a standardized item."
                ),
            },
            status=409,
        )

    # ---------------------------------------------------------
    # GET REQUEST DATA
    # ---------------------------------------------------------

    standardized_item_id = request.data.get(
        "standardized_item_id"
    )

    new_standardized_item_name = request.data.get(
        "new_standardized_item_name"
    )

    if not standardized_item_id and not new_standardized_item_name:
        return Response(
            {
                "success": False,
                "message": (
                    "Please select an existing standardized item "
                    "or provide a new standardized item name."
                ),
            },
            status=400,
        )

    # ---------------------------------------------------------
    # DETERMINE STANDARDIZED ITEM
    # ---------------------------------------------------------

    standardized_item = None
    standardized_item_created = False

    # ---------------------------------------------------------
    # OPTION 1: EXISTING STANDARDIZED ITEM
    # ---------------------------------------------------------

    if standardized_item_id:

        try:
            standardized_item = (
                StandardizedItem.objects
                .select_related("item_category")
                .get(
                    id=standardized_item_id,
                    tenant=request.user.tenant,
                    active=True,
                )
            )

        except StandardizedItem.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": (
                        "Active standardized item not found."
                    ),
                },
                status=404,
            )

    # ---------------------------------------------------------
    # OPTION 2: CREATE NEW STANDARDIZED ITEM
    # ---------------------------------------------------------

    else:

        new_name = str(
            new_standardized_item_name
        ).strip()

        if not new_name:
            return Response(
                {
                    "success": False,
                    "message": (
                        "New standardized item name is required."
                    ),
                },
                status=400,
            )

        if not categorization.suggested_item_category:
            return Response(
                {
                    "success": False,
                    "message": (
                        "The current AI categorization does not "
                        "have an item category."
                    ),
                },
                status=400,
            )

        # Check for existing standardized item
        existing_standardized_item = (
            StandardizedItem.objects
            .select_related("item_category")
            .filter(
                tenant=request.user.tenant,
                name__iexact=new_name,
            )
            .first()
        )

        if existing_standardized_item:

            if not existing_standardized_item.active:
                return Response(
                    {
                        "success": False,
                        "message": (
                            "A standardized item with this name "
                            "already exists but is inactive."
                        ),
                    },
                    status=400,
                )

            standardized_item = existing_standardized_item

        else:

            standardized_item = StandardizedItem.objects.create(
                tenant=request.user.tenant,
                name=new_name,
                item_category=(
                    categorization.suggested_item_category
                ),
                active=True,
            )

            standardized_item_created = True

    # ---------------------------------------------------------
    # PREVENT DUPLICATE PRODUCT
    # ---------------------------------------------------------

    existing_product = (
        Product.objects
        .filter(
            tenant=request.user.tenant,
            name__iexact=item.requested_product_name,
        )
        .exclude(status="REJECTED")
        .first()
    )

    if existing_product:
        return Response(
            {
                "success": False,
                "message": (
                    "A product with this name already exists "
                    "in the Product List or is pending approval."
                ),
                "product_id": str(existing_product.id),
                "product_status": existing_product.status,
            },
            status=400,
        )

    # ---------------------------------------------------------
    # APPROVE STANDARDIZATION + CREATE PRODUCT
    # ---------------------------------------------------------

    with transaction.atomic():

        categorization.standardization_status = "APPROVED"
        categorization.suggested_standardized_item = None

        categorization.save(
            update_fields=[
                "standardization_status",
                "suggested_standardized_item",
            ]
        )

        product = Product.objects.create(
            tenant=request.user.tenant,
            source_ppmp_item=item,
            name=item.requested_product_name,
            procurement_category=(
                categorization.suggested_procurement_category
            ),
            item_category=(
                categorization.suggested_item_category
            ),
            standardized_item=standardized_item,
            budget_object=effective_budget_object,
            budget_object_source=budget_object_source,
            unit=item.unit,
            status="PENDING",
            created_by=request.user,
        )

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PRODUCT",
            action=(
                "PRODUCT_CREATED_FROM_MANUAL_STANDARDIZATION"
            ),
            record_id=product.id,
            description=(
                f'Product "{product.name}" was created from '
                f'a manually assigned standardized item and '
                f'is pending Procurement Head approval.'
            ),
        )

    # ---------------------------------------------------------
    # RESPONSE
    # ---------------------------------------------------------

    return Response(
        {
            "success": True,
            "message": (
                "Standardization assigned successfully. "
                "The product is now pending Procurement Head approval."
            ),
            "data": {
                "item_id": str(item.id),
                "standardization_status": (
                    categorization.standardization_status
                ),
                "standardized_item": {
                    "id": str(standardized_item.id),
                    "name": standardized_item.name,
                    "item_category": (
                        standardized_item.item_category.name
                    ),
                    "created": standardized_item_created,
                },
                "product": {
                    "id": str(product.id),
                    "name": product.name,
                    "status": product.status,
                    "procurement_category": (
                        product.procurement_category.name
                    ),
                    "item_category": (
                        product.item_category.name
                    ),
                    "standardized_item": (
                        product.standardized_item.name
                    ),
                    "budget_object": {
                        "id": str(product.budget_object_id),
                        "code": product.budget_object.code,
                        "name": product.budget_object.name,
                        "source": product.budget_object_source,
                    },
                    "unit": product.unit,
                },
            },
        }
    )

@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def analyze_ppmp_item_ai(request, item_id):

    try:
        item = (
            PPMPItem.objects
            .select_related(
                "ppmp",
                "ppmp__department",
            )
            .get(
                id=item_id,
                ppmp__tenant=request.user.tenant,
                status="FOR_REVIEW",
            )
        )

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP item for review not found."
            }, status=404
        )

    if not item.requested_product_name:
        return Response(
            {
                "success": False,
                "message": "Requested product name is required for AI analysis."
            }, status=400
        )

    try:
        ai_result = analyze_ppmp_item(
            ppmp_item=item,
            user=request.user
        )

    except Exception as e:
        return Response(
            {
                "success": False,
                "message": "AI analysis failed.",
                "error": str(e)
            }, status=500
        )

    serializer = PPMPItemAIReviewSerializer(ai_result)

    return Response({
        "success": True,
        "message": "PPMP item analyzed successfully.",
        "data": serializer.data,
    })


@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def resolve_ppmp_item_budget_object(request, item_id):
    """Record Procurement Staff's explicit resolution without altering AI output."""
    try:
        item = PPMPItem.objects.get(
            id=item_id,
            ppmp__tenant=request.user.tenant,
            status__in=["FOR_REVIEW", "REJECTED"],
        )
    except PPMPItem.DoesNotExist:
        return Response(
            {"success": False, "message": "PPMP item is not available for classification review."},
            status=404,
        )

    categorization = item.categorizations.order_by("-analyzed_at").first()
    if not categorization:
        return Response(
            {"success": False, "message": "Analyze this PPMP item before resolving its Budget Object."},
            status=400,
        )
    if categorization.standardization_status == "APPROVED":
        return Response(
            {"success": False, "message": "An approved standardization cannot be manually reclassified."},
            status=400,
        )

    existing_choice, choice_source = get_effective_budget_object(
        categorization, request.user.tenant
    )
    if existing_choice and choice_source == "AI" and not categorization.resolved_budget_object_id:
        return Response(
            {"success": False, "message": "This AI Budget Object does not require manual resolution."},
            status=400,
        )

    budget_object_id = request.data.get("budget_object_id")
    try:
        budget_object = BudgetObject.objects.get(
            id=budget_object_id,
            tenant=request.user.tenant,
            active=True,
        )
    except (BudgetObject.DoesNotExist, ValueError, TypeError, DjangoValidationError):
        return Response(
            {"success": False, "message": "Select an active Budget Object belonging to your tenant."},
            status=400,
        )

    categorization.resolved_budget_object = budget_object
    categorization.budget_object_resolved_by = request.user
    categorization.budget_object_resolved_at = timezone.now()
    categorization.save(update_fields=[
        "resolved_budget_object",
        "budget_object_resolved_by",
        "budget_object_resolved_at",
    ])

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="COMPLIANCE",
        action="PPMP_BUDGET_OBJECT_MANUALLY_RESOLVED",
        record_id=categorization.id,
        description=(
            f'Budget Object for PPMP item "{item.requested_product_name}" '
            f'manually resolved to {budget_object.code} - {budget_object.name}. '
            f'AI recommendation retained: '
            f'{categorization.suggested_budget_object.code if categorization.suggested_budget_object_id else "none"}.'
        ),
    )

    return Response({
        "success": True,
        "message": "Budget Object manually resolved. The AI recommendation and confidence were preserved.",
        "data": {
            "categorization_id": str(categorization.id),
            "standardization_status": categorization.standardization_status,
            "budget_object": {
                "id": str(budget_object.id),
                "code": budget_object.code,
                "name": budget_object.name,
                "source": "MANUAL",
            },
            "ai_recommendation": {
                "id": str(categorization.suggested_budget_object_id) if categorization.suggested_budget_object_id else None,
                "code": categorization.suggested_budget_object.code if categorization.suggested_budget_object_id else None,
                "confidence": categorization.budget_object_confidence,
                "reasoning": categorization.budget_object_reasoning,
            },
        },
    })


@api_view(["GET"])
@permission_classes([IsProcurementStaff])
def available_ppmp_budget_objects(request):
    budget_objects = BudgetObject.objects.filter(
        tenant=request.user.tenant,
        active=True,
    ).order_by("code")
    return Response({
        "success": True,
        "count": budget_objects.count(),
        "data": [
            {
                "id": str(item.id),
                "code": item.code,
                "name": item.name,
                "description": item.description,
            }
            for item in budget_objects
        ],
    })

@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def approve_ppmp_item_ai(request, item_id):

    try:
        item = (
            PPMPItem.objects
            .select_related(
                "ppmp",
                "product",
            )
            .get(
                id=item_id,
                ppmp__tenant=request.user.tenant,
                status="FOR_REVIEW",
            )
        )

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP item for review not found."
            }, status=404
        )

    # Get the latest AI categorization
    categorization = (
        item.categorizations
        .select_related(
            "suggested_procurement_category",
            "suggested_item_category",
            "suggested_budget_object",
        )
        .order_by("-analyzed_at")
        .first()
    )

    if not categorization:
        return Response(
            {
                "success": False,
                "message": "No AI analysis found for this PPMP item."
            }, status=400
        )

    # AI analysis must still be pending
    if categorization.standardization_status == "REJECTED":
        return Response(
            {
                "success": False,
                "message": "This AI analysis has already been rejected."
            }, status=400
        )

    if categorization.standardization_status == "APPROVED":
        return Response(
            {
                "success": False,
                "message": "This AI analysis has already been approved."
            }, status=400
        )

    effective_budget_object, budget_object_source = get_effective_budget_object(
        categorization, request.user.tenant
    )
    if not effective_budget_object:
        return Response(
            {
                "success": False,
                "budget_object_review_required": True,
                "message": (
                    "Resolve the Budget Object using the manual resolution action "
                    "before accepting standardization."
                ),
            },
            status=409,
        )

    # CASE 1: EXISTING PRODUCT
    if item.product:

        if item.product.tenant_id != request.user.tenant_id:
            return Response(
                {"success": False, "message": "The linked Product belongs to another tenant."},
                status=400,
            )
        if item.product.budget_object_id and (
            item.product.budget_object_id != effective_budget_object.id
        ):
            return Response(
                {
                    "success": False,
                    "message": "The linked Product has a different Budget Object. Resolve the Product classification before approval.",
                },
                status=409,
            )

        if item.product.budget_object_id and (
            not item.product.budget_object.active
            or item.product.budget_object.tenant_id != request.user.tenant_id
        ):
            return Response(
                {"success": False, "message": "The linked Product has an inactive or cross-tenant Budget Object."},
                status=409,
            )
        if (
            not item.product.budget_object_id
            and item.product.source_ppmp_item_id == item.id
        ):
            item.product.budget_object = effective_budget_object
            item.product.budget_object_source = budget_object_source
            item.product.save(update_fields=["budget_object", "budget_object_source", "updated_at"])

        categorization.standardization_status = "APPROVED"
        categorization.save(update_fields=["standardization_status"])
        item.status = "READY"
        item.save(update_fields=["status"])

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PPMP",
            action="PPMP_ITEM_AI_APPROVED",
            record_id=item.id,
            description=(
                f'AI analysis approved for PPMP item '
                f'"{item.product.name}".'
            )
        )

        return Response(
            {
                "success": True,
                "message": "PPMP item AI analysis approved successfully.",
                "data": {
                    "item_id": str(item.id),
                    "status": item.status,
                    "standardization_status": categorization.standardization_status,
                    "categorization_id": str(categorization.id),
                    "product_id": str(item.product.id),
                    "product_status": item.product.status,
                }
            }
        )

    # CASE 2: NEW PRODUCT

    if not item.requested_product_name:
        return Response(
            {
                "success": False,
                "message": "Requested product name is required."
            }, status=400
        )

    if not categorization.suggested_procurement_category:
        return Response(
            {
                "success": False,
                "message": "AI analysis does not have a procurement category."
                
            }, status=400
        )

    if not categorization.suggested_item_category:
        return Response(
            {
                "success": False,
                "message": "AI analysis does not have an item category."
            }, status=400
        )

    if not categorization.suggested_standardized_item:
        return Response(
            {
                "success": False,
                "message": "AI analysis does not have a standardized item."
            }, status=400
        )

    standardized_item_name = (
        categorization.suggested_standardized_item.strip()
    )

    # Check whether Product already exists
    existing_product = (
        Product.objects
        .filter(
            tenant=request.user.tenant,
            name__iexact=item.requested_product_name
        )
        .exclude(status="REJECTED")
        .first()
    )

    if existing_product:
        return Response(
            {
                "success": False,
                "message": (
                    "A product with this name already exists "
                    "in the Product List or is pending approval."
                ),
                "product_id": str(existing_product.id),
                "product_status": existing_product.status,
            }, status=400
        )

    # CREATE / REUSE STANDARDIZED ITEM + CREATE PRODUCT
    with transaction.atomic():

        # Find existing Standardized Item
        standardized_item = (
            StandardizedItem.objects
            .filter(
                tenant=request.user.tenant,
                name__iexact=standardized_item_name,
            )
            .first()
        )

        # Existing Standardized Item
        if standardized_item:

            # Do not silently reuse an inactive master item
            if not standardized_item.active:
                return Response(
                    {
                        "success": False,
                        "message": (
                            "The AI suggested a standardized item "
                            "that exists but is currently inactive."
                        ),
                        "suggested_standardized_item": standardized_item_name,
                    }, status=400
                )

            # Make sure it belongs to the correct Item Category
            if (
                standardized_item.item_category_id
                != categorization.suggested_item_category_id
            ):
                return Response(
                    {
                        "success": False,
                        "message": (
                            "The AI suggested a standardized item "
                            "that belongs to a different item category."
                        ),
                        "suggested_standardized_item": standardized_item_name,
                        "existing_item_category": standardized_item.item_category.name,
                        "suggested_item_category": categorization.suggested_item_category.name,
                    }, status=400
                )

            standardized_item_created = False

        # New Standardized Item
        else:

            standardized_item = StandardizedItem.objects.create(
                tenant=request.user.tenant,
                name=standardized_item_name,
                item_category=(
                    categorization.suggested_item_category
                ),
                active=True,
            )

            standardized_item_created = True

        # Approve AI standardization
        categorization.standardization_status = "APPROVED"

        categorization.save(
            update_fields=[
                "standardization_status"
            ]
        )

        product = Product.objects.create(
            tenant=request.user.tenant,
            source_ppmp_item=item,
            name=item.requested_product_name,
            procurement_category=categorization.suggested_procurement_category,
            item_category=categorization.suggested_item_category,
            standardized_item=standardized_item,
            budget_object=effective_budget_object,
            budget_object_source=budget_object_source,
            unit=item.unit,
            status="PENDING",
            created_by=request.user,
        )

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PRODUCT",
            action="PRODUCT_CREATED_FROM_PPMP_ITEM",
            record_id=product.id,
            description=(
                f'Product "{product.name}" created from PPMP item '
                f'and is pending Procurement Head approval.'
            )
        )

    return Response(
        {
            "success": True,
            "message": (
                "AI analysis accepted and product created. "
                "The product is now pending Procurement Head approval."
            ),
            "data": {
                "item_id": str(item.id),
                "status": item.status,
                "standardization_status": categorization.standardization_status,
                "categorization_id": str(categorization.id),
                "standardized_item": {
                    "id": str(standardized_item.id),
                    "name": standardized_item.name,
                    "item_category": standardized_item.item_category.name,
                    "created": standardized_item_created,
                },
                "product": {
                    "id": str(product.id),
                    "name": product.name,
                    "status": product.status,
                    "procurement_category": product.procurement_category.name,
                    "item_category": product.item_category.name,
                    "standardized_item": product.standardized_item.name,
                    "budget_object": {
                        "id": str(product.budget_object_id),
                        "code": product.budget_object.code,
                        "name": product.budget_object.name,
                        "source": product.budget_object_source,
                    },
                    "unit": product.unit,
                }
            }
        }
    )

@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def reject_ppmp_item_ai(request, item_id):
    try:
        item = PPMPItem.objects.select_related(
            "ppmp"
        ).get(
            id=item_id,
            ppmp__tenant=request.user.tenant,
            status="FOR_REVIEW",
        )

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP Item not found or not available for review."
            }, status=404
        )

    categorization = (
        item.categorizations
        .order_by("-analyzed_at")
        .first()
    )

    if not categorization:
        return Response(
            {
                "success": False,
                "message": "No AI categorization found for this PPMP Item."
            }, status=400
        )

    if categorization.standardization_status != "PENDING":
        return Response(
            {
                "success": False,
                "message": "This AI analysis has already been processed.",
                "standardization_status": categorization.standardization_status,
            }, status=400
        )

    rejection_reason = request.data.get("rejection_reason", "").strip()

    if not rejection_reason:
        return Response(
            {
                "success": False,
                "message": "Rejection reason is required."
            }, status=400
        )

    with transaction.atomic():
        
        categorization.standardization_status = "REJECTED"
        categorization.rejection_reason = rejection_reason
        categorization.save(
            update_fields=[
                "standardization_status",
                "rejection_reason",
            ]
        )

        item.status = "REJECTED"
        item.save(update_fields=["status"])

    return Response(
        {
            "success": True,
            "message": "PPMP Item AI analysis rejected successfully.",
            "item_id": str(item.id),
            "status": item.status,
            "standardization_status": categorization.standardization_status,
            "rejection_reason": categorization.rejection_reason,
        }
    )


# Action by PROCUREMENT STAFF
@api_view(['POST'])
@permission_classes([IsProcurementStaff])
def create_app(request):

    fiscal_year = FiscalYear.objects.get(
        tenant=request.user.tenant,
        year=request.data["fiscal_year"],
        is_active=True
    )

    if fiscal_year.is_closed:
        return Response(
            {
                "success": False,
                "message": "Fiscal Year is already closed."
            },
            status=400
        )

    existing_app = APP.objects.filter(
        tenant=request.user.tenant,
        fiscal_year=fiscal_year.year
    ).exists()

    if existing_app:
        return Response(
            {
                "success": False,
                "message": "An APP for this fiscal year already exists."
            },
            status=400
        )

    app = APP.objects.create(
        tenant=request.user.tenant,
        fiscal_year=fiscal_year.year,
        generated_by=request.user
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='APP',
        action='GENERATED',
        record_id=app.id,
        description=f'APP generated for FY {app.fiscal_year}'
    )

    serializer = APPSerializer(app)

    return Response(
        {
            "success": True,
            "data": serializer.data
        }
    )

@api_view(["GET"])
@permission_classes([CanManageAPP])
def list_app(request):

    apps = (
        APP.objects
        .filter(
            tenant=request.user.tenant
        )
        .select_related(
            "generated_by",
            "approved_by",
            "rejected_by",
        )
        .annotate(
            total_ppmps=Count("ppmps", distinct=True)
        )
        # .prefetch_related(
        #     "ppmps"
        # )
        .order_by("-created_at")
    )

    serializer = APPListSerializer(
        apps,
        many=True
    )

    return Response({
        "success": True,
        "count": apps.count(),
        "data": serializer.data,
    })

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def get_current_approved_app(request):
    
    department = request.user.department

    app = (
        APP.objects
        .filter(
            tenant=request.user.tenant,
            status="APPROVED",
        )
        .select_related(
            "generated_by",
            "approved_by",
        )
        .prefetch_related(
            Prefetch(
                "ppmps",
                queryset=(
                    PPMP.objects
                    .filter(department=department)
                    .select_related("department")
                    .prefetch_related(
                        "items",
                        "items__product",
                    )
                ),
                to_attr="department_ppmps",
            )
        )
        .order_by("-fiscal_year")
        .first()
    )

    if app is None:
        return Response(
            {
                "success": False,
                "message": "No approved APP found."
            },
            status=404
        )

    serializer = ApprovedAPPSerializer(
        app,
        context={"request": request}
    )

    return Response({
        "success": True,
        "data": serializer.data,
    })

@api_view(["GET"])
@permission_classes([CanManageAPP])
def app_detail(request, app_id):

    try:

        app = (
            APP.objects
            .select_related(
                "generated_by",
                "approved_by",
                "rejected_by",
            )
            .prefetch_related(
                "ppmps"
            )
            .get(
                id=app_id,
                tenant=request.user.tenant,
            )
        )

    except APP.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "APP not found."
            },
            status=404
        )

    serializer = APPSerializer(app)

    return Response({
        "success": True,
        "data": serializer.data
    })

@api_view(["PATCH"])
@permission_classes([IsProcurementStaff])
@transaction.atomic
def attach_ppmps_to_app(request, app_id):

    try:
        app = APP.objects.select_for_update().get(
            id=app_id,
            tenant=request.user.tenant
        )

    except APP.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "APP not found."
            },
            status=404
        )

    requested_ids = request.data.get("ppmp_ids")
    eligible_ppmps = PPMP.objects.filter(
        tenant_id=app.tenant_id,
        fiscal_year=app.fiscal_year,
    ).order_by("department__name", "ppmp_number")

    if requested_ids is not None:
        if not isinstance(requested_ids, list) or not requested_ids:
            return Response(
                {"success": False, "message": "Provide one or more PPMP IDs."},
                status=400,
            )
        try:
            requested_ids = {UUID(str(ppmp_id)) for ppmp_id in requested_ids}
        except (TypeError, ValueError, AttributeError):
            return Response(
                {"success": False, "message": "PPMP IDs must be valid UUIDs."},
                status=400,
            )
        selected_ppmps = list(eligible_ppmps.filter(id__in=requested_ids))
        if len(selected_ppmps) != len(requested_ids):
            return Response(
                {
                    "success": False,
                    "message": "One or more PPMPs are unavailable for this APP tenant and fiscal year.",
                },
                status=400,
            )
    else:
        # Backwards-compatible bulk action: attach every eligible PPMP,
        # additively, while leaving all existing relationships intact.
        selected_ppmps = list(eligible_ppmps)

    already_attached = set(
        app.ppmps.filter(id__in=[ppmp.id for ppmp in selected_ppmps])
        .values_list("id", flat=True)
    )
    newly_attached = [
        ppmp for ppmp in selected_ppmps if ppmp.id not in already_attached
    ]

    if newly_attached:
        app.ppmps.add(*newly_attached)
        old_total = app.total_budget
        synchronize_app_budget(app)
        attached_numbers = ", ".join(
            ppmp.ppmp_number or str(ppmp.id) for ppmp in newly_attached
        )
        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="APP",
            action="ATTACHED_PPMPS",
            record_id=app.id,
            description=(
                f"Attached PPMP(s) {attached_numbers} to APP FY {app.fiscal_year}; "
                f"budget changed from {old_total} to {app.total_budget}."
            ),
        )

    return Response(
        {
            "success": True,
            "attached_ppmps": len(newly_attached),
            "already_attached": len(selected_ppmps) - len(newly_attached),
            "total_budget": app.total_budget
        },
        status=200
    )
@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def submit_app(request, app_id):

    try:

        app = APP.objects.get(
            id = app_id,
            tenant = request.user.tenant
        )

    except APP.DoesNotExist:

        return Response(
            {'error': 'APP not found'}, status = 404
        )
    
    if app.status != 'DRAFT':

        return Response(
            {'error': 'Only draft APP cna be submitted'}, status = 400
        )
    
    app.status = 'SUBMITTED'
    app.submitted_at = timezone.now()
    app.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'APP',
        action = 'SUBMITTED_APP',
        record_id = app.id,
        description = f'Submitted APP {app.fiscal_year}'
    )

    return Response({
        'success': True,
        'status': app.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def approve_app(request, app_id):

    try:
        
        app = APP.objects.get(
            id = app_id,
            status = 'SUBMITTED'
        )
    
    except APP.DoesNotExist:

        return Response(
            {'error': 'APP not found'}, status = 404
        )
    
    app.status = 'APPROVED'
    app.approved_at = timezone.now()
    app.approved_by = request.user
    app.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'APP',
        action = 'APPROVED_APP',
        record_id = app.id,
        description = f'Approved APP {app.fiscal_year}'
    )

    return Response({
        'success': True,
        'status': app.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def reject_app(request, app_id):

    remarks = request.data.get('remarks', '')

    try:
        
        app = APP.objects.get(
            id = app_id,
            status = 'SUBMITTED'
        )
    
    except APP.DoesNotExist:

        return Response(
            {'error': 'APP not found'}, status = 404
        )
    
    app.status = 'REJECTED'
    app.rejected_by = request.user
    app.rejected_at = timezone.now()
    app.remarks = remarks
    app.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'APP',
        action = 'REJECTED_APP',
        record_id = app.id,
        description = remarks
    )

    return Response({
        'success': True,
        'status': app.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def resubmit_app(request, app_id):

    try:

        app = APP.objects.get(
            id=app_id,
            generated_by=request.user,
            status='REJECTED'
        )

    except APP.DoesNotExist:

        return Response(
            {
                'error': 'Rejected APP not found'
            },
            status=404
        )

    app.status = 'SUBMITTED'

    app.rejected_at = None
    app.rejected_by = None
    app.remarks = None

    app.save()

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='APP',
        action='RESUBMITTED_APP',
        record_id=app.id,
        description = f'Resubmitted APP {app.fiscal_year}'
    )

    return Response({
        'success': True,
        'status': app.status
    })




