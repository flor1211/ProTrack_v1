
import traceback
from decimal import Decimal
from django.db.models import Count
from django.db.models import Avg
from django.utils import timezone

from rest_framework import viewsets
from rest_framework.decorators import (
    api_view,
    permission_classes
)

from rest_framework.response import Response

from procurement.models import (
    PurchaseRequest,
)

from .models import (
    ProcurementRule,
    BudgetClassification,

    ProcurementCategory,
    ItemCategory,
    ItemCategorization,

    BudgetObject,
    ProcurementKnowledgeBase
)

from planning.models import PPMP, PPMPItem

from .permissions import (
    IsProcurementStaff,
    IsProcurementHead,
    CanManagePR,
    IsSupplier,
    IsDepartmentHead,
    IsTenantAdmin,
    IsSuperAdmin
)

from .serializers import (
    BudgetClassificationSerializer,
    ProcurementCategorySerializer,
    BudgetObjectSerializer,
    ProcurementRuleSerializer,
    ProcurementKnowledgeBaseSerializer,
    AIChatSerializer
)

# AI
from .gemini_service import (
    categorize_item_with_ai,
    categorize_items_with_ai
)

from .analysis_service import (
    analyze_item_categorization,
    create_item_categorization
)

from .method_service import (
    recommend_purchase_request_method # di sya AI
)

from .bac_service import ( # not ai but rulebased only
    generate_bac_recommendation,
    generate_executive_summary,
)

from auditlogs.utils import (
    create_audit_log
)

# Procurement Category
@api_view(["GET"])
@permission_classes([IsTenantAdmin])
def list_procurement_categories(request):

    categories = ProcurementCategory.objects.filter(
        tenant=request.user.tenant
    ).order_by("name")

    serializer = ProcurementCategorySerializer(
        categories,
        many=True
    )

    return Response({
        "success": True,
        "count": categories.count(),
        "data": serializer.data
    })

@api_view(["POST"])
@permission_classes([IsTenantAdmin])
def create_procurement_category(request):

    serializer = ProcurementCategorySerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save(tenant=request.user.tenant)

    return Response({
        "success": True,
        "message": "Procurement category created successfully.",
        "data": serializer.data
    }, status=201)

@api_view(["PATCH"])
@permission_classes([IsTenantAdmin])
def update_procurement_category(request, category_id):

    try:
        category = ProcurementCategory.objects.get(
            id=category_id,
            tenant=request.user.tenant
        )

    except ProcurementCategory.DoesNotExist:

        return Response({
            "success": False,
            "message": "Procurement category not found."
        }, status=404)

    serializer = ProcurementCategorySerializer(
        category,
        data=request.data,
        partial=True
    )

    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response({
        "success": True,
        "message": "Procurement category updated successfully.",
        "data": serializer.data
    })

# Budget Object
@api_view(["GET"])
@permission_classes([IsTenantAdmin])
def list_budget_objects(request):

    budget_objects = BudgetObject.objects.filter(
        tenant=request.user.tenant
    ).order_by("code")

    serializer = BudgetObjectSerializer(
        budget_objects,
        many=True
    )

    return Response({
        "success": True,
        "count": budget_objects.count(),
        "data": serializer.data
    })

@api_view(["POST"])
@permission_classes([IsTenantAdmin])
def create_budget_object(request):

    serializer = BudgetObjectSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save(tenant=request.user.tenant)

    return Response({
        "success": True,
        "message": "Budget object created successfully.",
        "data": serializer.data
    }, status=201)

@api_view(["PATCH"])
@permission_classes([IsTenantAdmin])
def update_budget_object(request, budget_object_id):

    try:
        budget_object = BudgetObject.objects.get(
            id=budget_object_id,
            tenant=request.user.tenant
        )

    except BudgetObject.DoesNotExist:

        return Response({
            "success": False,
            "message": "Budget object not found."
        }, status=404)

    serializer = BudgetObjectSerializer(
        budget_object,
        data=request.data,
        partial=True
    )

    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response({
        "success": True,
        "message": "Budget object updated successfully.",
        "data": serializer.data
    })

# Procurement Rules
@api_view(["GET"])
@permission_classes([IsTenantAdmin])
def list_procurement_rules(request):

    rules = ProcurementRule.objects.filter(
        tenant=request.user.tenant
    ).select_related(
        "procurement_category"
    ).order_by(
        "priority",
        "procurement_category__name",
        "minimum_amount"
    )

    serializer = ProcurementRuleSerializer(
        rules,
        many=True
    )

    return Response({
        "success": True,
        "count": rules.count(),
        "data": serializer.data
    })

@api_view(["POST"])
@permission_classes([IsTenantAdmin])
def create_procurement_rule(request):

    serializer = ProcurementRuleSerializer(data=request.data, context={"tenant": request.user.tenant})
    serializer.is_valid(raise_exception=True)

    category = serializer.validated_data["procurement_category"]

    if category.tenant_id != request.user.tenant_id:
        return Response({
            "success": False,
            "message": "Invalid procurement category."
        }, status=400)

    serializer.save(tenant=request.user.tenant)

    return Response({
        "success": True,
        "message": "Procurement rule created successfully.",
        "data": serializer.data
    }, status=201)

@api_view(["PATCH"])
@permission_classes([IsTenantAdmin])
def update_procurement_rule(request, rule_id):

    try:
        rule = ProcurementRule.objects.select_related(
            "procurement_category"
        ).get(
            id=rule_id,
            tenant=request.user.tenant
        )

    except ProcurementRule.DoesNotExist:
        return Response({
            "success": False,
            "message": "Procurement rule not found."
        }, status=404)

    serializer = ProcurementRuleSerializer(
        rule,
        data=request.data,
        partial=True,
        context= {"tenant": request.user.tenant}
    )

    serializer.is_valid(raise_exception=True)

    category = serializer.validated_data.get("procurement_category")

    if category and category.tenant_id != request.user.tenant_id:
        return Response({
            "success": False,
            "message": "Invalid procurement category."
        }, status=400)

    serializer.save()

    return Response({
        "success": True,
        "message": "Procurement rule updated successfully.",
        "data": serializer.data
    })

# @api_view(['GET'])
# @permission_classes([IsProcurementStaff])
# def classification_history(request, pr_id):

#     try:

#         pr = PurchaseRequest.objects.get(
#             id = pr_id,
#             tenant = request.user.tenant
#         )

#     except PurchaseRequest.DoesNotExist:

#         return Response(
#             {
#                 'success': False,
#                 'message': 'Purchase Request not found'
#             }, status = 404 
#         )
    
#     classifications = (
#         BudgetClassification.objects.filter(
#             purchase_request = pr
#         ).order_by('-analyzed_at')
#     )

#     serializer = (
#         BudgetClassificationSerializer(
#             classifications,
#             many=True
#         )
#     )

#     return Response({
#         'success': True,
#         'count': classifications.count(),
#         'data': serializer.data
#     })

# @api_view(['GET'])
# @permission_classes([IsProcurementStaff])
# def item_categorization_history(request, item_id):

#     try:
#         item = PPMPItem.objects.get(id = item_id)
    
#     except PPMPItem.DoesNotExist:
#         return Response(
#             {
#                 'success': False,
#                 'message': 'Item not found'
#             }, status = 404
#         )
    
#     categorizations = (
#         ItemCategorization.objects
#         .filter(ppmp_item = item)
#         .order_by('-analyzed_at')
#     )

#     data = []

#     for record in categorizations:

#         data.append({
#             'id': str(record.id),
#             'procurement_category': record.suggested_procurement_category.name,
#             'budget_object': (record.suggested_budget_object.name if record.suggested_budget_object else None),
#             'confidence': record.confidence_score,
#             'compliance_status': record.compliance_status,
#             "standardized_item": (
#                 record.standardized_item.name
#                 if record.standardized_item else None
#             ),
#             "suggested_standardized_item": (
#                 record.suggested_standardized_item
#                 if record.suggested_standardized_item  else None
#             ),
#             'compliance_notes': record.compliance_notes,
#             'reasoning': record.ai_reasoning,
#             'analyzed_by': (
#                 f"{record.analyzed_by.first_name} "
#                 f"{record.analyzed_by.last_name}"
#                 if record.analyzed_by else None
#             ),
#             'analyzed_at': record.analyzed_at
#         })

#     return Response ({
#         'success': True,
#         'item': item.item_name,
#         'count': len(data),
#         'data': data
#     })

# @api_view(['GET'])
# @permission_classes([IsProcurementStaff])
# def compliance_dashboard(request):

#     categorizations = ItemCategorization.objects.all()
#     total_items = categorizations.count()

#     compliant = categorizations.filter(
#         compliance_status = 'COMPLIANT'
#     ).count()

#     review_required = categorizations.filter(
#         compliance_status = 'REVIEW_REQUIRED'
#     )

#     manual_review = categorizations.filter(
#         compliance_status = 'MANUAL_REVIEW'
#     )

#     non_compliant = categorizations.filter(
#         compliance_status = 'NON_COMPLIANT'
#     )

#     average_confidence = (
#         categorizations.aggregate(Avg('confidence_score'))['confidence_score__avg'] or 0
#     )

#     top_categories = []

#     categories = (
#         ItemCategorization.objects
#         .values(
#             'suggested_item_category__name'
#         )
#         .annotate(
#             count=Count('id')
#         )
#         .order_by('-count')[:5]
#     )

#     for category in categories:

#         top_categories.append({

#             'category':
#             category[
#                 'suggested_item_category__name'
#             ],

#             'count':
#             category['count']
#         })

#     return Response({
#         'success': True,
#         'summary': {
#             'total_items_analyzed': total_items,
#             'compliant': compliant,
#             'review_required': review_required,
#             'manual_review': manual_review,
#             'non_compliant': non_compliant,
#             'average_confidence': round(float(average_confidence), 2)
#         },
#         'top_categories': list(top_categories)
#     })

# @api_view(['GET'])
# @permission_classes([IsProcurementStaff])
# def recommend_method(request, pr_id):

#     try:

#         pr = PurchaseRequest.objects.get(id = pr_id)

#     except PurchaseRequest.DoesNotExist:
#         return Response(
#             {
#                 'success': False,
#                 'message': 'Purchase Request not found'
#             }, status = 404
#         )
    
#     recommendation = recommend_purchase_request_method(pr)

#     if not recommendation["success"]:
#         return Response(
#             {
#                 "success": False,
#                 "message": recommendation["reason"]
#             },
#             status=400
#         )

#     return Response(
#         {
#             'success': True,
#             'purchase_request': pr.pr_number,
#             'amount': pr.total_amount,
#             'procurement_category': recommendation["procurement_category"],
#             'recommended_method': recommendation["recommended_method"],
#             'reason': recommendation['reason']
#         }
#     )

# @api_view(['GET'])
# @permission_classes([IsProcurementStaff])
# def compliance_report(request, pr_id):

#     try:
#         pr = PurchaseRequest.objects.get(id = pr_id)

#     except PurchaseRequest.DoesNotExist:
#         return Response(
#             {
#                 'success': False,
#                 'message': 'Purchase Request not found'
#             }, status = 404
#         )
    
#     pr_item = (
#         pr.items
#         .select_related("ppmp_item")
#         .first()
#     )

#     if not pr_item or not pr_item.ppmp_item:

#         return Response(
#             {
#                 "success": False,
#                 "message": "No PPMP item not found"
#             }, status = 400
#         )

#     categorization = (
#         ItemCategorization.objects.filter(
#             ppmp_item = pr_item.ppmp_item
#         )
#         .order_by("-analyzed_at")
#         .first()
#     )

#     if not categorization:
#         return Response(
#             {
#                 'success': False,
#                 'message': 'No categorization found'
#             }, status = 400
#         )

#     recommendation = recommend_purchase_request_method(pr)

#     if not recommendation["success"]:
#         return Response(
#             {
#                 "success": False,
#                 "message": recommendation["reason"]
#             }, status=400
#         )

#     findings = []

#     if (categorization.compliance_status != 'COMPLIANT'):
        
#         findings.append(categorization.compliance_notes)

#     create_audit_log(
#         tenant = request.user.tenant,
#         user = request.user,
#         module = 'COMPLIANCE',
#         action = 'REPORT_GENERATED',
#         record_id = pr.id,
#         description = (
#             f'Compliance report generated '
#             f'for {pr.pr_number}'
#         )
#     )

#     return Response(
#         {
#             'success': True,
#             'purchase_request': pr.pr_number,
#             'total_amount': pr.total_amount,
#             'procurement_category': recommendation["procurement_category"],
#             'budget_object': (
#                 categorization.suggested_budget_object.name
#                 if categorization.suggested_budget_object else None
#             ),
#             'recommended_method': recommendation["recommended_method"],
#             'compliance_status': categorization.compliance_status,
#             'confidence_score': categorization.confidence_score,
#             'reasoning': categorization.ai_reasoning,
#             'findings': findings,
#             'generated_at': timezone.now()
#         }
#     )

@api_view(["GET"])
@permission_classes([IsSuperAdmin])
def list_procurement_knowledge(request):

    knowledge = ProcurementKnowledgeBase.objects.all().order_by(
        "-created_at"
    )

    knowledge_type = request.query_params.get("knowledge_type")
    active = request.query_params.get("active")
    search = request.query_params.get("search")

    if knowledge_type:
        knowledge = knowledge.filter(
            knowledge_type=knowledge_type
        )

    if active is not None:

        if active.lower() == "true":
            knowledge = knowledge.filter(
                active=True
            )

        elif active.lower() == "false":
            knowledge = knowledge.filter(
                active=False
            )

    if search:
        from django.db.models import Q

        knowledge = knowledge.filter(
            Q(title__icontains=search)
            | Q(content__icontains=search)
            | Q(source_reference__icontains=search)
        )

    serializer = ProcurementKnowledgeBaseSerializer(
        knowledge,
        many=True
    )

    return Response({
        "success": True,
        "count": knowledge.count(),
        "data": serializer.data
    })


@api_view(["POST"])
@permission_classes([IsSuperAdmin])
def create_procurement_knowledge(request):

    serializer = ProcurementKnowledgeBaseSerializer(data=request.data)
    if serializer.is_valid():

        knowledge = serializer.save()

        return Response({
            "success": True,
            "message": "Procurement knowledge created successfully.",
            "data": ProcurementKnowledgeBaseSerializer(
                knowledge
            ).data
        }, status=201)

    return Response({
        "success": False,
        "message": "Failed to create procurement knowledge.",
        "errors": serializer.errors
    }, status=400)


@api_view(["PUT", "PATCH"])
@permission_classes([IsSuperAdmin])
def update_procurement_knowledge(request, knowledge_id):

    try:
        knowledge = ProcurementKnowledgeBase.objects.get(
            id=knowledge_id
        )

    except ProcurementKnowledgeBase.DoesNotExist:

        return Response({
            "success": False,
            "message": "Procurement knowledge not found."
        }, status=400)

    serializer = ProcurementKnowledgeBaseSerializer(
        knowledge,
        data=request.data,
        partial=request.method == "PATCH"
    )

    if serializer.is_valid():

        knowledge = serializer.save()

        return Response({
            "success": True,
            "message": "Procurement knowledge updated successfully.",
            "data": ProcurementKnowledgeBaseSerializer(
                knowledge
            ).data
        })

    return Response({
        "success": False,
        "message": "Failed to update procurement knowledge.",
        "errors": serializer.errors
    }, status=400)



## START


@api_view(["POST"])
@permission_classes([IsDepartmentHead])
def analyze_ppmp_item(request, item_id):

    try:
        item = PPMPItem.objects.get(
            id = item_id,
            ppmp__created_by = request.user
        )

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP Item not found"
            }, status = 404
        )

    try:
        categorization = analyze_item_categorization(
            item = item,
            user = request.user,
            force = True
        )

        return Response(
            {
                "success": True,
                "message": "Item analyzed successfully.",
                "data": {
                    "analyzed": True,
                    "procurement_category": categorization.suggested_procurement_category.name,
                    "item_category": categorization.suggested_item_category.name,
                    "budget_object": (
                        categorization.suggested_budget_object.name
                        if categorization.suggested_budget_object else None
                    ),
                    "standardized_item": (
                        item.standardized_item.name
                        if item.standardized_item else None
                    ),
                    "suggested_standardized_item": (
                        categorization.suggested_standardized_item
                        if categorization.suggested_standardized_item else None
                    ),
                    "confidence": categorization.confidence_score,
                    "compliance_status": categorization.compliance_status,
                    "reasoning": categorization.ai_reasoning,
                    "analyzed_at": categorization.analyzed_at
                }
  
            }
        )

    except Exception as e:
        return Response(
            {
                "success": False,
                "message": str(e)
            }, status = 500
        )

@api_view(["POST"])
@permission_classes([IsDepartmentHead])
def analyze_all_ppmp_items(request, ppmp_id):
    try:
        ppmp = PPMP.objects.get(
            id = ppmp_id,
            created_by = request.user
        )

    except PPMP.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP not found"
            }, status = 404
        )

    items = ppmp.items.all()

    total_items = items.count()
    analyzed = 0
    skipped = 0
    failed = 0
    failed_items = []
    pending_items = []

    for item in items:
        existing = ItemCategorization.objects.filter(
            ppmp_item = item
        ).exists()

        if existing:
            skipped += 1
            continue

        pending_items.append(item)

    if not pending_items:
        return Response({
            "success": True,
            "message": "All PPMP items have already been analyzed.",
            "total_items": total_items,
            "analyzed": 0,
            "skipped": skipped,
            "failed": 0,
            "failed_items": []
        })

    payload = [
        {
            "id": str(item.id),
            "item_name": item.item_name,
            "description": item.description,
        }
        for item in pending_items
    ]

    try:
        results = categorize_items_with_ai(payload, request.user.tenant)
        
    except Exception as e:
        return Response(
            {
                "success": False,
                "message": str(e)
            }, status = 500
        )

    items_map = {
        str(item.id): item
        for item in pending_items
    }

    for result in results:
        try:
            item = items_map.get(result["id"])
            if not item:
                continue

            create_item_categorization(
                item=item,
                result=result,
                user=request.user
            )

            analyzed += 1

        except Exception as e:
            failed += 1
            failed_items.append({
                "item": item.item_name if item else result.get("id"),
                "reason": str(e)
            })

    return Response({
        "success": True,
        "message": "AI analysis completed",
        "total_items": total_items,
        "analyzed": analyzed,
        "skipped": skipped,
        "failed": failed,
        "failed_items": failed_items
    })

@api_view(["GET"])
@permission_classes([IsDepartmentHead])
def ppmp_item_analysis(request, item_id):
    try:
        item = PPMPItem.objects.get(
            id = item_id,
            ppmp__created_by = request.user
        )

    except PPMPItem.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "PPMP Item not found"
            }, status = 404
        )

    categorization = (
        ItemCategorization.objects
        .filter(ppmp_item = item)
        .order_by("-analyzed_at")
        .first()
    )

    if not categorization:
        return Response({
            "success": True,
            "data": {
                "analyzed": False
            }
        })

    return Response({
        "success": True,
        "data":  {
            "analyzed": True,
            "procurement_category": categorization.suggested_procurement_category.name,
            "item_category": categorization.suggested_item_category.name,
            "budget_object":(
                categorization.suggested_budget_object.name
                if categorization.suggested_budget_object else None
            ),
            "standardized_item": (
                item.standardized_item.name
                if item.standardized_item else None
            ),
            "suggested_standardized_item": (
                categorization.suggested_standardized_item
                if categorization.suggested_standardized_item else None
            ),
            "confidence": categorization.confidence_score,
            "compliance_status": categorization.compliance_status,
            "reasoning": categorization.ai_reasoning,
            "analyzed_at": categorization.analyzed_at
        }
    })


# TEST
@api_view(['POST'])
@permission_classes([IsProcurementStaff])
def test_gemini_categorization(request):

    item_name = request.data.get('item_name')

    if not item_name:

        return Response(
            {
                'success': False,
                'message': 'item_name required'
            }, status = 400
        )
    
    result = (categorize_item_with_ai(item_name, request.user.tenant))

    return Response(
        {
            'success': True,
            'data': result
        }
    )


# BAC 
@api_view(['GET'])
@permission_classes([CanManagePR])
def pr_compliance_assessment(request, pr_id):

    try:
        pr = PurchaseRequest.objects.get(id = pr_id)

    except PurchaseRequest.DoesNotExist:
        return Response(
            {
                'success': False,
                'message': 'Purchase Request not found'
            }, status = 404
        )

    pr_items = pr.items.select_related("ppmp_item")

    categorizations = []
    items = []
    overall_risk = "LOW"

    for item in pr_items:
        if not item.ppmp_item:
            continue

        categorization = (
            ItemCategorization.objects.filter(
                ppmp_item = item.ppmp_item
            )
            .order_by("-analyzed_at")
            .first()
        )

        if not categorization:
            continue

        categorizations.append(categorization)

        items.append(
            {
                'item': item.item_name,
                'quantity': item.quantity,
                'unit': item.unit,
                'unit_cost': item.unit_cost,
                'line_total': item.quantity * item.unit_cost,
                'procurement_category': categorization.suggested_procurement_category.name,
                "item_category": categorization.suggested_item_category.name,
                "budget_object": (
                    categorization.suggested_budget_object.name
                    if categorization.suggested_budget_object else None
                ),
                "confidence": categorization.confidence_score,
                "compliance_status": categorization.compliance_status,
                "reasoning": categorization.ai_reasoning,
                "notes": categorization.compliance_notes   
            }
        )
    
        if categorization.confidence_score < 70:
            overall_risk = "HIGH"

        elif (
            categorization.confidence_score < 85
            and overall_risk != "HIGH"
        ):
            overall_risk = "MEDIUM"

    if not categorizations:
        return Response(
            {
                'success': False,
                'message': 'No AI item categorizations found'
            }, status = 400
        )

    recommendation = recommend_purchase_request_method(pr)
    if not recommendation["success"]:
        return Response(
            {
                "success": False,
                "message": recommendation["reason"]
            }, status=400
        )

    findings = []
    for c in categorizations:
        if c.compliance_status != 'COMPLIANT':
            findings.append({
                'item': c.purchase_request_item.item_name,
                'issue': c.compliance_notes
            })
        if c.confidence_score < 85:
            findings.append({
                'item': c.ppmp_item.item_name,
                'issue': (
                    f'AI confidence is low ({c.confidence_score}%). Manual review recommended.'
                )
            })   

    total_items = len(categorizations)
    compliant_items = sum(
        1
        for c in categorizations
        if c.compliance_status == 'COMPLIANT'
    )
    non_compliant_items = total_items - compliant_items
    average_confidence = round(
        sum(
            float(c.confidence_score)
            for c in categorizations
        ) / total_items, 2
    ) if total_items else 0

    bac_recommendation = (
        generate_bac_recommendation(overall_risk, non_compliant_items, average_confidence)
    )

    create_audit_log(
        tenant = request.user.tenant,
        user = request.user,
        module = 'COMPLIANCE',
        action = 'BAC_DECISION_SUPPORT_VIEWED',
        record_id = pr.id,
        description = (
            f'BAC recommendation generated for '
            f'{pr.pr_number}: '
            f'{bac_recommendation["recommendation"]}'
        )
    )

    executive_summary = generate_executive_summary(
        purchase_request=pr,
        recommendation=recommendation,
        overall_risk=overall_risk,
        average_confidence=average_confidence,
        compliant_items=compliant_items,
        total_items=total_items,
        findings=findings,
    )

    return Response(
        {
            'success': True,
            'summary': {
                'total_items': total_items,
                'compliant_items': compliant_items,
                'non_compliant_items': non_compliant_items,
                'average_confidence': average_confidence,
                'overall_risk': overall_risk,
                'recommended_method': recommendation["recommended_method"],
                'bac_recommendation': bac_recommendation['recommendation']
            },
            'purchase_request': {
                'id': str(pr.id),
                'pr_number': pr.pr_number,
                'department': pr.department.name,
                'purpose': pr.purpose,
                'amount': pr.total_amount,
                'status': pr.status,
                'approved_by': (
                    f"{pr.approved_by.first_name} {pr.approved_by.last_name}"
                    if pr.approved_by else None
                ),
                'approved_at': pr.approved_at
            },
            'items': items,
            'recommended_method': recommendation["recommended_method"],
            'overall_risk': overall_risk,
            'bac_recommendation': {
                'recommendation': bac_recommendation['recommendation'],
                'reason': bac_recommendation['reason']
            },
            'findings': findings,
            "decision_support": {
                "procurement_method": {
                    "recommended_method": recommendation["recommended_method"],
                    "reason": recommendation['reason'],
                    "category": recommendation['procurement_category'],
                },
                "procurement_rule": recommendation['rule'],
                "risk_assessment": {
                    "overall_risk": overall_risk,
                    "average_confidence": average_confidence,
                    "non_compliant_items": non_compliant_items,
                },
                "bac_advisory": {
                    "recommendation": bac_recommendation['recommendation'],
                    "reason": bac_recommendation['reason'],
                },
                "executive_summary": executive_summary,
            },
            'ai_summary': {
                'assessment':
                    "The AI analyzed all purchase request items "
                    "using procurement categorization, "
                    "budget object mapping and procurement rules.",
                'decision_support':

                    "This recommendation is advisory only. "
                    "The BAC remains responsible for the final decision."
            },
        }
    )


# Chatbot

from .context_service import build_rfq_context
from .procurement_chat_service import chat_with_procurement_ai
from rfq.models import RFQ, RFQSupplier

from .models import (
    AIConversation,
    AIMessage
)

from .serializers import (
    AIChatSerializer,
    AIMessageSerializer
)

# Chatbot

@api_view(["POST"])
@permission_classes([IsSupplier])
def ai_chat(request):

    serializer = AIChatSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=400,
        )

    message = serializer.validated_data["message"]
    rfq_id = serializer.validated_data.get("rfq_id")

    rfq = None
    rfq_context = None

    # If this chat is for an RFQ, validate it and build its context
    if rfq_id:

        try:

            invitation = RFQSupplier.objects.select_related(
                "rfq",
                "rfq__purchase_request",
            ).get(
                rfq_id=rfq_id,
                supplier=request.user.supplier_profile,
            )

            rfq = invitation.rfq

            rfq_context = build_rfq_context(rfq)

        except RFQSupplier.DoesNotExist:

            return Response(
                {
                    "success": False,
                    "message": "RFQ not found.",
                },
                status=404,
            )

    # Get or create the correct conversation
    # General AI -> rfq=None
    # RFQ AI -> rfq=<current RFQ>
    conversation, created = AIConversation.objects.get_or_create(
        supplier=request.user,
        rfq=rfq,
        defaults={
            "tenant": request.user.tenant,
        },
    )

    try:

        # Save user's message
        AIMessage.objects.create(
            conversation=conversation,
            role="user",
            message=message,
            rfq=rfq,
        )

        # Load only this conversation's last 10 messages
        recent_messages = (
            conversation.messages
            .order_by("-created_at")[:10]
        )

        history = []

        for msg in reversed(recent_messages):
            history.append(
                {
                    "role": msg.role,
                    "content": msg.message,
                }
            )

        # Generate AI response
        reply = chat_with_procurement_ai(
            message=message,
            rfq_context=rfq_context,
            history=history,
        )

        # Save AI response
        AIMessage.objects.create(
            conversation=conversation,
            role="assistant",
            message=reply,
            rfq=rfq,
        )

        return Response(
            {
                "success": True,
                "reply": reply,
            }
        )

    except Exception as e:

        traceback.print_exc()

        return Response(
            {
                "success": False,
                "error_type": type(e).__name__,
                "message": str(e),
            },
            status=500,
        )   
    
@api_view(["GET"])
@permission_classes([IsSupplier])
def ai_chat_history(request):

    rfq_id = request.query_params.get("rfq_id")

    rfq = None

    # Validate RFQ if provided
    if rfq_id:

        try:

            invitation = RFQSupplier.objects.select_related(
                "rfq"
            ).get(
                rfq_id=rfq_id,
                supplier=request.user.supplier_profile,
            )

            rfq = invitation.rfq

        except RFQSupplier.DoesNotExist:

            return Response(
                {
                    "success": False,
                    "message": "RFQ not found."
                },
                status=404,
            )

    conversation, created = AIConversation.objects.get_or_create(
        supplier=request.user,
        rfq=rfq,
        defaults={
            "tenant": request.user.tenant,
        },
    )

    messages = (
        conversation.messages
        .order_by("-created_at")[:50]
    )

    serializer = AIMessageSerializer(
        reversed(messages),
        many=True,
    )

    return Response({
        "success": True,
        "conversation": {
            "id": conversation.id,
            "messages": serializer.data,
            "created_at": conversation.created_at,
            "updated_at": conversation.updated_at,
        }
    })


@api_view(["DELETE"])
@permission_classes([IsSupplier])
def clear_ai_chat(request):

    rfq_id = request.query_params.get("rfq_id")

    rfq = None

    if rfq_id:

        try:

            invitation = RFQSupplier.objects.select_related(
                "rfq"
            ).get(
                rfq_id=rfq_id,
                supplier=request.user.supplier_profile,
            )

            rfq = invitation.rfq

        except RFQSupplier.DoesNotExist:

            return Response(
                {
                    "success": False,
                    "message": "RFQ not found."
                },
                status=404,
            )

    try:

        conversation = AIConversation.objects.get(
            supplier=request.user,
            rfq=rfq,
        )

        conversation.messages.all().delete()

        return Response({
            "success": True,
            "message": "Conversation cleared successfully."
        })

    except AIConversation.DoesNotExist:

        return Response({
            "success": True,
            "message": "No conversation found."
        })