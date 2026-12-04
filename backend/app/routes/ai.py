from fastapi import APIRouter
from app.schemas.ai_schema import FeedbackRequest
from app.services.ai_service import generate_ai_feedback

router = APIRouter(
    tags=["AI"]
)

@router.post("/feedback")
async def feedback(req: FeedbackRequest):

    result = await generate_ai_feedback(
        question_text=req.question_text,
        correct_answer=req.correct_answer,
        user_answer=req.user_answer,
        is_correct=req.is_correct
    )

    return {
        "ai_feedback": result
    }