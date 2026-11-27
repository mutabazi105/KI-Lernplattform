from fastapi import APIRouter, HTTPException
from app.schemas.user_schema import UserRegister
from app.schemas.login_schema import UserLogin
from app.services.auth_service import hash_password, verify_password

router = APIRouter(tags=["Authentication"])

# Temporary storage
mock_users_db = []

@router.post("/register")
def register(user: UserRegister):
    for existing_user in mock_users_db:
        if existing_user["email"] == user.email:
            # GERMAN ERROR MESSAGE
            raise HTTPException(
                status_code=400,
                detail="Diese E-Mail-Adresse ist bereits registriert."
            )

    hashed_password = hash_password(user.password)
    new_user = {
        "username": user.username,
        "email": user.email,
        "hashed_password": hashed_password
    }
    mock_users_db.append(new_user)

    return {
        "message": "Benutzer erfolgreich registriert.",
        "username": user.username,
        "email": user.email
    }

@router.post("/login")
def login(user: UserLogin):
    for existing_user in mock_users_db:
        if existing_user["email"] == user.email:
            if verify_password(user.password, existing_user["hashed_password"]):
                return {
                    "message": "Login erfolgreich.",
                    "email": user.email
                }
            raise HTTPException(
                status_code=401,
                detail="Das Passwort ist falsch."
            )

    raise HTTPException(
        status_code=401,
        detail="Benutzer nicht gefunden."
    )