from datetime import datetime

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.schemas.user_schema import UserRegister
from app.schemas.login_schema import UserLogin

from app.services.auth_service import (
    hash_password,
    verify_password
)

from app.database.connection import get_db
from app.models.user import User

router = APIRouter(
    tags=["Authentication"]
)


@router.post("/register")
def register(user: UserRegister, db: Session = Depends(get_db)):

    existing_email = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Diese E-Mail-Adresse ist bereits registriert."
        )

    existing_username = db.query(User).filter(
        User.username == user.username
    ).first()

    if existing_username:
        raise HTTPException(
            status_code=400,
            detail="Benutzername bereits vergeben."
        )

    hashed_password = hash_password(user.password)

    new_user = User(
        username=user.username,
        email=user.email,
        password_hash=hashed_password,
        created_at=datetime.now()
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Benutzer erfolgreich registriert.",
        "username": new_user.username,
        "email": new_user.email
    }


@router.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if not existing_user:
        raise HTTPException(
            status_code=401,
            detail="Benutzer nicht gefunden."
        )

    if not verify_password(
        user.password,
        existing_user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Das Passwort ist falsch."
        )

    return {
        "message": "Login erfolgreich.",
        "user_id": existing_user.user_id,
        "username": existing_user.username,
        "email": existing_user.email
    }