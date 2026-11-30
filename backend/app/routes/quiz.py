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
    # Check if user exists
    user = db.query(User).filter(
        User.user_id == quiz.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Check if category exists
    category = db.query(Category).filter(
        Category.category_id == quiz.category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

        # Create a new quiz attempt
    attempt = QuizAttempt(
        user_id=quiz.user_id,
        category_id=quiz.category_id,
        started_at=datetime.now(),
        total_questions=len(quiz.answers)
    )

    db.add(attempt)
    db.flush()


        # Process each question and its selected answers

    score = 0

    for answer_data in quiz.answers:

        question = db.query(Question).filter(
            Question.question_id == answer_data.question_id,
            Question.category_id == quiz.category_id
        ).first()

        if not question:
            raise HTTPException(
                status_code=404,
                detail=f"Question {answer_data.question_id} not found in this category"
            )

        selected_answers = db.query(AnswerOption).filter(
            AnswerOption.answer_id.in_(
                answer_data.selected_answer_ids
            ),
            AnswerOption.question_id == question.question_id
        ).all()

        if len(selected_answers) != len(answer_data.selected_answer_ids):
            raise HTTPException(
                status_code=400,
                detail="One or more selected answers are invalid"
            )

                # Get the correct answers from the database
        correct_answer_ids = {
            answer.answer_id
            for answer in db.query(AnswerOption).filter(
                AnswerOption.question_id == question.question_id,
                AnswerOption.is_correct == True
            ).all()
        }

        # Compare selected answers with correct answers
        selected_answer_ids = {
            answer.answer_id for answer in selected_answers
        }

        is_correct = selected_answer_ids == correct_answer_ids

        if is_correct:
            score += 1

        # Save the result
        result = Result(
            attempt_id=attempt.attempt_id,
            question_id=question.question_id,
            is_correct=is_correct
        )

        db.add(result)
        db.flush()

        # Save all selected answers
        for selected_answer in selected_answers:
            db.add(
                ResultAnswer(
                    result_id=result.result_id,
                    answer_id=selected_answer.answer_id
                )
            )

        # Complete the quiz attempt
    attempt.completed_at = datetime.now()
    attempt.score = score

    try:
        db.commit()
        db.refresh(attempt)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not save quiz results"
        )

    return {
        "message": "Quiz submitted successfully",
        "attempt_id": attempt.attempt_id,
        "score": score,
        "total_questions": attempt.total_questions
    }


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
