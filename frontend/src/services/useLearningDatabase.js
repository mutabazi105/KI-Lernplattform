import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import { normalizeCatalog, normalizeHistory, normalizeSubmission } from "./learningData";
const empty = () => ({ done: [], history: [] });
export default function useLearningDatabase(user, topic, step) {
  const [questions, setQuestions] = useState([]);
  const [progress, setProgress] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [progressError, setProgressError] = useState("");
  const [result, setResult] = useState(null);
  const [grading, setGrading] = useState(false);
  const [reload, setReload] = useState(0);
  const attempt = useRef(null),
    request = useRef(null),
    owner = useRef(user?.email);
  owner.current = user?.email;
  const reset = useCallback(() => {
    request.current?.abort();
    request.current = null;
    setResult(null);
    setGrading(false);
  }, []);
  const refreshProgress = useCallback(
    async (signal, catalog = questions) => {
      if (!user) return;
      if (!Number.isInteger(user.id) || user.id < 1) {
        setProgressError(
          "Dein Lernverlauf ist für dieses Konto derzeit nicht verfügbar. Bitte kontaktiere das Projektteam.",
        );
        return;
      }
      const email = user.email;
      try {
        const data = await api.learning("/api/quiz/history/" + user.id, undefined, signal);
        if (owner.current === email) {
          setProgress(normalizeHistory(data, catalog));
          setProgressError("");
        }
      } catch (error) {
        if (error.name !== "AbortError" && owner.current === email) setProgressError(error.message);
      }
    },
    [user?.id, user?.email, questions],
  );
  useEffect(() => {
    setQuestions([]);
    setProgress(empty());
    setResult(null);
    setError("");
    setProgressError("");
    if (!user) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const signal = controller.signal;
    async function loadQuestions() {
      setLoading(true);
      try {
        const [categories, rows] = await Promise.all([
          api.learning("/api/categories/", undefined, signal),
          api.learning("/api/questions/", undefined, signal),
        ]);
        const catalog = normalizeCatalog(categories, rows);
        if (signal.aborted) return;
        setQuestions(catalog);
        await refreshProgress(signal, catalog);
      } catch (error) {
        if (!signal.aborted) setError(error.message);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    loadQuestions();
    return () => controller.abort();
  }, [user?.email, reload]);
  useEffect(() => {
    reset();
    return () => request.current?.abort();
  }, [topic, step, user?.email, reset]);
  useEffect(() => {
    attempt.current = null;
  }, [topic, user?.email]);
  async function grade(question, selected) {
    if (request.current || result) return;
    if (!Number.isInteger(user?.id) || user.id < 1) {
      setError(
        "Antworten können für dieses Konto derzeit nicht gespeichert werden. Bitte kontaktiere das Projektteam.",
      );
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setGrading(true);
    setError("");
    try {
      const previous = attempt.current;
      const reuse =
        previous &&
        !previous.completed &&
        previous.categoryId === question.categoryId &&
        !previous.answered.has(question.id);
      const body = {
        user_id: user.id,
        category_id: question.categoryId,
        attempt_id: reuse ? previous.id : null,
        answers: [
          {
            question_id: question.id,
            selected_answer_ids: selected.map((index) => question.answerIds[index]),
          },
        ],
      };
      const saved = await api.learning("/api/quiz/submit", body, controller.signal);
      if (controller.signal.aborted) return;
      const answer = normalizeSubmission(saved, question, selected);
      attempt.current = {
        id: answer.attempt_id,
        categoryId: question.categoryId,
        completed: answer.completed,
        answered: new Set([...(reuse ? previous.answered : []), question.id]),
      };
      setResult(answer);
      await refreshProgress(controller.signal);
      return controller.signal.aborted ? null : answer;
    } catch (error) {
      if (!controller.signal.aborted)
        setError("Die Antwort konnte nicht bestätigt werden. " + error.message);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setGrading(false);
      }
    }
  }
  return {
    questions,
    progress,
    loading,
    error,
    progressError,
    result,
    grading,
    grade,
    refreshProgress,
    reset,
    reload: () => setReload((n) => n + 1),
  };
}
