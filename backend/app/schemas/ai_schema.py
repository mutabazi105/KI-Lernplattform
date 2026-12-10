from pydantic import BaseModel


class FeedbackRequest(BaseModel):
    question_text: str
    correct_answer: str
    user_answer: str
    is_correct: bool