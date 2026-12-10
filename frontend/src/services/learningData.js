import { courses } from "../data/courses.js";
import { dashboardTopics } from "../data/learningAreas.js";
const key = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();
export function normalizeCatalog(categories, rows) {
  if (!Array.isArray(categories) || !Array.isArray(rows))
    throw new Error("Die Fragen konnten nicht geladen werden.");
  const categoriesById = new Map(categories.map((c) => [c.category_id, c]));
  return rows.map((row) => {
    const category = categoriesById.get(row.category_id);
    if (
      !category ||
      !Number.isInteger(row.question_id) ||
      !Array.isArray(row.answer_options) ||
      !row.answer_options.length
    )
      throw new Error("Eine Frage ist noch unvollständig. Bitte kontaktiere das Projektteam.");
    const categoryKeys = [key(category.category_key), key(category.category_name)];
    const topic = dashboardTopics.find(
      (topic) => categoryKeys.includes(key(topic.id)) || categoryKeys.includes(key(topic.name)),
    );
    return {
      id: row.question_id,
      categoryId: row.category_id,
      topic: topic?.name || category.category_name,
      topicId: topic?.id || "category-" + row.category_id,
      q: row.question_text,
      a: row.answer_options.map((a) => a.answer_text),
      answerIds: row.answer_options.map((a) => a.answer_id),
      level:
        { easy: 1, medium: 2, hard: 3, leicht: 1, mittel: 2, schwer: 3 }[key(row.difficulty)] ||
        Number(row.difficulty) ||
        1,
      lesson: row.lesson_index,
    };
  });
}
export function buildCourseCatalog(questions = []) {
  const topics = [...dashboardTopics];
  for (const q of questions)
    if (!topics.some((t) => t.id === q.topicId)) topics.push({ id: q.topicId, name: q.topic });
  return topics.map((topic) => {
    const course = courses.find((course) => course.id === topic.id);
    return { ...topic, ...course, lessons: course?.lessons || [] };
  });
}
export function normalizeHistory(data, questions) {
  if (!Array.isArray(data.quiz_history))
    throw new Error("Dein Lernverlauf konnte nicht vollständig geladen werden.");
  const indices = new Map(questions.map((q, index) => [q.id, index]));
  const history = [];
  for (const attempt of data.quiz_history) {
    for (const result of attempt.results || []) {
      const index = indices.get(result.question_id);
      history.push({
        index,
        questionId: result.question_id,
        topic: questions[index]?.topic || attempt.category_name || "Quiz",
        ok: result.is_correct,
        date: attempt.completed_at || attempt.started_at,
        attemptId: attempt.attempt_id,
      });
    }
  }
  history.sort((a, b) => new Date(a.date) - new Date(b.date));
  const passed = history.filter((item) => item.ok && Number.isInteger(item.index));
  return { history, done: [...new Set(passed.map((item) => item.index))] };
}
export function normalizeSubmission(saved, question, selected) {
  if (!Number.isInteger(saved.attempt_id) || saved.attempt_id < 1)
    throw new Error("Die Bewertung konnte nicht bestätigt werden.");
  // is_correct bewertet die aktuelle Antwort; score ist die Summe des gesamten Versuchs.
  let ok = null;
  if (typeof saved.is_correct === "boolean") ok = saved.is_correct;
  else if (saved.total_questions === 1 && [0, 1].includes(saved.score)) ok = saved.score === 1;
  if (ok === null) throw new Error("Die Bewertung der aktuellen Antwort fehlt.");
  const correctIds = Array.isArray(saved.correct_answers)
    ? saved.correct_answers.map((a) => a.answer_id)
    : saved.correct_answer_ids || [];
  let aiCorrectAnswers = [];
  if (correctIds.length)
    aiCorrectAnswers = question.a.filter((answer, index) =>
      correctIds.includes(question.answerIds[index]),
    );
  else if (ok) aiCorrectAnswers = selected.map((index) => question.a[index]);
  return {
    attempt_id: saved.attempt_id,
    questionId: question.id,
    ok,
    aiCorrectAnswers,
    ai_feedback: typeof saved.ai_feedback === "string" ? saved.ai_feedback : null,
    completed: saved.completed ?? true,
  };
}
