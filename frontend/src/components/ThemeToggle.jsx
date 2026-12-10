import React, { useLayoutEffect, useState } from "react";
export function useTheme() {
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem("lernwerk-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
    try {
      localStorage.setItem("lernwerk-theme", mode);
    } catch {}
  }, [mode]);
  return { mode, toggle: () => setMode((value) => (value === "dark" ? "light" : "dark")) };
}
export default function ThemeToggle({ mode, onToggle }) {
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggle}
      aria-label={mode === "dark" ? "Tagmodus einschalten" : "Nachtmodus einschalten"}
      aria-pressed={mode === "dark"}
      title={mode === "dark" ? "Tagmodus" : "Nachtmodus"}
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        {mode === "dark" ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
          </>
        ) : (
          <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
        )}
      </svg>
    </button>
  );
}
