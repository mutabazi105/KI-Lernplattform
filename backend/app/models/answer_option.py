from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from app.database.base import Base


class AnswerOption(Base):
    __tablename__ = "answer_option"

    answer_id = Column(Integer, primary_key=True, autoincrement=True)
    question_id = Column(
        Integer,
        ForeignKey("questions.question_id"),
        nullable=False
    )
    answer_text = Column(String(255), nullable=False)
    is_correct = Column(Boolean, nullable=False)