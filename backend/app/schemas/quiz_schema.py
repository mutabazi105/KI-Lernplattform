
from pydantic import BaseModel
from typing import List


class QuestionAnswer(BaseModel):
    question_id: int
    selected_answer_ids: List[int]


class QuizSubmission(BaseModel):
    user_id: int
    category_id: int
    attempt_id: int | None = None
    answers: List[QuestionAnswer]
