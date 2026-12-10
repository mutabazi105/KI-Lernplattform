import React, { useEffect, useRef, useState } from "react";
import { createWorldGuide } from "../services/worldGuide";
import "./world-guide.css";
export function useWorldGuide(active) {
  const [state, setState] = useState({
      enabled: true,
      status: "ready",
      caption: "",
      voices: [],
      voice: "",
    }),
    controller = useRef(null);
  useEffect(() => {
    let storage;
    try {
      storage = window.localStorage;
    } catch {}
    const guide = createWorldGuide({
      speech: window.speechSynthesis,
      Utterance: window.SpeechSynthesisUtterance,
      storage,
      onChange: setState,
      onRequest: () => window.dispatchEvent(new Event("lernwerk:guide-start")),
    });
    controller.current = guide;
    const refresh = () => guide.voicesChanged();
    refresh();
    window.speechSynthesis?.addEventListener("voiceschanged", refresh);
    const interrupt = () => guide.interact();
    window.addEventListener("lernwerk:encouragement-start", interrupt);
    const hidden = () => {
      if (document.hidden) guide.interact();
    };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      controller.current = null;
      guide.destroy();
      window.removeEventListener("lernwerk:encouragement-start", interrupt);
      window.speechSynthesis?.removeEventListener("voiceschanged", refresh);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, []);
  useEffect(() => controller.current?.setActive(active), [active]);
  return {
    ...state,
    interact: () => controller.current?.interact(),
    toggle: () => controller.current?.toggle(),
    replay: () => controller.current?.replay(),
  };
}
export default function WorldGuide({ guide }) {
  return (
    <>
      <div className="guide-controls">
        <button
          type="button"
          className="guide-toggle"
          aria-pressed={guide.enabled}
          onClick={guide.toggle}
          aria-label={guide.enabled ? "Ton ausschalten" : "Ton einschalten"}
          title={guide.enabled ? "Ton ausschalten" : "Ton einschalten"}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M11 5 6 9H3v6h3l5 4Z" />
            {guide.enabled ? (
              <>
                <path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14" />
              </>
            ) : (
              <path d="m16 9 6 6m0-6-6 6" />
            )}
          </svg>
        </button>
        {guide.enabled && guide.status === "blocked" && (
          <button type="button" onClick={guide.replay}>
            Sprachhilfe starten
          </button>
        )}
        {guide.enabled && guide.status === "missing" && (
          <small>
            Keine männliche deutsche Stimme erkannt. Bitte eine deutsche Systemstimme installieren.
          </small>
        )}
      </div>
      {guide.enabled && guide.caption && (
        <div className="guide-caption" role="status" aria-live="polite">
          {guide.caption}
        </div>
      )}
    </>
  );
}
