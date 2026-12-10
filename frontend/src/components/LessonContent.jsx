import React from "react";
export default function LessonContent({ lesson }) {
  return (
    <section>
      <p>{lesson.text}</p>
      <pre>
        <code>{lesson.code}</code>
      </pre>
      <h4>Schritt für Schritt erklärt</h4>
      <ol className="lesson-explanation">
        {lesson.explanation.map((text, index) => (
          <li key={index}>{text}</li>
        ))}
      </ol>
      <aside className="lesson-warning">
        <strong>Typischer Fehler</strong>
        <p>{lesson.mistake}</p>
      </aside>
      <section className="practice-task">
        <h4>Selbst ausprobieren</h4>
        <p>{lesson.exercise}</p>
        <details>
          <summary>Musterlösung und Erklärung anzeigen</summary>
          <pre>
            <code>{lesson.solution}</code>
          </pre>
        </details>
      </section>
    </section>
  );
}
