from fastapi import APIRouter, HTTPException

from app.schemas.user_schema import UserRegister
from app.schemas.login_schema import UserLogin

from app.services.auth_service import (
    hash_password,
    verify_password
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

# Temporary storage
# Later replace this with a real database
users = []


@router.post("/register")
def register(user: UserRegister):

    # Check if email already exists
    for existing_user in users:
        if existing_user["email"] == user.email:
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )

    # Hash password
    hashed_password = hash_password(user.password)

    # Create user object
    new_user = {
        "username": user.username,
        "email": user.email,
        "hashed_password": hashed_password
    }

    # Save user
    users.append(new_user)

    return {
        "message": "User registered successfully",
        "username": user.username,
        "email": user.email
    }


@router.post("/login")
def login(user: UserLogin):

    # Find user by email
    for existing_user in users:

        if existing_user["email"] == user.email:

            # Check password
            if verify_password(
                user.password,
                existing_user["hashed_password"]
            ):
                return {
                    "message": "Login successful",
                    "email": user.email
                }

            raise HTTPException(
                status_code=401,
                detail="Invalid password"
            )

    raise HTTPException(
        status_code=401,
        detail="User not found"
    )