from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.quiz_attempt import QuizAttempt
from app.models.result import Result
from app.models.result_answer import ResultAnswer
from app.models.question import Question
from app.models.answer_option import AnswerOption
from app.models.user import User
from app.models.category import Category
from app.schemas.quiz_schema import QuizSubmission

router = APIRouter()


@router.post("/submit")
def submit_quiz(
    quiz: QuizSubmission,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.user_id == quiz.user_id
    ).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    category = db.query(Category).filter(
        Category.category_id == quiz.category_id
    ).first()

    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    try:
        # First question: create a new quiz attempt
        if quiz.attempt_id is None:
            attempt = QuizAttempt(
                user_id=quiz.user_id,
                category_id=quiz.category_id,
                started_at=datetime.now(),
                total_questions=5,
                score=0
            )
            db.add(attempt)
            db.flush()

        else:
            # Following questions: use the existing attempt
            attempt = db.query(QuizAttempt).filter(
                QuizAttempt.attempt_id == quiz.attempt_id,
                QuizAttempt.user_id == quiz.user_id,
                QuizAttempt.category_id == quiz.category_id
            ).with_for_update().first()

            if not attempt:
                raise HTTPException(
                    status_code=404,
                    detail="Quiz attempt not found"
                )

            if attempt.completed_at is not None:
                raise HTTPException(
                    status_code=400,
                    detail="Quiz attempt is already completed"
                )

        if len(quiz.answers) != 1:
            raise HTTPException(
                status_code=400,
                detail="Submit exactly one question at a time"
            )

        answer_data = quiz.answers[0]

        question = db.query(Question).filter(
            Question.question_id == answer_data.question_id,
            Question.category_id == quiz.category_id
        ).first()

        if not question:
            raise HTTPException(
                status_code=404,
                detail="Question not found in this category"
            )

        # Prevent submitting the same question twice
        existing_result = db.query(Result).filter(
            Result.attempt_id == attempt.attempt_id,
            Result.question_id == question.question_id
        ).first()

        if existing_result:
            raise HTTPException(
                status_code=400,
                detail="This question was already answered"
            )

        selected_ids = set(answer_data.selected_answer_ids)

        if len(selected_ids) != len(answer_data.selected_answer_ids):
            raise HTTPException(
                status_code=400,
                detail="Duplicate answer IDs are not allowed"
            )

        selected_answers = db.query(AnswerOption).filter(
            AnswerOption.answer_id.in_(selected_ids),
            AnswerOption.question_id == question.question_id
        ).all() if selected_ids else []

        if len(selected_answers) != len(selected_ids):
            raise HTTPException(
                status_code=400,
                detail="One or more selected answers are invalid"
            )

        correct_answers = db.query(AnswerOption).filter(
            AnswerOption.question_id == question.question_id,
            AnswerOption.is_correct == True
        ).all()

        correct_ids = {
            answer.answer_id for answer in correct_answers
        }

        is_correct = selected_ids == correct_ids

        result = Result(
            attempt_id=attempt.attempt_id,
            question_id=question.question_id,
            is_correct=is_correct
        )

        db.add(result)
        db.flush()

        for selected_answer in selected_answers:
            db.add(
                ResultAnswer(
                    result_id=result.result_id,
                    answer_id=selected_answer.answer_id
                )
            )

        if is_correct:
            attempt.score += 1

        # Count answered questions
        answered_count = db.query(Result).filter(
            Result.attempt_id == attempt.attempt_id
        ).count()

        # Complete after the fifth question
        if answered_count == attempt.total_questions:
            attempt.completed_at = datetime.now()

        db.commit()
        db.refresh(attempt)

        return {
            "message": "Answer checked successfully",
            "attempt_id": attempt.attempt_id,
            "question_id": question.question_id,
            "is_correct": is_correct,
            "correct_answers": [
                {
                    "answer_id": answer.answer_id,
                    "answer_text": answer.answer_text
                }
                for answer in correct_answers
            ],
            "score": attempt.score,
            "answered_questions": answered_count,
            "total_questions": attempt.total_questions,
            "completed": attempt.completed_at is not None
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not save quiz result"
        )



@router.get("/history/{user_id}")
def get_quiz_history(
    user_id: int,
    db: Session = Depends(get_db)
):
    # Check if user exists
    user = db.query(User).filter(
        User.user_id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Get all quiz attempts of this user
    attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == user_id
    ).order_by(
        QuizAttempt.started_at.desc()
    ).all()

    history = []

    for attempt in attempts:

        # Get category name
        category = db.query(Category).filter(
            Category.category_id == attempt.category_id
        ).first()

        # Get results for this attempt
        results = db.query(Result).filter(
            Result.attempt_id == attempt.attempt_id
        ).all()

        question_results = []

        for result in results:

            # Get question text
            question = db.query(Question).filter(
                Question.question_id == result.question_id
            ).first()

            # Get selected answers
            selected_answers = db.query(
                ResultAnswer, AnswerOption
            ).join(
                AnswerOption,
                ResultAnswer.answer_id == AnswerOption.answer_id
            ).filter(
                ResultAnswer.result_id == result.result_id
            ).all()

            question_results.append({
                "question_id": result.question_id,
                "question_text": question.question_text if question else None,
                "is_correct": result.is_correct,
                "ai_feedback": result.ai_feedback,
                "selected_answers": [
                    {
                        "answer_id": answer.answer_id,
                        "answer_text": answer.answer_text
                    }
                    for _, answer in selected_answers
                ]
            })

        history.append({
            "attempt_id": attempt.attempt_id,
            "category_id": attempt.category_id,
            "category_name": category.category_name if category else None,
            "started_at": attempt.started_at,
            "completed_at": attempt.completed_at,
            "score": attempt.score,
            "total_questions": attempt.total_questions,
            "results": question_results
        })

    return {
        "user_id": user_id,
        "username": user.username,
        "quiz_history": history
    }
