
from fastapi import APIRouter
from datetime import datetime, timezone

from app.database import (
    transactions_collection,
    savings_goals_collection,
    budgets_collection
)

router = APIRouter()


@router.get("/summary")
def get_dashboard_summary():
    transactions = list(transactions_collection.find())

    current_date = datetime.now(timezone.utc)

    monthly_income = 0
    monthly_expenses = 0
    total_income = 0
    total_expenses = 0

    for transaction in transactions:
        amount = transaction["amount"]
        transaction_date = transaction["transaction_date"]

        if transaction["type"] == "income":
            total_income += amount

            if (
                transaction_date.year == current_date.year
                and transaction_date.month == current_date.month
            ):
                monthly_income += amount

        elif transaction["type"] == "expense":
            total_expenses += amount

            if (
                transaction_date.year == current_date.year
                and transaction_date.month == current_date.month
            ):
                monthly_expenses += amount

    savings_goals = list(savings_goals_collection.find())

    total_savings = sum(
        goal["current_amount"] for goal in savings_goals
    )

    total_balance = (
        total_income - total_expenses - total_savings
    )

    recent_transactions = list(
        transactions_collection.find()
        .sort("transaction_date", -1)
        .limit(5)
    )

    for transaction in recent_transactions:
        transaction["id"] = str(transaction["_id"])
        del transaction["_id"]

    
    spending_by_category = {}

    for transaction in transactions:
        if transaction["type"] == "expense":
            category = transaction["category"]
            amount = transaction["amount"]

            spending_by_category[category] = (
                spending_by_category.get(category, 0) + amount
            )


    
    budgets = list(budgets_collection.find())

    budget_progress = []

    for budget in budgets:
        category = budget["category"]
        budget_limit = budget["amount"]
        budget_month = budget["month"]

        spent = sum(
            transaction["amount"]
            for transaction in transactions
            if (
                transaction["type"] == "expense"
                and transaction["category"] == category
                and transaction["transaction_date"].year == budget_month.year
                and transaction["transaction_date"].month == budget_month.month
            )
        )

        percentage_used = (spent / budget_limit) * 100

        if percentage_used >= 100:
            status = "exceeded"
        elif percentage_used >= 75:
            status = "warning"
        else:
            status = "good"

        budget_progress.append({
            "category": category,
            "budget_limit": budget_limit,
            "spent": spent,
            "remaining": max(budget_limit - spent, 0),
            "percentage_used": round(percentage_used, 2),
            "status": status
        })


    return {
        "total_balance": total_balance,
        "monthly_income": monthly_income,
        "monthly_expenses": monthly_expenses,
        "total_savings": total_savings,
        "recent_transactions": recent_transactions,
        "spending_by_category": spending_by_category,
        "budget_progress": budget_progress
    }

