
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.question import Question
from app.models.answer_option import AnswerOption

router = APIRouter()


@router.get("/")
def get_questions(
    category_id: int | None = None,
    db: Session = Depends(get_db)
):
    query = db.query(Question)

    if category_id is not None:
        query = query.filter(Question.category_id == category_id)

    questions = query.all()

    results = []

    for question in questions:
        answers = db.query(AnswerOption).filter(
            AnswerOption.question_id == question.question_id
        ).all()

        results.append({
            "question_id": question.question_id,
            "category_id": question.category_id,
            "question_text": question.question_text,
            "difficulty": question.difficulty,
            "answer_options": [
                {
                    "answer_id": answer.answer_id,
                    "answer_text": answer.answer_text
                }
                for answer in answers
            ]
        })

    return results
