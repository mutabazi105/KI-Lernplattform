import React from "react";
import LessonContent from "../components/LessonContent";
export default function LearningArea({ area, courses, user, onLearn }) {
  const topics = area.topics
    .map((id) => courses.find((course) => course.id === id))
    .filter(Boolean);
  return (
    <article className="information-page area-page">
      <span className="eyebrow">LERNBEREICH · GRUNDLAGEN BIS TRANSFER</span>
      <h1>{area.name}</h1>
      <p>{area.description}</p>
      <nav className="area-index" aria-label="Unterthemen">
        {topics.map((topic) => (
          <a key={topic.id} href={"#thema-" + topic.id}>
            {topic.name}
          </a>
        ))}
      </nav>
      <p>Öffne ein Unterthema und übe im Profil mit den verfügbaren Quizfragen.</p>
      {topics.map((topic) => (
        <section className="area-topic" id={"thema-" + topic.id} key={topic.id}>
          <h2>{topic.name}</h2>
          {topic.description && <p>{topic.description}</p>}
          {topic.lessons.map((lesson, index) => (
            <section className="guest-lesson" key={lesson.title}>
              <span className="eyebrow">LEKTION {index + 1}</span>
              <h3>{lesson.title}</h3>
              <LessonContent lesson={lesson} />
            </section>
          ))}
          {topic.source && (
            <p>
              <a href={topic.source} target="_blank" rel="noreferrer">
                Offizielle Dokumentation zu {topic.name}
              </a>
            </p>
          )}
          <button className="primary" onClick={() => onLearn(topic.id)}>
            {user ? "Übungen zu " + topic.name + " öffnen" : "Anmelden und " + topic.name + " üben"}
          </button>
        </section>
      ))}
    </article>
  );
}
