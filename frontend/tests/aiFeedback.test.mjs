import test from "node:test";
import assert from "node:assert/strict";
import { createApiClient } from "../src/services/api.js";
test("Richtige und falsche Antworten erhalten den tatsächlichen Bewertungskontext für die Team-KI", async () => {
  const calls = [];
  const client = createApiClient({
    authPrefix: "/api/auth",
    fetcher: async (url, options) => {
      calls.push(JSON.parse(options.body));
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ ai_feedback: "Vom Dienst erzeugte Erklärung." }),
      };
    },
  });
  for (const isCorrect of [true, false])
    await client.feedback({
      question: "Testfrage aus Datenbank",
      correctAnswers: ["A"],
      userAnswers: [isCorrect ? "A" : "B"],
      isCorrect,
    });
  assert(calls[0].question_text.includes("richtig."));
  assert(calls[1].question_text.includes("falsch."));
  assert.equal(calls[0].is_correct, true);
  assert.equal(calls[1].is_correct, false);
  assert.equal(calls[1].correct_answer, "A");
});
test("Fehlende Lösung und feste Backend-Ersatztexte werden nicht als KI-Antwort ausgegeben", async () => {
  let calls = 0;
  const client = createApiClient({
    authPrefix: "/api/auth",
    fetcher: async () => {
      calls++;
      return {
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            ai_feedback: "Bitte überprüfe die richtige Antwort in deinen Lernmaterialien.",
          }),
      };
    },
  });
  await assert.rejects(
    client.feedback({ question: "Frage", correctAnswers: [], userAnswers: ["B"] }),
    /Lösung fehlt/,
  );
  assert.equal(calls, 0);
  await assert.rejects(
    client.feedback({ question: "Frage", correctAnswers: ["A"], userAnswers: ["B"] }),
    /keine Erklärung/,
  );
});
