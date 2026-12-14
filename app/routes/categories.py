from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from bson.errors import InvalidId
from app.database import categories_collection
from app.schemas.category import CategoryCreate
from app.utils.auth import get_current_user
router = APIRouter()


@router.post("/")
def create_category(
    category: CategoryCreate,
    current_user: dict = Depends(get_current_user)
):

    existing_category = categories_collection.find_one({
        "name": category.name,
        "type": category.type,
         "user_id": str(current_user["_id"])
    })
  

    if existing_category:
        raise HTTPException(
            status_code=409,
            detail="Category already exists"
        )

    category_data = category.model_dump()
    category_data["user_id"] = str(current_user["_id"])
    result = categories_collection.insert_one(category_data)

    return {
        "message": "Category created successfully",
        "category_id": str(result.inserted_id),
        "name": category.name,
        "type": category.type
    }

@router.get("/")
def get_categories(
    current_user: dict = Depends(get_current_user)
):

    categories = categories_collection.find({
    "user_id": str(current_user["_id"])
})

    results = []

    for category in categories:
        category["id"] = str(category["_id"])
        del category["_id"]
        results.append(category)

    return results

@router.delete("/{category_id}")
def delete_category(
    category_id: str,
    current_user: dict = Depends(get_current_user)
):

    try:
        object_id = ObjectId(category_id)
    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid category ID"
        )

    result = categories_collection.delete_one({
    "_id": object_id,
    "user_id": str(current_user["_id"])
     })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    return {
        "message": "Category deleted successfully"
    }