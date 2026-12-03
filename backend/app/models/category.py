
from sqlalchemy import Column, Integer, String
from app.database.base import Base


class Category(Base):
    __tablename__ = "category"

    category_id = Column(Integer, primary_key=True, autoincrement=True)
    category_key = Column(String(100), nullable=False, unique=True)
    category_name = Column(String(100), nullable=False)
    description = Column(String(255), nullable=True)
