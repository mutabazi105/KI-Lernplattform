import React from "react";
export default function Dashboard({ name, courses, questions, done, history, onLearn }) {
  const percentage = questions.length ? Math.round((done.length / questions.length) * 100) : 0,
    passed = history.filter((item) => item.ok).length,
    accuracy = history.length ? Math.round((passed / history.length) * 100) : 0;
  const daily = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + offset);
    const key = date.toLocaleDateString("de-DE");
    return {
      key,
      label: date.toLocaleDateString("de-DE", { weekday: "short" }),
      count: history.filter((item) => new Date(item.date).toLocaleDateString("de-DE") === key)
        .length,
    };
  });
  const max = Math.max(1, ...daily.map((day) => day.count));
  return (
    <>
      <section className="workspace-title">
        <span className="eyebrow">DEIN DASHBOARD</span>
        <h1>Dein Fortschritt, {name}.</h1>
        <p>Hier siehst du, was du bereits gelernt hast und wo du weitermachen kannst.</p>
      </section>
      <div className="dashboard-metrics">
        <article>
          <span>Bestandene Aufgaben</span>
          <strong>
            {done.length}
            <small> / {questions.length}</small>
          </strong>
        </article>
        <article>
          <span>Gesamtfortschritt</span>
          <strong>{percentage}%</strong>
        </article>
        <article>
          <span>Antwortversuche</span>
          <strong>{history.length}</strong>
        </article>
        <article>
          <span>Richtige Antworten</span>
          <strong>{accuracy}%</strong>
        </article>
      </div>
      <div className="dashboard-grid">
        <section className="dashboard-card">
          <h2>Deine Themen</h2>
          <p>Dein Lernniveau richtet sich nach bestandenen Aufgaben je Thema.</p>
          {courses.map((course) => {
            const indices = questions.flatMap((q, index) =>
                q.topic === course.name ? [index] : [],
              ),
              completed = indices.filter((index) => done.includes(index)).length,
              percent = indices.length ? Math.round((completed / indices.length) * 100) : 0;
            return (
              <article className="topic-progress" key={course.id}>
                <div>
                  <strong>{course.name}</strong>
                  <span>
                    {completed}/{indices.length} ·{" "}
                    {percent === 100
                      ? "Grundlagen bestanden"
                      : completed
                        ? "Im Aufbau"
                        : "Noch nicht begonnen"}
                  </span>
                </div>
                <progress
                  max="100"
                  value={percent}
                  aria-label={`${course.name}: ${percent}% bestanden`}
                />
                <button className="textbutton" onClick={() => onLearn(course.id)}>
                  {completed ? "Weiterlernen" : "Thema beginnen"}
                </button>
              </article>
            );
          })}
        </section>
        <div>
          <section className="dashboard-card">
            <h2>Lernaktivität der letzten 7 Tage</h2>
            <div
              className="activity-chart"
              role="img"
              aria-label={daily.map((day) => `${day.key}: ${day.count} Versuche`).join("; ")}
            >
              {daily.map((day) => (
                <div className="activity-column" key={day.key}>
                  <strong>{day.count}</strong>
                  <div>
                    <i style={{ height: `${(day.count / max) * 100}%` }} />
                  </div>
                  <span>{day.label}</span>
                </div>
              ))}
            </div>
            {!history.length && <p>Noch keine Versuche. Starte dein erstes Thema im Profil.</p>}
          </section>
          <section className="dashboard-card">
            <h2>Zuletzt bearbeitet</h2>
            {history.length ? (
              <ol className="recent-history">
                {history
                  .slice(-6)
                  .reverse()
                  .map((item, index) => (
                    <li key={index}>
                      <strong>{item.topic || questions[item.index]?.topic || "Quiz"}</strong>
                      <span>{item.ok ? "Richtig beantwortet" : "Mit Erklärung wiederholen"}</span>
                      <time>{new Date(item.date).toLocaleString("de-DE")}</time>
                    </li>
                  ))}
              </ol>
            ) : (
              <p>Deine bearbeiteten Aufgaben erscheinen hier.</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
