import csv
import io
from fastapi.responses import StreamingResponse
from fastapi import APIRouter
from datetime import datetime, timezone

from app.database import transactions_collection

router = APIRouter()


@router.get("/monthly-cash-flow")
def get_monthly_cash_flow():
    transactions = list(transactions_collection.find())

    current_date = datetime.now(timezone.utc)

    monthly_data = {}

    for i in range(5, -1, -1):
        year = current_date.year
        month = current_date.month - i

        while month <= 0:
            month += 12
            year -= 1

        month_key = f"{year}-{month:02d}"

        monthly_data[month_key] = {
            "income": 0,
            "expenses": 0
        }

    for transaction in transactions:
        transaction_date = transaction["transaction_date"]

        month_key = (
            f"{transaction_date.year}-"
            f"{transaction_date.month:02d}"
        )

        if month_key not in monthly_data:
            continue

        if transaction["type"] == "income":
            monthly_data[month_key]["income"] += (
                transaction["amount"]
            )

        elif transaction["type"] == "expense":
            monthly_data[month_key]["expenses"] += (
                transaction["amount"]
            )
    return [
        {
            "month": month,
            "income": values["income"],
            "expenses": values["expenses"]
        }
        for month, values in monthly_data.items()
    ]

@router.get("/daily-spending")
def get_daily_spending():
    transactions = list(transactions_collection.find())

    current_date = datetime.now(timezone.utc)

    daily_spending = {}

    for transaction in transactions:
        if transaction["type"] != "expense":
            continue

        transaction_date = transaction["transaction_date"]

        if (
            transaction_date.year == current_date.year
            and transaction_date.month == current_date.month
        ):
            day = transaction_date.strftime("%Y-%m-%d")

            daily_spending[day] = (
                daily_spending.get(day, 0)
                + transaction["amount"]
            )

    return [
        {
            "date": day,
            "expenses": amount
        }
        for day, amount in sorted(daily_spending.items())
    ]


@router.get("/category-breakdown")
def get_category_breakdown():
    transactions = list(transactions_collection.find())

    current_date = datetime.now(timezone.utc)

    category_totals = {}
    total_expenses = 0

    for transaction in transactions:
        transaction_date = transaction["transaction_date"]

        if (
            transaction["type"] == "expense"
            and transaction_date.year == current_date.year
            and transaction_date.month == current_date.month
        ):
            category = transaction["category"]
            amount = transaction["amount"]

            category_totals[category] = (
                category_totals.get(category, 0) + amount
            )

            total_expenses += amount

    results = []

    for category, amount in category_totals.items():
        percentage = (
            (amount / total_expenses) * 100
            if total_expenses > 0 else 0
        )

        results.append({
            "category": category,
            "total": amount,
            "percentage": round(percentage, 2)
        })

    return sorted(
        results,
        key=lambda item: item["total"],
        reverse=True
    )



@router.get("/monthly-comparison")
def get_monthly_comparison():
    transactions = list(transactions_collection.find())

    current_date = datetime.now(timezone.utc)

    current_year = current_date.year
    current_month = current_date.month

    previous_year = current_year
    previous_month = current_month - 1

    if previous_month == 0:
        previous_month = 12
        previous_year -= 1

    current_totals = {}
    previous_totals = {}

    for transaction in transactions:
        if transaction["type"] != "expense":
            continue

        transaction_date = transaction["transaction_date"]
        category = transaction["category"]
        amount = transaction["amount"]

        if (
            transaction_date.year == current_year
            and transaction_date.month == current_month
        ):
            current_totals[category] = (
                current_totals.get(category, 0) + amount
            )

        elif (
            transaction_date.year == previous_year
            and transaction_date.month == previous_month
        ):
            previous_totals[category] = (
                previous_totals.get(category, 0) + amount
            )

    categories = set(current_totals) | set(previous_totals)

    results = []

    for category in categories:
        current_amount = current_totals.get(category, 0)
        previous_amount = previous_totals.get(category, 0)

        change = current_amount - previous_amount

        percentage_change = (
            (change / previous_amount) * 100
            if previous_amount > 0
            else None
        )

        results.append({
            "category": category,
            "current_month": current_amount,
            "previous_month": previous_amount,
            "change": change,
            "percentage_change": (
                round(percentage_change, 2)
                if percentage_change is not None
                else None
            )
        })

    return sorted(
        results,
        key=lambda item: item["current_month"],
        reverse=True
    )


@router.get("/export-csv")
def export_transactions_csv():
    transactions = list(
        transactions_collection.find().sort(
            "transaction_date", -1
        )
    )

    output = io.StringIO()

    writer = csv.writer(output)

    writer.writerow([
        "Title",
        "Amount",
        "Type",
        "Category",
        "Description",
        "Transaction Date"
    ])

    for transaction in transactions:
        writer.writerow([
            transaction.get("title", ""),
            transaction.get("amount", ""),
            transaction.get("type", ""),
            transaction.get("category", ""),
            transaction.get("description", ""),
            transaction.get("transaction_date", "")
        ])

    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition":
                "attachment; filename=transactions.csv"
        }
    )
