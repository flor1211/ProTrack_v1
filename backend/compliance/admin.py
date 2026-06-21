from django.contrib import admin

from .models import (
    ProcurementRule,
    BudgetClassification,
    ItemCategory,
    ItemCategorization,
    ProcurementCategory,
    BudgetObject,
    ItemKeyword,

    ProcurementKnowledgeBase,
)

admin.site.register(ProcurementRule)
admin.site.register(BudgetClassification)
admin.site.register(ProcurementCategory)
admin.site.register(BudgetObject)
admin.site.register(ItemKeyword)
admin.site.register(ItemCategory)
admin.site.register(ItemCategorization)

admin.site.register(ProcurementKnowledgeBase)

