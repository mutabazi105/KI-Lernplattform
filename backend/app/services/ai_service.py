import httpx
import traceback


async def generate_ai_feedback(
    question_text: str,
    correct_answer: str,
    user_answer: str,
    is_correct: bool
) -> str:

    if is_correct:
        prompt = f"""
        Du bist ein Tutor für Webentwicklung.

        Frage:
        {question_text}

        Richtige Antwort:
        {correct_answer}

        Der Student hat die Frage richtig beantwortet.

        Aufgabe:
        - Erkläre kurz, warum die Antwort korrekt ist.
        - Erkläre kurz das zugrunde liegende Konzept.
        - Gib einen kurzen Lerntipp.

        WICHTIG:
        - Antworte einfach und verständlich.
        - Maximal 3 kurze Sätze.
        - Antworte auf Deutsch.
        """
    else:
        prompt = f"""
        Du bist ein Tutor für Webentwicklung.

        Frage:
        {question_text}

        Richtige Antwort:
        {correct_answer}

        Antwort des Studenten:
        {user_answer}

        Der Student hat die Frage falsch beantwortet.

        Aufgabe:
        - Erkläre kurz, warum die Antwort falsch ist.
        - Erkläre kurz, warum die richtige Antwort korrekt ist.
        - Nenne ein Thema zum Wiederholen.

        WICHTIG:
        - Die richtige Antwort ist immer korrekt.
        - Behaupte niemals, dass die richtige Antwort falsch ist.
        - Antworte einfach und verständlich.
        - Maximal 4 kurze Sätze.
        - Antworte auf Deutsch.
        """

    try:
        async with httpx.AsyncClient() as client:

            response = await client.post(
                "http://localhost:11434/api/generate",
                json={
                    "model": "llama3.2:3b",
                    "prompt": prompt,
                    "stream": False,
                    "options": {
                        "num_predict": 150,
                        "temperature": 0.2
                    }
                },
                timeout=180.0
            )

            response.raise_for_status()

            data = response.json()

            print("OLLAMA RESPONSE:")
            print(data)

            return data.get(
                "response",
                "Kein Feedback generiert."
            )

    except Exception as e:

        print("========== AI ERROR ==========")
        print(type(e))
        print(str(e))
        traceback.print_exc()
        print("=============================")

        return (
            "Bitte überprüfe die richtige Antwort "
            "in deinen Lernmaterialien."
        )