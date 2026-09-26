from django.db import transaction
from django.utils import timezone

from auditlogs.utils import create_audit_log

from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from users.models import User
from notifications.services import notify_user

from planning.models import APP, PPMP

from .models import (
    PurchaseRequest,

    ProductRequest,
    Product,
    ProductCategorization,
)

from compliance.models import (
    ItemCategory,
    ProcurementCategory,
    StandardizedItem
)

from .serializers import (
    PurchaseRequestSerializer,
    PurchaseRequestDetailsSerializer,
    PurchaseRequestListSerializer,

    CreateProductRequestSerializer,
    ProductRequestSerializer,
)

from .services import create_and_submit_pr, validate_pr_quantities

from .permissions import (
    IsDepartmentHead,
    IsProcurementStaff,
    IsProcurementHead,
    IsBACMember,
    CanManagePR
)

from compliance.analysis_service import (
    analyze_product_request,
)

@api_view(["POST"])
@permission_classes([IsDepartmentHead])
def create_product_request(request):

    serializer = CreateProductRequestSerializer(
        data=request.data
    )

    serializer.is_valid(raise_exception=True)

    product_name = serializer.validated_data["product_name"]

    # Check if an approved product with the same name
    # already exists for this tenant.
    existing_product = Product.objects.filter(
        tenant=request.user.tenant,
        name__iexact=product_name,
        status="APPROVED"
    ).first()

    if existing_product:
        return Response(
            {
                "success": False,
                "message": (
                    "This product already exists in "
                    "the Product List."
                ),
                "product_id": existing_product.id
            },
            status=400
        )

    # Check if there is already a pending request
    # for the same product.
    existing_request = ProductRequest.objects.filter(
        tenant=request.user.tenant,
        product_name__iexact=product_name,
        status__in=["PENDING", "PROCESSING"]
    ).first()

    if existing_request:
        return Response(
            {
                "success": False,
                "message": (
                    "A request for this product "
                    "is already being processed."
                ),
                "request_id": existing_request.id
            },
            status=400
        )

    product_request = serializer.save(
        tenant=request.user.tenant,
        requested_by=request.user
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="PRODUCT",
        action="REQUEST_CREATED",
        record_id=product_request.id,
        description=f"Product request created: {product_request.product_name}"
    )

    return Response(
        {
            "success": True,
            "message": "Product request submitted successfully.",
            "data": ProductRequestSerializer(
                product_request
            ).data
        }, status=201
    )

@api_view(["GET"])
@permission_classes([IsProcurementStaff])
def product_requests(request):

    requests = ProductRequest.objects.filter(
        tenant=request.user.tenant
    ).select_related(
        "requested_by",
        "processed_by"
    )

    serializer = ProductRequestSerializer(
        requests,
        many=True
    )

    return Response({
        "success": True,
        "data": serializer.data
    })



@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def list_purchase_requests(request):

    purchase_requests = (
        PurchaseRequest.objects
        .filter(
            tenant=request.user.tenant,
            department=request.user.department,
        )
        .select_related(
            "department",
            "created_by",
            "approved_by",
            "rejected_by",
            "app",
        )
        .order_by("-created_at")
    )

    serializer = PurchaseRequestListSerializer(
        purchase_requests,
        many=True
    )

    return Response({
        "success": True,
        "count": purchase_requests.count(),
        "data": serializer.data,
    })

@api_view(["POST"])
@permission_classes([IsDepartmentHead])
def create_submit_pr(request):
    try:

        pr = create_and_submit_pr(
            user=request.user,
            app_id=request.data["app_id"],
            purpose=request.data["purpose"],
            items=request.data["items"],
        )

        return Response({
            "success": True,
            "data": PurchaseRequestSerializer(pr).data
        })

    except Exception as e:

        return Response(
            {"error": str(e)},
            status=400
        )

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def get_purchase_request(request, pr_id):

    try:

        purchase_request = (
            PurchaseRequest.objects
            .select_related(
                "tenant",
                "department",
                "app",
                "created_by",
                "approved_by",
                "rejected_by",
            )
            .prefetch_related(
                "items",
            )
            .get(
                id=pr_id,
                tenant=request.user.tenant,
                department=request.user.department,
            )
        )

    except PurchaseRequest.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Purchase Request not found."
            },
            status=404
        )

    serializer = PurchaseRequestDetailsSerializer(
        purchase_request
    )

    return Response({
        "success": True,
        "data": serializer.data,
    })

@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def analyze_product_request_api(request, request_id):

    try:
        product_request = ProductRequest.objects.get(
            id=request_id,
            tenant=request.user.tenant
        )

    except ProductRequest.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Product request not found."
            },
            status=404
        )
    
    if product_request.status in ["COMPLETED", "REJECTED"]:
        return Response(
            {
                "success": False,
                "message": (
                    "This product request has already been processed."
                )
            },
            status=400
        )

    try:

        product_request.status = "PROCESSING"
        product_request.save(
            update_fields=["status", "updated_at"]
        )

        categorization = analyze_product_request(
            product_request=product_request,
            user=request.user
        )

        return Response(
            {
                "success": True,
                "message": "Product analyzed successfully.",
                "data": {
                    "id": str(categorization.id),
                    "product_request_id": str(
                        product_request.id
                    ),
                    "product_name": (
                        product_request.product_name
                    ),
                    "procurement_category": (
                        categorization
                        .suggested_procurement_category
                        .name
                    ),
                    "item_category": (
                        categorization
                        .suggested_item_category
                        .name
                    ),
                    "standardized_item": (
                        categorization.standardized_item.name
                        if categorization.standardized_item
                        else None
                    ),
                    "suggested_standardized_item": (
                        categorization
                        .suggested_standardized_item
                    ),
                    "confidence": (
                        categorization.confidence_score
                    ),
                    "standardization_status": (
                        categorization
                        .standardization_status
                    ),
                    "reasoning": (
                        categorization.ai_reasoning
                    ),
                    "analyzed_by": (
                        request.user.get_full_name()
                    ),
                    "analyzed_at": (
                        categorization.analyzed_at
                    )
                }
            }
        )

    except Exception as e:

        product_request.status = "PENDING"
        product_request.save(
            update_fields=["status", "updated_at"]
        )

        return Response(
            {
                "success": False,
                "message": str(e)
            },
            status=500
        )

@api_view(["GET"])
@permission_classes([IsProcurementStaff])
def product_request_categorization(request, request_id):

    try:
        product_request = ProductRequest.objects.get(
            id=request_id,
            tenant=request.user.tenant
        )

    except ProductRequest.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Product request not found."
            },
            status=404
        )

    categorization = (
        ProductCategorization.objects
        .filter(
            product_request=product_request
        )
        .select_related(
            "suggested_procurement_category",
            "suggested_item_category",
            "standardized_item",
            "analyzed_by"
        )
        .order_by("-analyzed_at")
        .first()
    )

    if not categorization:
        return Response(
            {
                "success": True,
                "data": {
                    "analyzed": False,
                    "product_request_id": str(
                        product_request.id
                    ),
                    "product_name": (
                        product_request.product_name
                    )
                }
            }
        )

    return Response(
        {
            "success": True,
            "data": {
                "analyzed": True,
                "id": str(categorization.id),
                "product_request_id": str(
                    product_request.id
                ),
                "product_name": (
                    product_request.product_name
                ),
                "procurement_category": (
                    categorization
                    .suggested_procurement_category
                    .name
                ),
                "item_category": (
                    categorization
                    .suggested_item_category
                    .name
                ),
                "standardized_item": (
                    categorization.standardized_item.name
                    if categorization.standardized_item
                    else None
                ),
                "suggested_standardized_item": (
                    categorization
                    .suggested_standardized_item
                ),
                "confidence": (
                    categorization.confidence_score
                ),
                "standardization_status": (
                    categorization
                    .standardization_status
                ),
                "reasoning": (
                    categorization.ai_reasoning
                ),
                "analyzed_by": (
                    categorization.analyzed_by.get_full_name()
                    if categorization.analyzed_by
                    else None
                ),
                "analyzed_at": (
                    categorization.analyzed_at
                )
            }
        }
    )

@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def approve_product_categorization(request, categorization_id):

    try:
        categorization = (
            ProductCategorization.objects
            .select_related(
                "product_request",
                "suggested_procurement_category",
                "suggested_item_category",
                "standardized_item"
            )
            .get(
                id=categorization_id,
                product_request__tenant=request.user.tenant
            )
        )

    except ProductCategorization.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Product categorization not found."
            },
            status=404
        )

    product_request = categorization.product_request

    if product_request.status in ["APPROVED", "REJECTED"]:
        return Response(
            {
                "success": False,
                "message": (
                    "This product request has already been "
                    "processed."
                )
            },
            status=400
        )

    if not categorization.suggested_procurement_category:
        return Response(
            {
                "success": False,
                "message": (
                    "No procurement category is available "
                    "for approval."
                )
            },
            status=400
        )

    if not categorization.suggested_item_category:
        return Response(
            {
                "success": False,
                "message": (
                    "No item category is available "
                    "for approval."
                )
            },
            status=400
        )

    categorization.standardization_status = "APPROVED"
    categorization.save(
        update_fields=["standardization_status"]
    )

    return Response(
        {
            "success": True,
            "message": (
                "Product categorization accepted successfully."
            ),
            "data": {
                "categorization_id": str(
                    categorization.id
                ),
                "product_request_id": str(
                    product_request.id
                ),
                "product_name": (
                    product_request.product_name
                ),
                "procurement_category": (
                    categorization
                    .suggested_procurement_category
                    .name
                ),
                "item_category": (
                    categorization
                    .suggested_item_category
                    .name
                ),
                "standardized_item": (
                    categorization.standardized_item.name
                    if categorization.standardized_item
                    else None
                ),
                "suggested_standardized_item": (
                    categorization
                    .suggested_standardized_item
                ),
                "standardization_status": (
                    categorization
                    .standardization_status
                )
            }
        }
    )

@api_view(["POST"])
@permission_classes([IsProcurementStaff])
def create_product_from_categorization(request, categorization_id):

    try:
        categorization = (
            ProductCategorization.objects
            .select_related(
                "product_request",
                "suggested_procurement_category",
                "suggested_item_category",
                "standardized_item"
            )
            .get(
                id=categorization_id,
                product_request__tenant=request.user.tenant
            )
        )

    except ProductCategorization.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Product categorization not found."
            },
            status=404
        )

    product_request = categorization.product_request

    # Make sure Staff has reviewed the categorization
    if categorization.standardization_status != "APPROVED":
        return Response(
            {
                "success": False,
                "message": (
                    "Product categorization must be accepted "
                    "before creating the product."
                )
            },
            status=400
        )

    # Prevent duplicate Product creation
    existing_product = Product.objects.filter(
        tenant=request.user.tenant,
        name__iexact=product_request.product_name
    ).first()

    if existing_product:
        return Response(
            {
                "success": False,
                "message": "A product with this name already exists.",
                "product_id": str(existing_product.id)
            },
            status=400
        )

    # Standardized item is required for the master Product
    if not categorization.standardized_item:

        return Response(
            {
                "success": False,
                "message": (
                    "No standardized item is assigned. "
                    "The product cannot be created yet."
                )
            },
            status=400
        )

    product = Product.objects.create(
        tenant=request.user.tenant,
        name=product_request.product_name,
        procurement_category=(
            categorization.suggested_procurement_category
        ),
        item_category=(
            categorization.suggested_item_category
        ),
        standardized_item=(
            categorization.standardized_item
        ),
        unit=(
            product_request.suggested_unit or ""
        ),
        status="PENDING",
        created_by=request.user
    )

    product_request.status = "COMPLETED"
    product_request.processed_by = request.user
    product_request.processed_at = timezone.now()

    product_request.save(
        update_fields=[
            "status",
            "processed_by",
            "processed_at",
            "updated_at"
        ]
    )

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module="PROCUREMENT",
        action="PRODUCT_CREATED",
        record_id=product.id,
        description=(
            f'Product "{product.name}" created '
            f'from product request.'
        )
    )

    return Response(
        {
            "success": True,
            "message": (
                "Product created successfully and "
                "is pending Procurement Head approval."
            ),
            "data": {
                "id": str(product.id),
                "name": product.name,
                "procurement_category": (
                    product.procurement_category.name
                ),
                "item_category": (
                    product.item_category.name
                ),
                "standardized_item": (
                    product.standardized_item.name
                ),
                "unit": product.unit,
                "status": product.status,
                "created_by": (
                    request.user.get_full_name()
                )
            }
        },
        status=201
    )

@api_view(["GET"])
@permission_classes([IsProcurementHead])
def pending_products(request):

    products = (
        Product.objects
        .filter(
            tenant=request.user.tenant,
            status="PENDING"
        )
        .select_related(
            "procurement_category",
            "item_category",
            "standardized_item",
            "created_by"
        )
        .order_by("-created_at")
    )

    data = []

    for product in products:
        data.append({
            "id": str(product.id),
            "name": product.name,
            "procurement_category": (
                product.procurement_category.name
            ),
            "item_category": (
                product.item_category.name
            ),
            "standardized_item": (
                product.standardized_item.name
            ),
            "unit": product.unit,
            "status": product.status,
            "created_by": (
                product.created_by.get_full_name()
                if product.created_by
                else None
            ),
            "created_at": product.created_at,
        })

    return Response({
        "success": True,
        "count": len(data),
        "data": data
    })

@api_view(["POST"])
@permission_classes([IsProcurementHead])
def approve_product(request, product_id):

    try:
        product = (
            Product.objects
            .select_related("source_ppmp_item")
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
            }, status=404
        )

    if product.status != "PENDING":
        return Response(
            {
                "success": False,
                "message": "Only pending products can be approved."
            }, status=400
        )

    with transaction.atomic():

        # Approve Product
        product.status = "APPROVED"
        product.approved_by = request.user
        product.approved_at = timezone.now()
        product.rejection_reason = None

        product.save(
            update_fields=[
                "status",
                "approved_by",
                "approved_at",
                "rejection_reason",
                "updated_at"
            ]
        )

        # ---------------------------------------------------------
        # If this Product came from a PPMP Item,
        # complete the PPMP Item workflow.
        # ---------------------------------------------------------

        ppmp_item = product.source_ppmp_item

        if ppmp_item:
            ppmp_item.product = product
            ppmp_item.status = "READY"

            ppmp_item.save(
                update_fields=[
                    "product",
                    "status"
                ]
            )

            create_audit_log(
                tenant=request.user.tenant,
                user=request.user,
                module="PPMP",
                action="PPMP_ITEM_READY",
                record_id=ppmp_item.id,
                description=(
                    f'PPMP item "{product.name}" is now ready '
                    f'after Product approval.'
                )
            )

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module = "PPMP",
            action="PRODUCT_APPROVED",
            record_id=product.id,
            description=f"Product '{product.name}' was approved.",
        )

    return Response({
        "success": True,
        "message": "Product approved successfully.",
        "data": {
            "id": str(product.id),
            "name": product.name,
            "status": product.status,
            "approved_by": request.user.get_full_name(),
            "approved_at": product.approved_at,
            "ppmp_item": (
                {
                    "id": str(ppmp_item.id),
                    "status": ppmp_item.status,
                }
                if ppmp_item
                else None
            )
        }
    })

@api_view(["POST"])
@permission_classes([IsProcurementHead])
def reject_product(request, product_id):

    try:
        product = Product.objects.get(
            id=product_id,
            tenant=request.user.tenant
        )

    except Product.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Product not found."
            }, status=404
        )

    if product.status != "PENDING":
        return Response(
            {
                "success": False,
                "message": "Only pending products can be rejected."
            }, status=400
        )

    rejection_reason = request.data.get(
        "rejection_reason", ""
    ).strip()

    if not rejection_reason:
        return Response(
            {
                "success": False,
                "message": "Rejection reason is required."
            }, status=400
        )

    with transaction.atomic():

        product.status = "REJECTED"
        product.rejection_reason = rejection_reason
        product.approved_by = None
        product.approved_at = None

        product.save(
            update_fields=[
                "status",
                "rejection_reason",
                "approved_by",
                "approved_at",
                "updated_at"
            ]
        )

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PROCUREMENT",
            action="PRODUCT_REJECTED",
            record_id=product.id,
            description=(
                f'Product "{product.name}" rejected. '
                f'Reason: {rejection_reason}'
            )
        )

    return Response({
        "success": True,
        "message": "Product rejected successfully.",
        "data": {
            "id": str(product.id),
            "name": product.name,
            "status": product.status,
            "rejection_reason": (
                product.rejection_reason
            )
        }
    })

@api_view(["PATCH"])
@permission_classes([IsProcurementHead])
def edit_product(request, product_id):

    try:
        product = (
            Product.objects
            .select_related(
                "procurement_category",
                "item_category",
                "standardized_item",
                "source_ppmp_item",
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

    # ONLY PENDING PRODUCTS CAN BE EDITED
    if product.status != "PENDING":
        return Response(
            {
                "success": False,
                "message": "Only pending products can be edited."
            },
            status=400
        )

    name = request.data.get(
        "name",
        product.name
    )

    procurement_category_id = request.data.get(
        "procurement_category",
        product.procurement_category_id
    )

    item_category_id = request.data.get(
        "item_category",
        product.item_category_id
    )

    standardized_item_id = request.data.get(
        "standardized_item",
        product.standardized_item_id
    )

    unit = request.data.get(
        "unit",
        product.unit
    )

    # BASIC VALIDATION
    name = str(name).strip()
    unit = str(unit).strip()

    if not name:
        return Response(
            {
                "success": False,
                "message": "Product name is required."
            },
            status=400
        )

    if not unit:
        return Response(
            {
                "success": False,
                "message": "Unit is required."
            },
            status=400
        )
    try:
        procurement_category = ProcurementCategory.objects.get(
            id=procurement_category_id,
            active=True,
        )

    except ProcurementCategory.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Invalid procurement category."
            },
            status=400
        )
    
    try:
        item_category = ItemCategory.objects.get(
            id=item_category_id,
            tenant=request.user.tenant,
            procurement_category=procurement_category,
            active=True,
        )

    except ItemCategory.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": (
                    "Invalid item category or the selected "
                    "item category does not belong to the "
                    "selected procurement category."
                )
            }, status=400
        )

    try:
        standardized_item = StandardizedItem.objects.get(
            id=standardized_item_id,
            tenant=request.user.tenant,
            item_category=item_category,
            active=True,
        )

    except StandardizedItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": (
                    "Invalid standardized item or the selected "
                    "standardized item does not belong to the "
                    "selected item category."
                )
            },
            status=400
        )

    duplicate_product = (
        Product.objects
        .filter(
            tenant=request.user.tenant,
            name__iexact=name,
        )
        .exclude(id=product.id)
        .exclude(status="REJECTED")
        .first()
    )

    if duplicate_product:
        return Response(
            {
                "success": False,
                "message": (
                    "A product with this name already exists "
                    "in the Product List or is pending approval."
                ),
                "product_id": str(duplicate_product.id),
                "product_status": duplicate_product.status,
            },
            status=400
        )

    old_values = {
        "name": product.name,
        "procurement_category": product.procurement_category.name,
        "item_category": product.item_category.name,
        "standardized_item": product.standardized_item.name,
        "unit": product.unit,
    }

    with transaction.atomic():

        product.name = name
        product.procurement_category = procurement_category
        product.item_category = item_category
        product.standardized_item = standardized_item
        product.unit = unit

        product.save(
            update_fields=[
                "name",
                "procurement_category",
                "item_category",
                "standardized_item",
                "unit",
                "updated_at",
            ]
        )

        create_audit_log(
            tenant=request.user.tenant,
            user=request.user,
            module="PROCUREMENT",
            action="PRODUCT_UPDATED_BY_HEAD",
            record_id=product.id,
            description=(
                f'Procurement Head edited Product '
                f'"{old_values["name"]}" to "{product.name}".'
            ),
        )

    return Response(
        {
            "success": True,
            "message": "Product updated successfully.",
            "data": {
                "id": str(product.id),
                "name": product.name,
                "procurement_category": product.procurement_category.name,
                "item_category": product.item_category.name,
                "standardized_item": product.standardized_item.name,
                "unit": product.unit,
                "status": product.status,
                "old_value": old_values,
            }
        }
    )


@api_view(["GET"])
@permission_classes([IsProcurementHead])
def product_edit_options(request):

    # Procurement Category is GLOBAL
    procurement_categories = (
        ProcurementCategory.objects
        .filter(
            active=True
        )
        .order_by("name")
    )

    # Item Category is TENANT-SCOPED
    item_categories = (
        ItemCategory.objects
        .filter(
            tenant=request.user.tenant,
            active=True,
            procurement_category__active=True
        )
        .select_related("procurement_category")
        .order_by(
            "procurement_category__name",
            "name"
        )
    )

    # Standardized Item is TENANT-SCOPED
    standardized_items = (
        StandardizedItem.objects
        .filter(
            tenant=request.user.tenant,
            active=True,
            item_category__active=True,
            item_category__procurement_category__active=True
        )
        .select_related(
            "item_category",
            "item_category__procurement_category"
        )
        .order_by("name")
    )

    return Response({
        "success": True,
        "data": {
            "procurement_categories": [
                {
                    "id": str(category.id),
                    "name": category.name,
                }
                for category in procurement_categories
            ],

            "item_categories": [
                {
                    "id": str(category.id),
                    "name": category.name,
                    "procurement_category_id": str(
                        category.procurement_category_id
                    ),
                }
                for category in item_categories
            ],

            "standardized_items": [
                {
                    "id": str(item.id),
                    "name": item.name,
                    "item_category_id": str(
                        item.item_category_id
                    ),
                }
                for item in standardized_items
            ],
        }
    })

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def product_list(request):

    products = (
        Product.objects
        .filter(
            tenant=request.user.tenant,
            status="APPROVED"
        )
        .select_related(
            "procurement_category",
            "item_category",
            "standardized_item"
        )
        .order_by("name")
    )

    data = []

    for product in products:
        data.append({
            "id": str(product.id),
            "name": product.name,
            "procurement_category": (
                product.procurement_category.name
            ),
            "item_category": (
                product.item_category.name
            ),
            "standardized_item": (
                product.standardized_item.name
            ),
            "unit": product.unit,
        })

    return Response({
        "success": True,
        "count": len(data),
        "data": data    })

# Procurement

@api_view(["GET"])
@permission_classes([CanManagePR])
def all_purchase_requests(request):

    purchase_requests = (
        PurchaseRequest.objects
        .filter(
            tenant=request.user.tenant,
        )
        .order_by("-created_at")
    )

    serializer = PurchaseRequestListSerializer(
        purchase_requests,
        many=True
    )

    return Response({
        "success": True,
        "count": purchase_requests.count(),
        "data": serializer.data,
    })

@api_view(["GET"])
@permission_classes([CanManagePR])
def get_purchase_request_details(request, pr_id):

    try:

        purchase_request = (
            PurchaseRequest.objects
            .select_related(
                "tenant",
                "department",
                "app",
                "created_by",
                "approved_by",
                "rejected_by",
            )
            .prefetch_related(
                "items",
            )
            .get(
                id=pr_id,
                tenant=request.user.tenant,
            )
        )

    except PurchaseRequest.DoesNotExist:

        return Response(
            {
                "success": False,
                "message": "Purchase Request not found."
            },
            status=404
        )

    serializer = PurchaseRequestDetailsSerializer(
        purchase_request
    )

    return Response({
        "success": True,
        "data": serializer.data,
    })



@api_view(['PATCH'])
@permission_classes([IsProcurementStaff])
def review_pr(request, pr_id):

    try:
        pr = PurchaseRequest.objects.get(
            id=pr_id,
            tenant=request.user.tenant,
            status='SUBMITTED'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {'error': 'PR not found'}, status = 404
        )
    
    pr.status = 'UNDER_REVIEW'
    pr.reviewed_at = timezone.now()
    pr.reviewed_by = request.user
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PR',
        action = 'REVIEWED_PR',
        record_id = pr.id,
        description = f'Reviewed {pr.pr_number}'
    )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="PR Ready for Approval",
            message=(
                f"Purchase Request {pr.pr_number} has been reviewed and is ready for approval."
            ),
            notification_type="PR_REVIEWED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'status': pr.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def approve_pr(request, pr_id):

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            tenant=request.user.tenant,
            status = 'UNDER_REVIEW'
        )

    except PurchaseRequest.DoesNotExist:
    
        return Response(
            {'error': 'PR not found'}, status = 404
        )
    
    pr.status = 'APPROVED'
    pr.approved_at = timezone.now()
    pr.approved_by = request.user
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PR',
        action = 'APPROVED_PR',
        record_id = pr.id,
        description = f'Approved {pr.pr_number}'
    )

    department_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "DEPARTMENT_HEAD",
        department = pr.department,
        is_active = True,
    )

    for user in department_heads:
        notify_user(
            user=user,
            title="Purchase Request Approved",
            message=(
                f"Purchase Request {pr.pr_number} has been approved"
            ),
            notification_type="PR_APPROVED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'status': pr.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def reject_pr(request, pr_id):

    remarks = request.data.get('remarks', '')

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            tenant=request.user.tenant,
            status = 'UNDER_REVIEW'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {'error': 'PR not found'}, status = 404
        )
    
    pr.status = 'REJECTED'
    pr.rejected_at = timezone.now()
    pr.rejected_by = request.user
    pr.remarks = remarks
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PR',
        action = 'REJECTED_PR',
        record_id = pr.id,
        description = remarks
    )

    department_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "DEPARTMENT_HEAD",
        department = pr.department,
        is_active = True,
    )

    for user in department_heads:
        notify_user(
            user=user,
            title="Purchase Request Rejected",
            message=(
                f"Purchase Request {pr.pr_number} has been rejected. Please review the remarks."
            ),
            notification_type="PR_REJECTED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'status': pr.status
    })

@api_view(['PATCH'])
@permission_classes([IsDepartmentHead])
def resubmit_pr(request, pr_id):

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            created_by = request.user,
            tenant=request.user.tenant,
            status = 'REJECTED'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'error': 'Rejected PR not found'
            },
            status=404
        )
    
    if pr.items.count() == 0:
        return Response(
            {'error': 'PR must contain at least one item'}, status = 400
        )
    
    try:
        validate_pr_quantities(pr)
    except ValueError as e:
        return Response(
            {
                "success": False,
                "error": str(e),
            },
            status=400
        )

    pr.status = 'SUBMITTED'
    pr.remarks = None
    pr.rejected_at = None
    pr.rejected_by = None
    pr.reviewed_at = None
    pr.reviewed_by = None
    pr.approved_at = None
    pr.approved_by = None

    pr.save()

    create_audit_log(
        tenant=request.user.tenant,
        user=request.user,
        module='PR',
        action='RESUBMITTED_PR',
        record_id=pr.id,
        description = f'Resubmitted {pr.pr_number}'
    )

    
    procurement_staff = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_STAFF",
        is_active = True,
    )

    for user in procurement_staff:
        notify_user(
            user=user,
            title="Purchase Request Resubmitted",
            message=(
                f"Purchase Request {pr.pr_number} has been resubmitted for review"
            ),
            notification_type="PR_RESUBMITTED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'status': pr.status
    })

@api_view(['PATCH'])
@permission_classes([IsProcurementHead])
def send_to_bac(request, pr_id):

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            tenant=request.user.tenant,
            status = 'APPROVED'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Approved PR not found'
            }, status = 404
        )
    
    pr.status = 'BAC_REVIEW'
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'PR',
        action = 'SENT_TO_BAC',
        record_id = pr.id,
        description = f'{pr.pr_number} sent to BAC'
    )

    bac_member = User.objects.filter(
        tenant = request.user.tenant,
        role = "BAC_MEMBER",
        is_active = True,
    )

    for user in bac_member:
        notify_user(
            user=user,
            title="PR Sent to BAC",
            message=(
                f"Purchase Request {pr.pr_number} has been sent to the BAC for review"
            ),
            notification_type="PR_SENT_TO_BAC",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'message': 'PR sent to BAC'
    })

# Action of BAC Member
@api_view(['PATCH'])
@permission_classes([IsBACMember])
def recommend_pr(request, pr_id):

    recommendation = request.data.get('recommendation', '')

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            tenant=request.user.tenant,
            status = 'BAC_REVIEW'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'PR not under BAC review'
            }, status = 404
        )
    
    pr.status = 'BAC_RECOMMENDED'
    pr.bac_reviewed_at = timezone.now()
    pr.bac_reviewed_by = request.user
    pr.bac_recommendation = recommendation
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'BAC',
        action = 'RECOMMENDED_PR',
        record_id = pr.id,
        description = recommendation
    )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="PR Recommended by BAC",
            message=(
                f"Purchase Request {pr.pr_number} has been recommended by the BAC"
            ),
            notification_type="PR_BAC_RECOMMENDED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'message': 'PR recommended by BAC'
    })

@api_view(['PATCH'])
@permission_classes([IsBACMember])
def return_pr(request, pr_id):

    remarks = request.data.get('remarks', '')

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            tenant=request.user.tenant,
            status = 'BAC_REVIEW'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'PR not under BAC review'
            }, status = 404
        )
    
    pr.status = 'BAC_RETURNED'
    pr.bac_remarks = remarks
    pr.bac_reviewed_by = request.user
    pr.bac_reviewed_at = timezone.now()
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'BAC',
        action = 'RETURNED_PR',
        record_id = pr_id,
        description = remarks
    )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="PR Returned by BAC",
            message=(
                f"Purchase Request {pr.pr_number} has been return by the BAC for review "
            ),
            notification_type="PR_BAC_RETURNED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'message': 'PR returned by BAC'
    })

@api_view(['PATCH'])
@permission_classes([IsBACMember])
def reject_pr_bac(request, pr_id):

    remarks = request.data.get('remarks', '')

    try:
        pr = PurchaseRequest.objects.get(
            id = pr_id,
            tenant=request.user.tenant,
            status = 'BAC_REVIEW'
        )

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'PR not under BAC review'
            }, status = 404
        )
    
    pr.status = 'REJECTED'
    pr.bac_reviewed_at = timezone.now()
    pr.bac_reviewed_by = request.user
    pr.bac_remarks = remarks
    pr.save()

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'BAC',
        action = 'REJECTED_PR',
        record_id = pr_id,
        description = remarks
    )

    procurement_heads = User.objects.filter(
        tenant = request.user.tenant,
        role = "PROCUREMENT_HEAD",
        is_active = True,
    )

    for user in procurement_heads:
        notify_user(
            user=user,
            title="PR Rejected by BAC",
            message=(
                f"Purchase Request {pr.pr_number} has been rejected by the BAC"
            ),
            notification_type="PR_BAC_REJECTED",
            reference_id=pr.id,
        )

    return Response({
        'success': True,
        'message': 'PR rejected by BAC'
    })
