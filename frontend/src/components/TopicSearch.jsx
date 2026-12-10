import React, { useState } from "react";
import { findTopics, areaForTopic } from "../data/learningAreas";
export default function TopicSearch({ courses, onOpen }) {
  const [query, setQuery] = useState(""),
    [expanded, setExpanded] = useState(false);
  const results = query.trim() ? findTopics(courses, query) : [];
  return (
    <section
      className={`topic-search ${expanded ? "search-expanded" : ""}`}
      aria-label="Lernthemen suchen"
    >
      <button
        type="button"
        className="search-toggle"
        aria-label="Themen suchen"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="6" />
          <path d="m15 15 6 6" />
        </svg>
      </button>
      <label htmlFor="topic-search">Was möchtest du lernen?</label>
      <div>
        <input
          id="topic-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Thema suchen …"
          aria-controls="topic-search-results"
        />
        {query && (
          <button type="button" aria-label="Suche leeren" onClick={() => setQuery("")}>
            ×
          </button>
        )}
      </div>
      {query.trim() && (
        <div className="topic-search-results" id="topic-search-results">
          <p role="status">
            {results.length
              ? results.length + " passende Themen"
              : "Keine passenden Themen. Versuche HTML oder PHP."}
          </p>
          {results.map((topic) => (
            <button
              key={topic.id}
              onClick={() => {
                onOpen("topic:" + topic.id);
                setQuery("");
                setExpanded(false);
              }}
            >
              <strong>{topic.name}</strong>
              <small>{areaForTopic(topic.id)?.name} · Lerntext öffnen</small>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
