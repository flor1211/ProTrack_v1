import pandas as pd

from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori
from mlxtend.frequent_patterns import association_rules

from collections import OrderedDict

from procurement.models import PurchaseRequest

VALID_PR_STATUS = [
    "APPROVED",
    "BAC_REVIEW",
    "BAC_RECOMMENDED"
]

def normalize_item_name(item_name):
    # Normalize item name

    if not item_name:
        return None

    normalized = " ".join(item_name.strip().lower().split())
    return normalized if normalized else None

def build_market_basket_transactions(
    tenant,
    fiscal_year = None,
    department_id = None,
):
    # Build mb transactions for PR
    # each PR = 1 transaction

    purchase_requests = PurchaseRequest.objects.filter(
        tenant = tenant,
        status__in = VALID_PR_STATUS,
    )

    if fiscal_year:
        purchase_requests = purchase_requests.filter(app__fiscal_year = fiscal_year)

    if department_id:
        purchase_requests = purchase_requests.filter(department_id = department_id)

    purchase_requests = purchase_requests.prefetch_related("items__standardized_item")

    transactions = []

    for pr in purchase_requests:
        unique_items = OrderedDict()

        for item in pr.items.all():

            if not item.standardized_item:
                continue

            standardized_name = normalize_item_name(item.standardized_item.name)

            if standardized_name:
                unique_items[standardized_name] = True

        if unique_items:
            transactions.append(list(unique_items.keys()))

    return transactions


def analyze_market_basket(
    transactions,
    min_support = 0.2,
    min_confidence = 0.5,
):

    # Analyze transactions using Apriori
    # Returns:
    """"
        {
            "transaction_count": int,
            "frequent_itemsets": list,
            "association_rules": list,
        }
    """

    if not transactions:
        return {
            "transaction_count": 0,
            "frequent_itemsets": [],
            "association_rules": [],
        }

    #Convert transactions into one-hot encoded dataframe
    encoder = TransactionEncoder()

    encoded_array = encoder.fit(
        transactions
    ).transform(transactions)

    transaction_df = pd.DataFrame(
        encoded_array,
        columns = encoder.columns_
    )

    #Generate frequent itemsets
    frequent_itemsets = apriori(
        transaction_df,
        min_support = min_support,
        use_colnames = True,
    )

    if frequent_itemsets.empty:
        return {
            "transaction_count": len(transactions),
            "frequent_itemsets": [],
            "association_rules": [],
        }

    #Generate association rules
    rules = association_rules(
        frequent_itemsets,
        metric = "confidence",
        min_threshold = min_confidence
    )

    formatted_itemsets = []
    for _, row in frequent_itemsets.iterrows():

        formatted_itemsets.append({
            "items": sorted(
                format_item_name(item)
                for item in row["itemsets"]
            ),
            "support": round(float(row["support"]), 4),
        })

    formatted_rules = []
    for _, row in rules.iterrows():

        formatted_rules.append({
            "antecedent": sorted(
                format_item_name(item)
                for item in row["antecedents"]
            ),
            "consequent": sorted(
                format_item_name(item)
                for item in row["consequents"]
            ),
            "support": round(float(row["support"]), 4),
            "confidence": round(float(row["confidence"]), 4),
            "lift": round(float(row["lift"]), 4),
        })

    formatted_rules.sort(
        key = lambda rule: (
            rule["lift"],
            rule["support"],
            rule["confidence"],
        ),
        reverse = True
    )

    strongest_rule = (
        formatted_rules[0]
        if formatted_rules else None
    )

    unique_items = len(
        set(
            item
            for transaction in transactions
            for item in transaction
        )
    )

    summary = {
        "unique_items": unique_items,
        "frequent_itemsets": len(formatted_itemsets),
        "association_rules": len(formatted_rules),
        "strongest_rule": strongest_rule,
    }

    return {
        "transaction_count": len(transactions),
        "summary": summary,
        "frequent_itemsets": formatted_itemsets,
        "association_rules": formatted_rules,
    }


def format_item_name(item_name):
    if not item_name:
        return item_name

    special_names = {
        "ups": "UPS",
        "cat6 cable": "CAT6 Cable",
        "usb": "USB",
        "usb-c": "USB-C",
        "wifi": "Wi-Fi",
    }

    normalized = item_name.strip().lower()

    if normalized in special_names:
        return special_names[normalized]

    return item_name.title()