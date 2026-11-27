from sqlalchemy import Column, Integer, Boolean, Text, ForeignKey
from app.database.base import Base


class Result(Base):
    __tablename__ = "results"

    result_id = Column(Integer, primary_key=True, autoincrement=True)

    attempt_id = Column(
        Integer,
        ForeignKey("quiz_attempts.attempt_id"),
        nullable=False
    )

    question_id = Column(
        Integer,
        ForeignKey("questions.question_id"),
        nullable=False
    )

    is_correct = Column(Boolean, nullable=False)
    ai_feedback = Column(Text, nullable=True)