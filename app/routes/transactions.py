
from fastapi import APIRouter, HTTPException, Depends

from datetime import datetime, timezone

from app.database import transactions_collection
from app.schemas.transaction import TransactionCreate, TransactionUpdate
from app.utils.auth import get_current_user
router = APIRouter()


@router.post("/")
def create_transaction(
    transaction: TransactionCreate,
    current_user: dict = Depends(get_current_user)
):

    transaction_data = transaction.model_dump()
    transaction_data["user_id"] = str(current_user["_id"])
    transaction_data["created_at"] = datetime.now(timezone.utc)

    result = transactions_collection.insert_one(transaction_data)

    return {
        "message": "Transaction created successfully",
        "transaction_id": str(result.inserted_id)
    }


@router.get("/")
def get_transactions(
    current_user: dict = Depends(get_current_user)
):

    transactions = transactions_collection.find({
    "user_id": str(current_user["_id"])
}).sort(
    "created_at", -1
)

    results = []

    for transaction in transactions:
        transaction["id"] = str(transaction["_id"])
        del transaction["_id"]

        results.append(transaction)

    return results

@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: str,
    current_user: dict = Depends(get_current_user)
):
    from bson import ObjectId
    from bson.errors import InvalidId

    try:
        object_id = ObjectId(transaction_id)
    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid transaction ID"
        )

    result = transactions_collection.delete_one({
    "_id": object_id,
    "user_id": str(current_user["_id"])
})

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    return {
        "message": "Transaction deleted successfully"
    }


@router.put("/{transaction_id}")
def update_transaction(
    transaction_id: str,
    transaction: TransactionUpdate,
    current_user: dict = Depends(get_current_user)
):
    from bson import ObjectId
    from bson.errors import InvalidId

    try:
        object_id = ObjectId(transaction_id)
    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid transaction ID"
        )

    update_data = transaction.model_dump()

    result = transactions_collection.update_one(
    {
        "_id": object_id,
        "user_id": str(current_user["_id"])
    },
    {"$set": update_data}
)

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    return {
        "message": "Transaction updated successfully"
    }