import httpx

async def generate_ai_feedback(
    question_text: str,
    correct_answer: str,
    user_answer: str
) -> str:  # <-- Added '-> str' here

    prompt = f"""
    Du bist ein hilfreicher Tutor.

    Frage:
    {question_text}

    Richtige Antwort:
    {correct_answer}

    Antwort des Studenten:
    {user_answer}

    Bitte erkläre:

    1. Warum die Antwort falsch ist
    2. Warum die richtige Antwort korrekt ist
    3. Welches Thema wiederholt werden sollte

    Halte dich unter 100 Wörtern.
    """

    try:
        async with httpx.AsyncClient() as client:

            response = await client.post(
                "http://localhost:11434/api/generate",
                json={
                    "model": "llama3.2:3b",
                    "prompt": prompt,
                    "stream": False
                },
                timeout=60.0
            )

            data = response.json()

            return data.get(
                "response",
                "Kein Feedback generiert."
            )

    except Exception:
        return (
            "Bitte überprüfe die richtige Antwort "
            "in deinen Lernmaterialien."
        )