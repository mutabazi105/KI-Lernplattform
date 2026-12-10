
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.category import Category

router = APIRouter()


# Alle Kategorien aus der Datenbank abrufen.
@router.get("/")
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(Category).all()

    return [
        {
            "category_id": category.category_id,
            "category_key": category.category_key,
            "category_name": category.category_name,
            "description": category.description
        }
        for category in categories
    ]
