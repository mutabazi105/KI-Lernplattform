from datetime import datetime
from typing import Dict, Any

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
from app.services.ai_service import generate_ai_feedback

router = APIRouter()

@router.post("/submit", summary="Quiz-Antwort einreichen")
async def submit_quiz(
    quiz: QuizSubmission,
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    
    # 1. Validierung: Benutzer und Kategorie prüfen
    user = db.query(User).filter(User.user_id == quiz.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Benutzer nicht gefunden.")

    category = db.query(Category).filter(Category.category_id == quiz.category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Kategorie nicht gefunden.")

    try:
        # 2. Quiz-Versuch finden oder erstellen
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
            attempt = db.query(QuizAttempt).filter(
                QuizAttempt.attempt_id == quiz.attempt_id,
                QuizAttempt.user_id == quiz.user_id,
                QuizAttempt.category_id == quiz.category_id
            ).first()

            if not attempt:
                raise HTTPException(status_code=404, detail="Quiz-Versuch nicht gefunden.")
            if attempt.completed_at is not None:
                raise HTTPException(status_code=400, detail="Dieser Quiz-Versuch ist bereits abgeschlossen.")

        # 3. Frage validieren
        if len(quiz.answers) != 1:
            raise HTTPException(status_code=400, detail="Bitte genau eine Frage auf einmal einreichen.")

        answer_data = quiz.answers[0]
        question = db.query(Question).filter(
            Question.question_id == answer_data.question_id,
            Question.category_id == quiz.category_id
        ).first()

        if not question:
            raise HTTPException(status_code=404, detail="Frage nicht in dieser Kategorie gefunden.")

        # 4. Doppelte Beantwortung verhindern
        existing_result = db.query(Result).filter(
            Result.attempt_id == attempt.attempt_id,
            Result.question_id == question.question_id
        ).first()

        if existing_result:
            raise HTTPException(status_code=400, detail="Diese Frage wurde bereits beantwortet.")

        # 5. Antworten validieren
        selected_ids = set(answer_data.selected_answer_ids)
        if len(selected_ids) != len(answer_data.selected_answer_ids):
            raise HTTPException(status_code=400, detail="Doppelte Antwort-IDs sind nicht erlaubt.")

        selected_answers = db.query(AnswerOption).filter(
            AnswerOption.answer_id.in_(selected_ids),
            AnswerOption.question_id == question.question_id
        ).all() if selected_ids else []

        if len(selected_answers) != len(selected_ids):
            raise HTTPException(status_code=400, detail="Eine oder mehrere ausgewählte Antworten sind ungültig.")

        # 6. Korrektheit prüfen
        correct_answers = db.query(AnswerOption).filter(
            AnswerOption.question_id == question.question_id,
            AnswerOption.is_correct == True
        ).all()

        correct_ids = {answer.answer_id for answer in correct_answers}
        is_correct = selected_ids == correct_ids

        # --- 7. KI-FEEDBACK GENERIEREN (für richtige UND falsche Antworten) ---
        ai_feedback_text = ""
        
        try:
            correct_text = ", ".join([str(ans.answer_text) for ans in correct_answers if ans.answer_text])
            user_text = ", ".join([str(ans.answer_text) for ans in selected_answers if ans.answer_text]) if selected_answers else "Keine Antwort ausgewählt"
            
            print(f"\n--- AI DEBUG START ---")
            print(f"Calling AI for Question: {question.question_text}")
            print(f"Is Correct: {is_correct}")

            ai_feedback_text = await generate_ai_feedback(
                question_text=question.question_text,
                correct_answer=correct_text,
                user_answer=user_text,
                is_correct=is_correct
            )
            
            print(f"--- AI DEBUG END ---\n")

        except Exception as ai_err:
            print(f"!!! AI CRASHED: {ai_err}")
            ai_feedback_text = "Die KI konnte gerade kein Feedback generieren. Bitte prüfe die Antwort im Lernmaterial."

        # 8. JETZT erst die Datenbank sperren und das Ergebnis speichern
        if quiz.attempt_id is not None:
            attempt = db.query(QuizAttempt).filter(
                QuizAttempt.attempt_id == attempt.attempt_id
            ).with_for_update().first()

        result = Result(
            attempt_id=attempt.attempt_id,
            question_id=question.question_id,
            is_correct=is_correct,
            ai_feedback=ai_feedback_text
        )
        db.add(result)
        db.flush()

        for selected_answer in selected_answers:
            db.add(ResultAnswer(
                result_id=result.result_id,
                answer_id=selected_answer.answer_id
            ))

        if is_correct:
            attempt.score += 1

        answered_count = db.query(Result).filter(Result.attempt_id == attempt.attempt_id).count()

        if answered_count >= attempt.total_questions:
            attempt.completed_at = datetime.now()

        db.commit()
        db.refresh(attempt)

        return {
            "message": "Antwort erfolgreich geprüft.",
            "attempt_id": attempt.attempt_id,
            "question_id": question.question_id,
            "is_correct": is_correct,
            "ai_feedback": ai_feedback_text,
            "correct_answers": [
                {"answer_id": ans.answer_id, "answer_text": ans.answer_text} 
                for ans in correct_answers
            ],
            "score": attempt.score,
            "answered_questions": answered_count,
            "total_questions": attempt.total_questions,
            "completed": attempt.completed_at is not None
        }

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        print(f"Unerwarteter Datenbank-Fehler: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail="Fehler beim Speichern des Quizergebnisses.")


# ==========================================
# HISTORY ENDPOINT (Wiederhergestellt)
# ==========================================
@router.get("/history/{user_id}", summary="Quiz-Verlauf abrufen")
def get_quiz_history(
    user_id: int,
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """
    Ruft den gesamten Quiz-Verlauf eines Benutzers ab.
    """
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Benutzer nicht gefunden.")

    attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == user_id
    ).order_by(QuizAttempt.started_at.desc()).all()

    history = []

    for attempt in attempts:
        category = db.query(Category).filter(Category.category_id == attempt.category_id).first()
        results = db.query(Result).filter(Result.attempt_id == attempt.attempt_id).all()

        question_results = []

        for result in results:
            question = db.query(Question).filter(Question.question_id == result.question_id).first()
            
            selected_answers = db.query(ResultAnswer, AnswerOption).join(
                AnswerOption, ResultAnswer.answer_id == AnswerOption.answer_id
            ).filter(ResultAnswer.result_id == result.result_id).all()

            question_results.append({
                "question_id": result.question_id,
                "question_text": question.question_text if question else None,
                "is_correct": result.is_correct,
                "ai_feedback": result.ai_feedback,
                "selected_answers": [
                    {"answer_id": ans.answer_id, "answer_text": ans.answer_text}
                    for _, ans in selected_answers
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