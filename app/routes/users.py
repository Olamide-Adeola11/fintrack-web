
import base64
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Depends, UploadFile, File

from app.database import users_collection
from app.schemas.user import UserCreate, UserLogin
from app.utils.security import hash_password, verify_password
from app.utils.auth import create_access_token, get_current_user

router = APIRouter()

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp"
}

MAX_IMAGE_SIZE = 2 * 1024 * 1024


@router.post("/register")
def register_user(user: UserCreate):

    existing_user = users_collection.find_one(
        {"email": user.email}
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    user_data = {
        "name": user.name,
        "email": user.email,
        "password": hash_password(user.password),
        "created_at": datetime.now(timezone.utc)
    }

    result = users_collection.insert_one(user_data)

    return {
        "message": "User registered successfully",
        "user_id": str(result.inserted_id),
        "name": user.name,
        "email": user.email
    }


@router.post("/login")
def login_user(user: UserLogin):

    existing_user = users_collection.find_one(
        {"email": user.email}
    )

    if not existing_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    password_is_valid = verify_password(
        user.password,
        existing_user["password"]
    )

    if not password_is_valid:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={"sub": str(existing_user["_id"])}
    )

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": str(existing_user["_id"]),
        "name": existing_user["name"],
        "email": existing_user["email"],
        "profile_picture": existing_user.get("profile_picture")
    }


@router.get("/me")
def get_my_profile(current_user: dict = Depends(get_current_user)):

    return {
        "name": current_user["name"],
        "email": current_user["email"],
        "user_id": str(current_user["_id"]),
        "profile_picture": current_user.get("profile_picture")
    }


@router.put("/profile-picture")
async def update_profile_picture(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):

    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    image_data = await file.read(MAX_IMAGE_SIZE + 1)

    if len(image_data) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image size must not exceed 2 MB"
        )

    if not image_data:
        raise HTTPException(
            status_code=400,
            detail="Please select an image"
        )

    encoded_image = base64.b64encode(image_data).decode("utf-8")

    profile_picture = (
        f"data:{file.content_type};base64,{encoded_image}"
    )

    users_collection.update_one(
        {"_id": current_user["_id"]},
        {
            "$set": {
                "profile_picture": profile_picture
            }
        }
    )

    return {
        "message": "Profile picture updated successfully",
        "profile_picture": profile_picture
    }
