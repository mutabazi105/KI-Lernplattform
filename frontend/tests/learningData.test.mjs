import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeCatalog,
  normalizeHistory,
  normalizeSubmission,
  buildCourseCatalog,
} from "../src/services/learningData.js";
import { createApiClient } from "../src/services/api.js";
test("Datenbankfragen behalten echte Frage- und Antwort-IDs ohne lokale Lösungen", () => {
  const questions = normalizeCatalog(
    [{ category_id: 20, category_name: "HTML" }],
    [
      {
        question_id: 93,
        category_id: 20,
        question_text: "Nur aus der API",
        difficulty: "medium",
        answer_options: [
          { answer_id: 701, answer_text: "A" },
          { answer_id: 909, answer_text: "B" },
        ],
      },
    ],
  );
  assert.equal(questions[0].id, 93);
  assert.equal(questions[0].topicId, "html");
  assert.deepEqual(questions[0].answerIds, [701, 909]);
  assert.equal("correct" in questions[0], false);
  assert.deepEqual(normalizeCatalog([], []), []);
  const progress = normalizeHistory(
    {
      quiz_history: [
        {
          attempt_id: 8,
          completed_at: "2026-12-02T10:00:00",
          results: [{ question_id: 93, is_correct: true }],
        },
      ],
    },
    questions,
  );
  assert.deepEqual(progress.done, [0]);
  assert.equal(progress.history[0].attemptId, 8);
});
test("Ungültige Katalogdaten führen zu Fehlern statt Beispielaufgaben", () => {
  assert.throws(() => normalizeCatalog({}, []));
  assert.throws(() =>
    normalizeCatalog([], [{ question_id: 4, category_id: 999, answer_options: [] }]),
  );
});
test("Quiz-Anfrage verwendet ausschließlich Backend-IDs und enthält keine lokale Bewertung", async () => {
  const calls = [];
  const api = createApiClient({
    fetcher: async (url, options) => {
      calls.push({ url, options });
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ attempt_id: 7, score: 1 }),
      };
    },
  });
  const body = {
    user_id: 5,
    category_id: 20,
    answers: [{ question_id: 93, selected_answer_ids: [909] }],
  };
  await api.learning("/api/quiz/submit", body);
  assert.deepEqual(JSON.parse(calls[0].options.body), body);
  assert.throws(() => api.learning("/unbekannt", {}));
});

test("HTML-, CSS- und PHP-Fragen bleiben mit ihrem gesamten Lernverlauf erhalten", () => {
  const categories = [
    { category_id: 1, category_name: "HTML" },
    { category_id: 2, category_name: "CSS" },
    { category_id: 3, category_name: "PHP" },
  ];
  const rows = categories.map((c) => ({
    question_id: c.category_id * 10,
    category_id: c.category_id,
    question_text: c.category_name,
    answer_options: [{ answer_id: c.category_id * 100, answer_text: "Aus der API" }],
  }));
  const questions = normalizeCatalog(categories, rows);
  assert.deepEqual(
    questions.map((q) => q.topicId),
    ["html", "css", "php"],
  );
  assert.deepEqual(
    questions.map((q) => q.answerIds),
    [[100], [200], [300]],
  );
  const result = normalizeHistory(
    {
      quiz_history: [
        {
          attempt_id: 1,
          started_at: "2026-12-02",
          results: rows.map((q) => ({ question_id: q.question_id, is_correct: true })),
        },
      ],
    },
    questions,
  );
  assert.deepEqual(result.done, [0, 1, 2]);
  assert.equal(result.history.length, 3);
});

test("Kategorie-Schlüssel verbindet SQL mit MySQL; unbekannte Team-Kategorien werden nicht verworfen", () => {
  const questions = normalizeCatalog(
    [
      { category_id: 4, category_key: "sql", category_name: "SQL" },
      { category_id: 80, category_key: "neu", category_name: "Neues Thema" },
    ],
    [
      { question_id: 1, category_id: 4, answer_options: [{ answer_id: 10, answer_text: "A" }] },
      { question_id: 2, category_id: 80, answer_options: [{ answer_id: 20, answer_text: "B" }] },
    ],
  );
  assert.equal(questions[0].topicId, "sql");
  assert.equal(questions[0].topic, "MySQL");
  const topics = buildCourseCatalog(questions);
  assert(topics.some((t) => t.id === "category-80"));
  assert.equal(topics.find((t) => t.id === "css").lessons.length, 0);
});
test("Kumulativer Score überschreibt niemals die Bewertung der aktuellen Antwort", () => {
  const question = { id: 1, answerIds: [10, 20], a: ["A", "B"] };
  const wrong = normalizeSubmission(
    {
      attempt_id: 7,
      is_correct: false,
      score: 2,
      completed: false,
      correct_answers: [{ answer_id: 10, answer_text: "A" }],
    },
    question,
    [1],
  );
  assert.equal(wrong.ok, false);
  assert.deepEqual(wrong.aiCorrectAnswers, ["A"]);
  assert.equal(wrong.completed, false);
  assert.equal(
    normalizeSubmission(
      {
        attempt_id: 7,
        is_correct: true,
        score: 3,
        completed: true,
        correct_answers: [{ answer_id: 10 }],
      },
      question,
      [0],
    ).ok,
    true,
  );
  assert.throws(() =>
    normalizeSubmission({ attempt_id: 7, score: 2, total_questions: 5 }, question, [0]),
  );
});
test("Historische Ergebnisse bleiben sichtbar, auch wenn eine alte Frage nicht mehr im Katalog steht", () => {
  const progress = normalizeHistory(
    {
      quiz_history: [
        {
          attempt_id: 9,
          category_name: "CSS",
          started_at: "2026-12-03",
          results: [{ question_id: 999, is_correct: true }],
        },
      ],
    },
    [],
  );
  assert.equal(progress.history.length, 1);
  assert.equal(progress.history[0].topic, "CSS");
  assert.deepEqual(progress.done, []);
});

test("Gespeichertes Feedback der Team-API bleibt im Bewertungsergebnis erhalten", () => {
  const question = { id: 1, answerIds: [10, 20], a: ["A", "B"] };
  for (const is_correct of [true, false]) {
    const saved = { attempt_id: 7, is_correct, ai_feedback: "Bereits gespeichertes Feedback" };
    assert.equal(normalizeSubmission(saved, question, [0]).ai_feedback, saved.ai_feedback);
  }
  assert.equal(
    normalizeSubmission({ attempt_id: 7, is_correct: true }, question, [0]).ai_feedback,
    null,
  );
});
