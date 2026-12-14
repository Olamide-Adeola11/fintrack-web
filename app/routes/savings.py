
from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId

from app.database import savings_goals_collection
from app.schemas.savings import SavingsGoalCreate, SavingsGoalUpdate
from app.utils.auth import get_current_user

router = APIRouter()


# CREATE - Add a savings goal
@router.post("/")
def create_savings_goal(
    goal: SavingsGoalCreate,
    current_user: dict = Depends(get_current_user)
):
    goal_data = goal.model_dump(mode="json")

    goal_data["user_id"] = str(current_user["_id"])
    goal_data["created_at"] = datetime.now(timezone.utc)

    result = savings_goals_collection.insert_one(goal_data)

    return {
        "message": "Savings goal created successfully",
        "goal_id": str(result.inserted_id),
        "name": goal.name,
        "target_amount": goal.target_amount,
        "current_amount": goal.current_amount
    }


# READ - Retrieve the logged-in user's savings goals
@router.get("/")
def get_savings_goals(
    current_user: dict = Depends(get_current_user)
):
    goals = savings_goals_collection.find({
        "user_id": str(current_user["_id"])
    }).sort("created_at", -1)

    results = []

    for goal in goals:
        goal["id"] = str(goal["_id"])
        del goal["_id"]
        results.append(goal)

    return results


# UPDATE - Update a savings goal owned by the logged-in user
@router.put("/{goal_id}")
def update_savings_goal(
    goal_id: str,
    goal: SavingsGoalUpdate,
    current_user: dict = Depends(get_current_user)
):
    try:
        object_id = ObjectId(goal_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid savings goal ID"
        )

    update_data = goal.model_dump(
        mode="json",
        exclude_unset=True
    )

    result = savings_goals_collection.update_one(
        {
            "_id": object_id,
            "user_id": str(current_user["_id"])
        },
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Savings goal not found"
        )

    return {
        "message": "Savings goal updated successfully"
    }


# DELETE - Delete a savings goal owned by the logged-in user
@router.delete("/{goal_id}")
def delete_savings_goal(
    goal_id: str,
    current_user: dict = Depends(get_current_user)
):
    try:
        object_id = ObjectId(goal_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid savings goal ID"
        )

    result = savings_goals_collection.delete_one({
        "_id": object_id,
        "user_id": str(current_user["_id"])
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Savings goal not found"
        )

    return {
        "message": "Savings goal deleted successfully"
    }
