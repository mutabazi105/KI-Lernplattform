from sqlalchemy import Column, Integer, DateTime, ForeignKey
from app.database.base import Base


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    attempt_id = Column(Integer, primary_key=True, autoincrement=True)

    user_id = Column(
        Integer,
        ForeignKey("user.user_id"),
        nullable=False
    )

    category_id = Column(
        Integer,
        ForeignKey("category.category_id"),
        nullable=False
    )

    started_at = Column(DateTime, nullable=False)
    completed_at = Column(DateTime, nullable=True)
    score = Column(Integer, nullable=True)
    total_questions = Column(Integer, nullable=False)