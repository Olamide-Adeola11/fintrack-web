
from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId

from app.database import budgets_collection
from app.schemas.budget import BudgetCreate, BudgetUpdate
from app.utils.auth import get_current_user

router = APIRouter()


# CREATE - Add a budget
@router.post("/")
def create_budget(
    budget: BudgetCreate,
    current_user: dict = Depends(get_current_user)
):
    budget_data = budget.model_dump(mode="json")

    budget_data["user_id"] = str(current_user["_id"])
    budget_data["created_at"] = datetime.now(timezone.utc)

    result = budgets_collection.insert_one(budget_data)

    return {
        "message": "Budget created successfully",
        "budget_id": str(result.inserted_id),
        "category": budget.category,
        "amount": budget.amount,
        "month": budget.month
    }


# READ - Retrieve the logged-in user's budgets
@router.get("/")
def get_budgets(
    current_user: dict = Depends(get_current_user)
):
    budgets = budgets_collection.find({
        "user_id": str(current_user["_id"])
    }).sort("created_at", -1)

    results = []

    for budget in budgets:
        budget["id"] = str(budget["_id"])
        del budget["_id"]
        results.append(budget)

    return results


# UPDATE - Update a budget owned by the logged-in user
@router.put("/{budget_id}")
def update_budget(
    budget_id: str,
    budget: BudgetUpdate,
    current_user: dict = Depends(get_current_user)
):
    try:
        object_id = ObjectId(budget_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid budget ID"
        )

    update_data = budget.model_dump(
        mode="json",
        exclude_unset=True
    )

    result = budgets_collection.update_one(
        {
            "_id": object_id,
            "user_id": str(current_user["_id"])
        },
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Budget not found"
        )

    return {
        "message": "Budget updated successfully"
    }


# DELETE - Delete a budget owned by the logged-in user
@router.delete("/{budget_id}")
def delete_budget(
    budget_id: str,
    current_user: dict = Depends(get_current_user)
):
    try:
        object_id = ObjectId(budget_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid budget ID"
        )

    result = budgets_collection.delete_one({
        "_id": object_id,
        "user_id": str(current_user["_id"])
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Budget not found"
        )

    return {
        "message": "Budget deleted successfully"
    }
