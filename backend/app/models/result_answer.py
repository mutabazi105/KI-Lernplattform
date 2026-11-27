from sqlalchemy import Column, Integer, ForeignKey
from app.database.base import Base


class ResultAnswer(Base):
    __tablename__ = "result_answer"

    result_id = Column(
        Integer,
        ForeignKey("results.result_id"),
        primary_key=True
    )

    answer_id = Column(
        Integer,
        ForeignKey("answer_option.answer_id"),
        primary_key=True
    )