from sqlalchemy import Column, Integer, String, Text, ForeignKey
from app.database.base import Base


class Question(Base):
    __tablename__ = "questions"

    question_id = Column(Integer, primary_key=True, autoincrement=True)
    category_id = Column(
        Integer,
        ForeignKey("category.category_id"),
        nullable=False
    )
    question_text = Column(Text, nullable=False)
    difficulty = Column(String(20), nullable=False)