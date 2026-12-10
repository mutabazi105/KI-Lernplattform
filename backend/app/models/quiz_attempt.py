
from datetime import datetime

from sqlalchemy import Integer, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    attempt_id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("user.user_id"), nullable=False
    )

    category_id: Mapped[int] = mapped_column(
        ForeignKey("category.category_id"), nullable=False
    )

    started_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime, nullable=True
    )

    score: Mapped[int | None] = mapped_column(
        Integer, nullable=True
    )

    total_questions: Mapped[int] = mapped_column(
        Integer, nullable=False
    )
