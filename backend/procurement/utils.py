from .models import PurchaseRequest

def get_remaining_app_budget(app):

    approved_total = sum(

        pr.total_amount

        for pr in PurchaseRequest.objects.filter(
            app = app,
            status = 'APPROVED'
        )
    )

    remaining = (
        app.total_budget - approved_total
    )

    return {
        'app_budget': app.total_budget,
        'used_budget': approved_total,
        'remaining_budget': remaining
    }