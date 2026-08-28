from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from analytics.services.market_basket_service import (
    build_market_basket_transactions,
    analyze_market_basket
)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def market_basket_analysis(request):

    try:
        tenant = request.user.tenant

        fiscal_year = request.query_params.get("fiscal_year")
        department_id = request.query_params.get("department_id")

        min_support = float(request.query_params.get("min_support", 0.2))
        min_confidence = float(request.query_params.get("min_confidence", 0.5))

        #Validate thresholds
        if not 0 < min_support <= 1:
            return Response(
                {
                    "success": False,
                    "message": (
                        "min_support must be greated than 0 and at most 1"
                    )
                }, status = 400
            )

        if not 0 < min_confidence <= 1:
            return Response(
                {
                    "success": False,
                    "message": "min_confidence must be greater than 0 and at most 1"
                }, status = 400
            )

        #Build transactions
        transactions = build_market_basket_transactions(
            tenant = tenant,
            fiscal_year = fiscal_year,
            department_id = department_id
        )

        #Analyze transactions
        result = analyze_market_basket(
            transactions = transactions,
            min_support = min_support,
            min_confidence = min_confidence,
        )

        return Response({
            "success": True,
            **result,
        })

    except ValueError as e:
        return Response(
            {
                "success": False,
                "message": str(e)
            }, status = 400
        )

    except Exception as e:
        return Response(
            {
                "success": False,
                "message": str(e)
            }, status = 500
        )

    