import logging
import pandas as pd

from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori, association_rules

from procurement.models import PurchaseRequest

logger = logging.getLogger(__name__)

def normalize_item_name(item_name):
    # Normalize whitespace and casing for consistent item matching

    if not isinstance(item_name, str):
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
        tenant=tenant,
    ).exclude(status="DRAFT")

    if fiscal_year not in (None, ""):
        purchase_requests = purchase_requests.filter(app__fiscal_year = fiscal_year)

    if department_id not in (None, ""):
        purchase_requests = purchase_requests.filter(department_id = department_id)

    purchase_requests = purchase_requests.prefetch_related("items__standardized_item")

    transactions = []

    for pr in purchase_requests:
        unique_items = {}

        for item in pr.items.all():

            standardized_item = item.standardized_item

            if (standardized_item is not None and standardized_item.tenant_id == tenant.pk):
                source_name = standardized_item.name
            else:
                source_name = item.item_name

            normalized_name = normalize_item_name(source_name)
            if normalized_name:
                unique_items[normalized_name] = None

        # Empty PRs do not form useful Market Basket transactions.
        if unique_items:
            transactions.append(list(unique_items.keys()))

    return transactions

def _empty_analysis(transaction_count=0):
    # Keep the API response shape stable for empty/no-rule outcomes.
    return {
        "transaction_count": transaction_count,
        "summary": {
            "unique_items": 0,
            "frequent_itemsets": 0,
            "association_rules": 0,
            "strongest_rule": None,
        },
        "frequent_itemsets": [],
        "association_rules": [],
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
    return special_names.get(normalized, item_name.title())


def analyze_market_basket(
    transactions,
    min_support = 0.2,
    min_confidence = 0.5,
):

    # Run Apriori and return serializable itemsets, rules, and summary.
    if not 0 < min_support <= 1:
        raise ValueError("min_support must be greater than 0 and at most 1.")

    if not 0 < min_confidence <= 1:
        raise ValueError(
            "min_confidence must be greater than 0 and at most 1."
        )

    # Analyze transactions using Apriori
    # ito nirereturn:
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


    # Normalize, remove blanks, and deduplicate within each transaction
    cleaned_transactions = []
    for transaction in transactions or []:
        unique_items = list(
            dict.fromkeys(
                normalized
                for normalized in (
                    normalize_item_name(item) for item in transaction
                )
                if normalized
            )
        )
        if unique_items:
            cleaned_transactions.append(unique_items)

    if not cleaned_transactions:
        return _empty_analysis()
    
    #Convert transactions into one-hot encoded dataframe
    encoder = TransactionEncoder()
    encoded_array = encoder.fit(cleaned_transactions).transform(
        cleaned_transactions
    )
    transaction_df = pd.DataFrame(
        encoded_array,
        columns=encoder.columns_,
        dtype=bool,
    )

    #Generate frequent itemsets
    frequent_itemsets = apriori(
        transaction_df,
        min_support = min_support,
        use_colnames = True,
    )

    if frequent_itemsets.empty:
        result = _empty_analysis(len(cleaned_transactions))
        return result

    formatted_itemsets = [
        {
            "items": sorted(format_item_name(item) for item in row.itemsets),
            "support": round(float(row.support), 4),
        }
        for row in frequent_itemsets.itertuples(index=False)
    ]

    # Association rules require at least one frequent itemset containing
    # two or more items. Avoid an mlxtend error when only singletons exist.
    has_pair_or_larger_itemset = any(
        len(itemset) >= 2 for itemset in frequent_itemsets["itemsets"]
    )

    formatted_rules = []

    rules = pd.DataFrame()

    if has_pair_or_larger_itemset:
        rules = association_rules(
            frequent_itemsets,
            metric="confidence",
            min_threshold=min_confidence,
        )

        for row in rules.itertuples(index=False):
            formatted_rules.append(
                {
                    "antecedent": sorted(
                        format_item_name(item) for item in row.antecedents
                    ),
                    "consequent": sorted(
                        format_item_name(item) for item in row.consequents
                    ),
                    "support": round(float(row.support), 4),
                    "confidence": round(float(row.confidence), 4),
                    "lift": round(float(row.lift), 4),
                }
            )

    formatted_rules.sort(
        key=lambda rule: (
            rule["lift"],
            rule["support"],
            rule["confidence"],
        ),
        reverse=True,
    )

    unique_items = {
        item for transaction in cleaned_transactions for item in transaction
    }
    strongest_rule = formatted_rules[0] if formatted_rules else None

    print("\n" + "=" * 100)
    print("PROTRACK MARKET BASKET ANALYSIS — CALCULATION DETAILS")
    print("=" * 100)

    total_transactions = len(cleaned_transactions)

    print(f"Total PR transactions: {total_transactions}")

    if rules.empty:
        print("No association rules found.")
    else:
        for _, rule in rules.iterrows():
            antecedents = sorted(rule["antecedents"])
            consequents = sorted(rule["consequents"])

            antecedent_name = ", ".join(antecedents)
            consequent_name = ", ".join(consequents)

            support = float(rule["support"])
            confidence = float(rule["confidence"])
            lift = float(rule["lift"])

            # Count transactions containing each itemset.
            antecedent_count = sum(
                set(antecedents).issubset(set(transaction))
                for transaction in cleaned_transactions
            )

            consequent_count = sum(
                set(consequents).issubset(set(transaction))
                for transaction in cleaned_transactions
            )

            joint_count = sum(
                set(antecedents + consequents).issubset(set(transaction))
                for transaction in cleaned_transactions
            )

            # Calculate support values from the transaction counts.
            antecedent_support = antecedent_count / total_transactions
            consequent_support = consequent_count / total_transactions
            joint_support = joint_count / total_transactions

            print("\n" + "-" * 100)
            print(f"RULE: {antecedent_name} -> {consequent_name}")

            # 1. SUPPORT
            print("\n1. SUPPORT")
            print("   Formula: Support(A ∩ B) = Count(A ∩ B) / Total Transactions")
            print(
                f"   Substitution: {joint_count} / {total_transactions}"
            )
            print(
                f"   Solution: {joint_support:.4f} = {joint_support:.2%}"
            )
            print(f"   mlxtend value: {support:.4f}")

            # 2. CONFIDENCE
            print("\n2. CONFIDENCE")
            print("   Formula: Confidence(A -> B) = Support(A ∩ B) / Support(A)")
            print(
                f"   Antecedent support: {antecedent_count} / "
                f"{total_transactions} = {antecedent_support:.4f}"
            )
            print(
                f"   Substitution: {joint_support:.4f} / "
                f"{antecedent_support:.4f}"
            )

            if antecedent_support > 0:
                calculated_confidence = joint_support / antecedent_support
                print(
                    f"   Solution: {calculated_confidence:.4f} = "
                    f"{calculated_confidence:.2%}"
                )
            else:
                calculated_confidence = 0.0
                print("   Solution: Undefined (antecedent support is zero)")

            print(f"   mlxtend value: {confidence:.4f}")

            # 3. LIFT
            print("\n3. LIFT")
            print("   Formula: Lift(A -> B) = Confidence(A -> B) / Support(B)")
            print(
                f"   Consequent support: {consequent_count} / "
                f"{total_transactions} = {consequent_support:.4f}"
            )

            if consequent_support > 0:
                calculated_lift = calculated_confidence / consequent_support
                print(
                    f"   Substitution: {calculated_confidence:.4f} / "
                    f"{consequent_support:.4f}"
                )
                print(f"   Solution: {calculated_lift:.4f}")
            else:
                calculated_lift = 0.0
                print("   Solution: Undefined (consequent support is zero)")

            print(f"   mlxtend value: {lift:.4f}")

            # 4. INTERPRETATION
            print("\n4. INTERPRETATION")

            if lift > 1:
                interpretation = (
                    "Positive association: items occur together more "
                    "often than expected under independence."
                )
            elif lift < 1:
                interpretation = (
                    "Negative association: items occur together less "
                    "often than expected under independence."
                )
            else:
                interpretation = (
                    "No association under the independence model."
                )

            print(f"   {interpretation}")

    print("\n" + "=" * 100)

    return {
        "transaction_count": len(cleaned_transactions),
        "summary": {
            "unique_items": len(unique_items),
            "frequent_itemsets": len(formatted_itemsets),
            "association_rules": len(formatted_rules),
            "strongest_rule": strongest_rule,
        },
        "frequent_itemsets": formatted_itemsets,
        "association_rules": formatted_rules,
    }



