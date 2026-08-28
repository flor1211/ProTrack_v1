from django.utils import timezone
from django.db.models import Prefetch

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
    APP
) 

from users.models import User
from notifications.services import notify_user
from compliance.models import ItemCategorization, StandardizedItem

from .serializers import (
    FiscalYearSerializer,
    FiscalYearDetailsSerializer,
    CreateFiscalYearSerializer,
    DepartmentBudgetSerializer,
    CreateDepartmentBudgetSerializer,
    UpdateDepartmentBudgetSerializer,

    PPMPSerializer,
    PPMPItemSerializer,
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

    serializer = FiscalYearDetailsSerializer(
        fiscal_year
    )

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
        allocated_budget=serializer.validated_data["allocated_budget"],
        created_by=request.user
    )

    return Response(
        {
            "success": True,
            "message": "Department Budget created successfully.",
            "data": DepartmentBudgetSerializer(budget).data
        },
        status=201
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

    return Response(
        {
            "success": True,
            "count": budgets.count(),
            "data": serializer.data
        }
    )

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def my_department_budget(request):

    try:

        budget = DepartmentBudget.objects.get(
            tenant=request.user.tenant,
            department=request.user.department,
            fiscal_year__is_active=True
        )

    except DepartmentBudget.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "No budget allocation found for your department."
            },
            status=404
        )

    serializer = DepartmentBudgetSerializer(budget)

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
            },
            status=404
        )

    serializer = UpdateDepartmentBudgetSerializer(
        budget,
        data=request.data,
        partial=True
    )

    serializer.is_valid(raise_exception=True)

    serializer.save()

    return Response(
        {
            "success": True,
            "message": "Department Budget updated successfully.",
            "data": DepartmentBudgetSerializer(budget).data
        }
    )


# Action by DEPARTMENT HEAD

@api_view(['POST'])
@permission_classes([IsDepartmentHead])
def create_ppmp(request):

    budget = DepartmentBudget.objects.get(
        id=request.data["department_budget"],
        tenant=request.user.tenant,
        department=request.user.department
    )

    existing_ppmp = PPMP.objects.filter(
        tenant=request.user.tenant,
        department=request.user.department,
        department_budget=budget
    ).exists()

    if existing_ppmp:
        return Response(
            {
                "success": False,
                "message": f"A PPMP for Fiscal Year {budget.fiscal_year.year} already exists."
            },
            status=400
        )

    if budget.fiscal_year.is_closed:

        return Response(
            {
                "success": False,
                "message": "Fiscal Year is already closed."
            },
            status=400
        )

    if not budget.fiscal_year.is_active:

        return Response(
            {
                "success": False,
                "message": "Fiscal Year is not active."
            },
            status=400
        )

    ppmp = PPMP.objects.create(
        tenant=request.user.tenant,
        department=request.user.department,
        department_budget=budget,
        created_by=request.user,
        fiscal_year=budget.fiscal_year.year
    )

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PPMP',
        action = 'CREATED',
        record_id = ppmp.id,
        description = f'PPMP created for FY {ppmp.fiscal_year}'
    )

    serializer = PPMPSerializer(ppmp)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsDepartmentHead])
def list_ppmps(request):

    ppmps = PPMP.objects.filter(created_by = request.user).order_by('-created_at')

    serializer = PPMPSerializer(ppmps, many=True)

    return Response({
        'success': True,
        'count': ppmps.count(),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsDepartmentHead])
def ppmp_detail(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
            created_by = request.user
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'PPMP not found'},
            status = 404
        )

    serializer = PPMPSerializer(ppmp)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['POST'])
@permission_classes([IsDepartmentHead])
def add_ppmp_items(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
            created_by = request.user
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'PPMP not found'}, status = 404
        )
    
    serializer = PPMPItemSerializer(data = request.data)

    serializer.is_valid(raise_exception=True)

    item = serializer.save(ppmp=ppmp)

    total_budget = sum(
        (
            i.quantity * i.estimated_cost
        )
        for i in ppmp.items.all()
    )

    department_budget = ppmp.department_budget

    if total_budget > department_budget.remaining_budget:

        return Response(
            {
                "success": False,
                "message": (
                    "PPMP exceeds the allocated department budget."
                )
            },
            status=400
        )

    ppmp.total_budget = total_budget
    ppmp.save()

    return Response({
        'success': True,
        'item': PPMPItemSerializer(item).data,
        'total_budget': ppmp.total_budget
    })

@api_view(["PATCH"])
@permission_classes([IsDepartmentHead])
def update_ppmp_item(request, item_id):

    try:
        item = PPMPItem.objects.select_related("ppmp").get(
            id=item_id,
            ppmp__created_by=request.user
        )

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP item not found."
            },
            status=404
        )

    # Prevent editing submitted PPMPs
    if item.ppmp.status == "SUBMITTED":
        return Response(
            {
                "success": False,
                "message": "Submitted PPMPs can no longer be modified."
            },
            status=400
        )

    serializer = PPMPItemSerializer(
        item,
        data=request.data,
        partial=True
    )

    serializer.is_valid(raise_exception=True)
    serializer.save()

    # Recompute total budget
    ppmp = item.ppmp

    total_budget = sum(
        i.quantity * i.estimated_cost
        for i in ppmp.items.all()
    )

    department_budget = ppmp.department_budget

    if total_budget > department_budget.remaining_budget:
        return Response(
            {
                "success": False,
                "message": "PPMP exceeds the allocated department budget."
            },
            status=400
        )

    ppmp.total_budget = total_budget
    ppmp.save()

    return Response({
        "success": True,
        "message": "PPMP item updated successfully.",
        "item": PPMPItemSerializer(item).data,
        "total_budget": ppmp.total_budget
    })

@api_view(["DELETE"])
@permission_classes([IsDepartmentHead])
def delete_ppmp_item(request, item_id):

    try:
        item = PPMPItem.objects.select_related("ppmp").get(
            id=item_id,
            ppmp__created_by=request.user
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

    # Prevent deleting items from submitted PPMPs
    if ppmp.status == "SUBMITTED":
        return Response(
            {
                "success": False,
                "message": "Submitted PPMPs can no longer be modified."
            },
            status=400
        )

    item.delete()

    # Recalculate PPMP total budget
    total_budget = sum(
        i.quantity * i.estimated_cost
        for i in ppmp.items.all()
    )

    ppmp.total_budget = total_budget
    ppmp.save()

    return Response({
        "success": True,
        "message": "PPMP item deleted successfully.",
        "total_budget": ppmp.total_budget
    })

# from procurement.services import categorize_purchase_request_item
from compliance.analysis_service import analyze_item_categorization

@api_view(['PATCH'])
@permission_classes([IsDepartmentHead])
def submit_ppmp(request, ppmp_id):

    try:
        ppmp = PPMP.objects.get(
            id = ppmp_id,
            created_by = request.user
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'PPMP not found'}, status = 404
        )
    
    if ppmp.status != 'DRAFT':

        return Response(
            {'error': 'Only draft PPMP can be submitted'}, status = 400
        )
    
    if ppmp.items.count() == 0:

        return Response(
            {'error': 'PPMP must contain at least one item'}, status = 400
        )
    
    # Categorize Item - di na test (gagawa na lang ng button)
    # analyze_purchase_request_item(ppmp.items, request.user)

    unanalyzed_items = []

    for item in ppmp.items.all():

        if not ItemCategorization.objects.filter(
            ppmp_item = item
        ).exists():

            unanalyzed_items.append(item.item_name)

    if unanalyzed_items:

        return Response(
            {
                "success": False,
                "message": "All PPMP items must be analyzed by AI before submission.",
                "unanalyzed_items": unanalyzed_items
            }, status = 400
        )
            

    ppmp.status = 'SUBMITTED'
    ppmp.submitted_at = timezone.now()
    ppmp.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PPMP',
        action = 'SUBMITTED_PPMP',
        record_id = ppmp_id,
        description = f"PPMP {ppmp_id} submitted"
    )

    procurement_staff = User.objects.filter(
        tenant = ppmp.tenant,
        role = "PROCUREMENT_STAFF",
        is_active = True,
    )

    for user in procurement_staff:
        notify_user(
            user=user,
            title="New PPMP Submitted",
            message=(
                f"PPMP for {ppmp.department.name} FY {ppmp.fiscal_year} has been submitted for review."
            ),
            notification_type="PPMP_SUBMITTED",
            reference_id=ppmp.id,
        ) 

    return Response({
        'success': True,
        'status': ppmp.status
    })

# Action by PROCUREMENT STAFF

@api_view(['GET'])
@permission_classes([CanManagePPMP])
def procurement_list_ppmps(request):

    ppmps = PPMP.objects.exclude(status="DRAFT" ).order_by('-created_at')

    serializer = PPMPSerializer(ppmps, many=True)

    return Response({
        'success': True,
        'count': ppmps.count(),
        'data': serializer.data
    })


@api_view(['GET'])
@permission_classes([IsProcurementStaff])
def submitted_ppmp_detail(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'PPMP not found'},
            status = 404
        )

    serializer = PPMPSerializer(ppmp)

    return Response({
        'success': True,
        'data': serializer.data
    })



@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def review_ppmp(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
            status = 'SUBMITTED'
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'PPMP not found'}, status = 404
        )
    
    ppmp.status = 'UNDER_REVIEW'
    ppmp.reviewed_at = timezone.now()
    ppmp.reviewed_by = request.user
    ppmp.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PPMP',
        action = 'REVIEWED_PPMP',
        record_id = ppmp_id,
        description = f"PPMP {ppmp_id} reviewed"
    )

    procurement_heads = User.objects.filter(
        tenant=request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="PPMP Ready for Approval",
            message=(
                f"PPMP for {ppmp.department.name} FY {ppmp.fiscal_year} has been reviewed and is ready for approval."
            ),
            notification_type="PPMP_REVIEWED",
            reference_id=ppmp.id,
        )

    return Response({
        'success': True,
        'status': ppmp.status
    })


# if may suggested_standardized_item
@api_view(['POST'])
@permission_classes([IsProcurementStaff])
def approve_standardized_item(request, item_id):

    try:
        item = PPMPItem.objects.select_related("ppmp").get(id=item_id)

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP item not found"
            }, status = 404
        )

    categorization = (
        ItemCategorization.objects.filter(ppmp_item = item)
            .order_by("-analyzed_at").first()
    )

    if not categorization:
        return Response(
            {   
                "success": False,
                "message": "No AI categorization found for this item"
            }, status = 400
        )

    if categorization.standardization_status != "PENDING":
        return Response(
            {
                "success": False,
                "message": "This standardized item suggestion is no longer pending."
            },
            status=400
        )

    suggested_name = categorization.suggested_standardized_item

    if not suggested_name:
        return Response(
            {
                "success": False,
                "message": "This item has no suggested standardized item"
            }, status = 400
        )

    #if may existing
    standardized_item, created = (
        StandardizedItem.objects.get_or_create(
            name = suggested_name,
            defaults = {
                "item_category": categorization.suggested_item_category,
                "active": True,
            }
        )
    )

    item.standardized_item = standardized_item
    categorization.suggested_standardized_item = None
    categorization.standardization_status = "APPROVED"
    categorization.save(update_fields=["suggested_standardized_item", "standardization_status"])
    item.save(update_fields = ["standardized_item"])

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = "PPMP",
        action = "APPROVED_STANDARDIZED_ITEM",
        record_id = item.id,
        description = f'Approved standardized item {standardized_item.name} for PPMP item {item.item_name}'
    )

    return Response(
        {
            "success": True,
            "message": "Standardized item approved successfully",
            "data": {
                "ppmp_item_id": str(item.id),
                "item_name": item.item_name,
                "standardized_item": standardized_item.name,
                "created": created,
            }
        }
    )

@api_view(['POST'])
@permission_classes([IsProcurementStaff])
def reject_standardized_item(request, item_id):

    try:
        item = PPMPItem.objects.select_related("ppmp").get(id=item_id)

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP item not found"
            }, status = 404
        )

    categorization = (
        ItemCategorization.objects.filter(ppmp_item = item)
            .order_by("-analyzed_at").first()
    )

    if not categorization:
        return Response(
            {   
                "success": False,
                "message": "No AI categorization found for this item"
            }, status = 400
        )

    if categorization.standardization_status != "PENDING":
        return Response(
            {
                "success": False,
                "message": "This standardized item suggestion is no longer pending."
            },
            status=400
        )

    if not categorization.suggested_standardized_item:
        return Response(
            {
                "success": False,
                "message": "This item has no suggested standardized item"
            }, status = 400
        )

    rejected_suggestion = categorization.suggested_standardized_item
    categorization.suggested_standardized_item = None
    categorization.standardization_status = "REJECTED"
    categorization.save(update_fields=["suggested_standardized_item", "standardization_status"])

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = "PPMP",
        action = "REJECTED_STANDARDIZED_ITEM",
        record_id = item.id,
        description = f'Rejected standardized item suggestion {rejected_suggestion} for PPMP item {item.item_name}'
    )

    return Response(
        {
            "success": True,
            "message": "Standardized item suggestion rejected",
            "data": {
                "ppmp_item_id": str(item.id),
                "item_name": item.item_name,
                "rejected_standardized_item": rejected_suggestion,
                "standardized_item": (
                    item.standardized_item.name
                    if item.standardized_item else None
                )
            }
        }
    )

# if rejeccted, mag mamanual standardization 
@api_view(['POST'])
@permission_classes([IsProcurementStaff])
def assign_standardized_item(request, item_id):

    try:
        item = PPMPItem.objects.get(id = item_id)
    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP Item not found"
            }, status = 404
        )

    standardized_item_id = request.data.get("standardized_item_id")

    if not standardized_item_id:
        return Response(
            {
                "success": False,
                "message": "Standardized Item ID not found"
            }, status = 400
        )

    try:

        standardized_item = StandardizedItem.objects.get(
            id = standardized_item_id,
            active = True
        )

    except StandardizedItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Active standardized item not found"
            }, status = 404
        )

    categorization = (
        ItemCategorization.objects
            .filter(ppmp_item=item)
            .order_by("-analyzed_at")
            .first()
    )

    if categorization:
        if categorization.standardization_status not in [
            "PENDING",
            "REJECTED",
        ]:
            return Response(
                {
                    "success": False,
                    "message": (
                        "This item already has an approved "
                        "standardized item."
                    )
                },
                status=400
            )

    item.standardized_item = standardized_item
    item.save(update_fields=["standardized_item"])

    if categorization:
        categorization.suggested_standardized_item = None
        categorization.standardization_status = "APPROVED"
        categorization.save(update_fields=["suggested_standardized_item", "standardization_status"])

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = "PPMP",
        action = "ASSIGNED_STANDARDIZED_ITEM",
        record_id = item.id,
        description = f'Manually assigned standardization item {standardized_item.name} to PPMP item {item.item_name}'
    )

    return Response(
        {
            "success": True,
            "message": "Standardized item assigned successfully",
            "data": {
                "ppmp_item_id": str(item.id),
                "item_name": item.item_name,
                "standardized_item": standardized_item.name,
                "standardization_status": "APPROVED"
            }
        }
    )
    
@api_view(['GET'])
@permission_classes([IsProcurementStaff])
def standardized_item_list(request):

    standardized_items = (
        StandardizedItem.objects.filter(active = True)
            .select_related("item_category")
            .order_by("name")
    )

    data = [
        {
            "id": str(item.id),
            "name": item.name,
            "category": item.item_category.name
        }

        for item in standardized_items
    ]

    return Response({
        "success": True,
        "data": data,
    })



# Action by PROCUREMENT HEAD


@api_view(['GET'])
@permission_classes([IsProcurementHead])
def list_reviewed_ppmps(request):

    ppmps = PPMP.objects.filter(status ="UNDER_REVIEW").order_by('-created_at')

    serializer = PPMPSerializer(ppmps, many=True)

    return Response({
        'success': True,
        'count': ppmps.count(),
        'data': serializer.data
    })

@api_view(['GET'])
@permission_classes([IsProcurementHead])
def reviewed_ppmp_detail(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'PPMP not found'},
            status = 404
        )

    serializer = PPMPSerializer(ppmp)

    return Response({
        'success': True,
        'data': serializer.data
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def approve_ppmp(request, ppmp_id):

    try:
        ppmp = PPMP.objects.get(
            id = ppmp_id,
            status = 'UNDER_REVIEW'
        )

    except PPMP.DoesNotExist:
        return Response(
            {'error': 'PPMP not found'}, status = 404
        )
    
    ppmp.status = 'APPROVED'
    ppmp.approved_at = timezone.now()
    ppmp.approved_by = request.user
    ppmp.save()
    
    budget = ppmp.department_budget
    budget.committed_budget += ppmp.total_budget
    budget.save(
        update_fields=[
            "committed_budget"
        ]
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='PPMP',
        action='APPROVED_PPMP',
        record_id=ppmp.id,
        description=f"PPMP {ppmp.id} approved"
    )

    department_heads = User.objects.filter(
        tenant = ppmp.tenant,
        role = "DEPARTMENT_HEAD",
        department = ppmp.department,
        is_active = True,
    )

    for user in department_heads:
        notify_user(
            user=user,
            title="PPMP Approved",
            message=(
                f"Your department's PPMP for {ppmp.fiscal_year} has been approved."
            ),
            notification_type="PPMP_APPROVED",
            reference_id=ppmp.id,
        )

    return Response({
        'success': True,
        'status': ppmp.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def reject_ppmp(request, ppmp_id):

    remarks = request.data.get(
        'remarks', ''
    )

    try: 
        ppmp = PPMP.objects.get(
            id = ppmp_id,
            status = 'UNDER_REVIEW'
        )

    except PPMP.DoesNotExist:
        return Response(
            {'error': 'PPMP not found'}, status = 404
        )
    
    ppmp.status = 'REJECTED'
    ppmp.rejected_at = timezone.now()
    ppmp.rejected_by = request.user
    ppmp.remarks = remarks

    ppmp.save()

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='PPMP',
        action='REJECTED_PPMP',
        record_id=ppmp.id,
        description=remarks
    )

    department_heads = User.objects.filter(
        tenant = ppmp.tenant,
        role = "DEPARTMENT_HEAD",
        department = ppmp.department,
        is_active = True,
    )

    for user in department_heads:
        notify_user(
            user=user,
            title="PPMP Rejected",
            message=(
                f"Your department's PPMP for {ppmp.fiscal_year} has been rejected. Please review the remarks."
            ),
            notification_type="PPMP_REJECTED",
            reference_id=ppmp.id,
        )

    return Response({
        'success': True,
        'status': ppmp.status
    })

# Action  by DEPARTMENT HEAD
@api_view(['PATCH'])
@permission_classes([IsDepartmentHead])
def resubmit_ppmp(request, ppmp_id):

    try:

        ppmp = PPMP.objects.get(
            id = ppmp_id,
            created_by = request.user,
            status = 'REJECTED'
        )

    except PPMP.DoesNotExist:

        return Response(
            {'error': 'Rejected PPMP not found'}, status = 404
        )
    
    ppmp.status = 'SUBMITTED'
    ppmp.rejected_at = None
    ppmp.rejected_by = None
    ppmp.remarks = None
    ppmp.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PPMP',
        action = 'RESUBMITTED_PPMP',
        record_id = ppmp_id,
        description = f'PPMP {ppmp.id} resubmitted'
    )

    procurement_staff = User.objects.filter(
        tenant = ppmp.tenant,
        role = "PROCUREMENT_STAFF",
        is_active = True,
    )

    for user in procurement_staff:
        notify_user(
            user=user,
            title="PPMP Resubmitted",
            message=(
                f"PPMP for {ppmp.department.name} FY {ppmp.fiscal_year} has been resubmitted for review."
            ),
            notification_type="PPMP_RESUBMITTED",
            reference_id=ppmp.id,
        )

    return Response({
        'success': True,
        'status': ppmp.status
    })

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
        .prefetch_related(
            "ppmps"
        )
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

    app = (
        APP.objects
        .filter(
            tenant=request.user.tenant,
            status="APPROVED"
        )
        .prefetch_related(
            "ppmps",
            "ppmps__items",
        )
        .select_related(
            "generated_by",
            "approved_by",
        )
        .order_by("-fiscal_year")
        .first()
    )

    if not app:
        return Response(
            {
                "success": False,
                "message": "No approved APP found."
            },
            status=404
        )

    serializer = ApprovedAPPSerializer(
        app,
        context={
            "request": request
        }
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

@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def attach_ppmps_to_app(request, app_id):

    try:

        app = APP.objects.get(
            id = app_id,
            tenant = request.user.tenant
        )

    except APP.DoesNotExist:

        return Response(
            {
                'success': False,
                'message': 'APP not found'
            }, status = 404
        )
    
    fiscal_year = app.fiscal_year

    approved_ppmp = PPMP.objects.filter(
        tenant = request.user.tenant,
        fiscal_year = fiscal_year,
        status = 'APPROVED'
    )

    app.ppmps.set(approved_ppmp)

    total_budget = sum(
        ppmp.total_budget
        for ppmp in approved_ppmp
    )

    app.total_budget = total_budget
    app.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'APP',
        action = 'ATTACHED_PPMPS',
        record_id = app.id,
        description = f"Attached {approved_ppmp.count()} PPMP(s) to APP"
    )

    return Response({
        'success': True,
        'attached_ppmps': approved_ppmp.count(),
        'total_budget': app.total_budget
    })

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




