
import React, { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import { learningAreas } from '../data/learningAreas';
import LessonContent from '../components/LessonContent';

export default function Profile({
  access,
  accessStatus,
  onSubscription,
  user,
  courses,
  course,
  pool,
  step,
  question,
  done,
  selected,
  graded,
  questionResult,
  onTopic,
  onStep,
  onSelect,
  onGrade,
  onNext,
  onDashboard
}) {
  const [ai, setAi] = useState({
    loading: false,
    text: '',
    error: ''
  });

  const request = useRef(null);

  const isDatabaseQuestion = Boolean(question.answerIds);

  useEffect(() => {
    setAi({ loading: false, text: '', error: '' });

    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, [question.index, graded, access]);

  const lesson = course.lessons[
    question.lesson ?? step % course.lessons.length
  ];

  const correct = graded && (
    isDatabaseQuestion
      ? questionResult?.is_correct === true
      : question.correct.length === selected.length &&
        question.correct.every(index => selected.includes(index))
  );

  async function explain() {
    if (!access || request.current) return;

    const controller = new AbortController();
    request.current = controller;

    setAi({ loading: true, text: '', error: '' });

    try {
      const correctAnswers = isDatabaseQuestion
        ? (questionResult?.correct_answers || []).map(answer => answer.answer_text)
        : question.correct.map(index => question.a[index]);

      const userAnswers = selected.map(index => question.a[index]);

      const text = await api.feedback({
        question: question.q,
        correctAnswers,
        userAnswers
      }, controller.signal);

      if (request.current === controller) {
        setAi({ loading: false, text, error: '' });
      }
    } catch (error) {
      if (
        error.name !== 'AbortError' &&
        request.current === controller
      ) {
        setAi({
          loading: false,
          text: '',
          error: error.message
        });
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
      }
    }
  }

  const correctAnswerTexts = isDatabaseQuestion
    ? (questionResult?.correct_answers || []).map(answer => answer.answer_text)
    : question.correct.map(index => question.a[index]);

  return (
    <>
      <section className="workspace-title">
        <span className="eyebrow">
          DEIN PROFIL · DEIN LERNWEG
        </span>

        <h1>
          Hallo {user.name}, was möchtest du lernen?
        </h1>

        <p>
          Wähle ein Thema, lies die Erklärung und teste dein Wissen.
        </p>
      </section>

      <nav className="grouped-topics" aria-label="Lernthemen nach Bereich">
        {learningAreas.map(area => (
          <section key={area.id}>
            <h2>{area.name}</h2>

            <div className="course-tabs">
              {area.topics
                .map(id => courses.find(item => item.id === id))
                .map(item => (
                  <button
                    key={item.id}
                    onClick={() => onTopic(item.id)}
                    aria-current={course.id === item.id ? 'page' : undefined}
                  >
                    {item.name}
                  </button>
                ))}
            </div>
          </section>
        ))}
      </nav>

      <div className="learning-layout">
        <aside className="lesson-sidebar">
          <h2>{course.name}</h2>

          <ol>
            {pool.map((q, index) => (
              <li key={q.index}>
                <button
                  aria-current={step === index ? 'step' : undefined}
                  onClick={() => onStep(index)}
                >
                  <span>
                    {done.includes(q.index)
                      ? '✓'
                      : String(index + 1).padStart(2, '0')}
                  </span>

                  Schritt {index + 1}

                  <small>
                    {done.includes(q.index)
                      ? 'Bestanden'
                      : ['', 'Stufe 1 · Grundlagen', 'Stufe 2 · Anwendung', 'Stufe 3 · Transfer'][q.level]}
                  </small>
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
            {course.name} · SCHRITT {step + 1} VON {pool.length}
          </span>

          <h2>{lesson.title}</h2>

          <LessonContent lesson={lesson} />

          {access ? (
            <section className="exercise" aria-labelledby="exercise-title">
              <span className="eyebrow">
                STUFE {question.level} · {['', 'GRUNDLAGEN', 'ANWENDUNG', 'TRANSFER'][question.level]}
              </span>

              <h3 id="exercise-title">{question.q}</h3>

              <p>Mehrere Antworten können richtig sein.</p>

              <div className="options">
                {question.a.map((answer, index) => {
                  const isCorrectOption = isDatabaseQuestion
                    ? questionResult?.correct_answers?.some(
                        item => item.answer_id === question.answerIds[index]
                      )
                    : question.correct.includes(index);

                  return (
                    <label
                      className={
                        'option ' +
                        (graded && isCorrectOption ? 'correct' : '')
                      }
                      key={index}
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(index)}
                        disabled={graded}
                        onChange={() => onSelect(index)}
                      />

                      {answer}
                    </label>
                  );
                })}
              </div>

              {graded ? (
                <div
                  className={'result ' + (correct ? 'good' : 'bad')}
                  role="status"
                >
                  <strong>
                    {correct
                      ? 'Richtig – gut gemacht!'
                      : 'Noch nicht ganz. So funktioniert es:'}
                  </strong>

                  <p>
                    <b>
                      Richtige Antwort
                      {correctAnswerTexts.length > 1 ? 'en' : ''}:
                    </b>{' '}
                    {correctAnswerTexts.join(' · ')}
                  </p>

                  {!isDatabaseQuestion && (
                    <>
                      <p>{question.why}</p>
                      <small>Redaktionelle Erklärung</small>
                    </>
                  )}
                </div>
              ) : (
                <button
                  className="primary"
                  disabled={!selected.length}
                  onClick={onGrade}
                >
                  Antwort prüfen
                </button>
              )}

              {graded && (
                <section className="ai-feedback" aria-label="KI-Erklärung">
                  <button
                    className="textbutton"
                    onClick={explain}
                    disabled={ai.loading}
                  >
                    {ai.loading
                      ? 'Erklärung wird angefordert …'
                      : 'Mit KI erklären lassen'}
                  </button>

                  {ai.loading && (
                    <p role="status">
                      Der Feedback-Dienst verarbeitet deine Antwort.
                    </p>
                  )}

                  {ai.error && (
                    <p className="form-error" role="alert">
                      {ai.error}
                    </p>
                  )}

                  {ai.text && (
                    <>
                      <h4>Antwort des Feedback-Dienstes</h4>

                      <p className="ai-answer" role="status">
                        {ai.text}
                      </p>

                      <small>
                        Bei einer Störung kann das Backend einen allgemeinen Ersatzhinweis liefern.
                      </small>
                    </>
                  )}
                </section>
              )}

              {graded && (
                <div className="exercise-actions">
                  <button
                    className="textbutton"
                    onClick={() => onStep(step)}
                  >
                    Noch einmal üben
                  </button>

                  {step < pool.length - 1 ? (
                    <button className="primary" onClick={onNext}>
                      Nächster Schritt
                    </button>
                  ) : (
                    <button className="primary" onClick={onDashboard}>
                      Fortschritt ansehen
                    </button>
                  )}
                </div>
              )}
            </section>
          ) : (
            <section className="access-note subscription-lock">
              <h3>Dein Lernzugang</h3>

              <p>{accessStatus}</p>

              <p>
                Übungen und KI-Erklärungen sind im ersten Monat kostenlos.
                Danach benötigst du ein Monatsabo. Die Lerntexte kannst du
                weiterhin lesen.
              </p>

              <button className="primary" onClick={onSubscription}>
                Testmonat und Monatsabo ansehen
              </button>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
