import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { learningAreas } from "../data/learningAreas";
import LessonContent from "../components/LessonContent";

export function AnswerFeedback({ feedback, question, selected }) {
  const [ai, setAi] = useState({ loading: false, text: "", error: "" }),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    setAi({ loading: false, text: "", error: "" });
    if (feedback && retry === 0) return;
    const controller = new AbortController();
    if (!question.aiCorrectAnswers?.length) {
      setAi({
        loading: false,
        text: "",
        error:
          "Für diese Antwort ist noch keine KI-Erklärung verfügbar. Bitte versuche es später erneut.",
      });
      return;
    }
    setAi({ loading: true, text: "", error: "" });
    api
      .feedback(
        {
          question: question.q,
          correctAnswers: question.aiCorrectAnswers,
          userAnswers: selected.map((i) => question.a[i]),
          isCorrect: question.ok,
        },
        controller.signal,
      )
      .then((text) => {
        if (!controller.signal.aborted) setAi({ loading: false, text, error: "" });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setAi({ loading: false, text: "", error: error.message });
      });
    return () => controller.abort();
  }, [question.id, feedback, retry]);
  const explanation = feedback && retry === 0 ? feedback : ai.text;
  return (
    <section className="ai-feedback" aria-label="Feedback zur Antwort">
      <h4>Feedback zu deiner Antwort</h4>
      {ai.loading && <p role="status">Die KI erklärt deine Antwort …</p>}
      {ai.error && (
        <p className="form-error" role="alert">
          {ai.error}
        </p>
      )}
      {explanation && (
        <p className="ai-answer" role="status">
          {explanation}
        </p>
      )}
      {!ai.loading && (
        <button className="textbutton" onClick={() => setRetry((n) => n + 1)}>
          KI-Erklärung erneut anfordern
        </button>
      )}
    </section>
  );
}

export default function Profile({
  grading,
  user,
  courses,
  course,
  pool,
  step,
  question,
  done,
  selected,
  graded,
  feedback,
  onTopic,
  onStep,
  onSelect,
  onGrade,
  onNext,
  onDashboard,
}) {
  const lesson = course.lessons?.[question?.lesson ?? 0] || course.lessons?.[0];
  return (
    <>
      <section className="workspace-title">
        <span className="eyebrow">DEIN PROFIL · DEIN LERNWEG</span>
        <h1>Hallo {user.name}, was möchtest du lernen?</h1>
        <p>Wähle ein Thema, lies die Erklärung und teste dein Wissen.</p>
      </section>
      <nav className="grouped-topics" aria-label="Lernthemen nach Bereich">
        {learningAreas.map((area) => (
          <section key={area.id}>
            <h2>{area.name}</h2>
            <div className="course-tabs">
              {area.topics
                .map((id) => courses.find((c) => c.id === id))
                .filter(Boolean)
                .map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onTopic(item.id)}
                    aria-current={course.id === item.id ? "page" : undefined}
                  >
                    {item.name}
                  </button>
                ))}
              {!area.topics.length && <small>Weitere Inhalte folgen.</small>}
            </div>
          </section>
        ))}
        {courses
          .filter((c) => !learningAreas.some((a) => a.topics.includes(c.id)))
          .map((c) => (
            <section key={c.id}>
              <h2>{c.name}</h2>
              <div className="course-tabs">
                <button onClick={() => onTopic(c.id)}>{c.name}</button>
              </div>
            </section>
          ))}
      </nav>
      <div className="learning-layout">
        <aside className="lesson-sidebar">
          <h2>{course.name}</h2>
          <ol>
            {pool.map((q, index) => (
              <li key={q.id}>
                <button
                  aria-current={step === index ? "step" : undefined}
                  onClick={() => onStep(index)}
                >
                  <span>{done.includes(q.index) ? "✓" : String(index + 1).padStart(2, "0")}</span>
                  Frage {index + 1}
                  <small>{done.includes(q.index) ? "Bestanden" : "Stufe " + q.level}</small>
                </button>
              </li>
            ))}
          </ol>
          <button className="textbutton" onClick={onDashboard}>
            Fortschritt im Dashboard
          </button>
        </aside>
        <div className="learning-article">
          <span className="eyebrow">
            {course.name} ·{" "}
            {question ? "FRAGE " + (step + 1) + " VON " + pool.length : "LERNINHALT"}
          </span>
          <h2>{lesson?.title || course.name + " · Quiz"}</h2>
          {lesson && <LessonContent lesson={lesson} />}
          {question ? (
            <section className="exercise" aria-labelledby="exercise-title">
              <span className="eyebrow">STUFE {question.level}</span>
              <h3 id="exercise-title">{question.q}</h3>
              <p>Mehrere Antworten können richtig sein.</p>
              <div className="options">
                {question.a.map((answer, index) => (
                  <label className="option" key={question.answerIds[index]}>
                    <input
                      type="checkbox"
                      checked={selected.includes(index)}
                      disabled={graded || grading}
                      onChange={() => onSelect(index)}
                    />
                    {answer}
                  </label>
                ))}
              </div>
              {graded ? (
                <>
                  <div className={"result " + (question.ok ? "good" : "bad")} role="status">
                    <strong>
                      {question.ok ? "Richtig beantwortet" : "Noch nicht richtig beantwortet"}
                    </strong>
                    <small> · Bewertung gespeichert</small>
                  </div>
                  <AnswerFeedback
                    key={question.id}
                    feedback={feedback}
                    question={question}
                    selected={selected}
                  />
                  <div className="exercise-actions">
                    <button className="textbutton" onClick={() => onStep(step)}>
                      Noch einmal üben
                    </button>
                    {step < pool.length - 1 ? (
                      <button className="primary" onClick={onNext}>
                        Nächste Frage
                      </button>
                    ) : (
                      <button className="primary" onClick={onDashboard}>
                        Fortschritt ansehen
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <button
                  className="primary"
                  disabled={!selected.length || grading}
                  onClick={onGrade}
                >
                  {grading ? "Antwort und KI-Feedback werden vorbereitet …" : "Antwort prüfen"}
                </button>
              )}
            </section>
          ) : (
            <section className="access-note">
              <h3>Noch keine Fragen verfügbar</h3>
              <p>Zu diesem Thema sind noch keine Fragen verfügbar.</p>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
