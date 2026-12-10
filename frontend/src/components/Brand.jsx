import React from "react";
export default function Brand({ onClick }) {
  return (
    <button
      className="brand-link world-brand"
      onClick={onClick}
      aria-label="Lernwerk – zur Willkommensseite"
    >
      <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="17"
          fill="#12334d"
          stroke="#67dfee"
          strokeWidth="1.5"
        />
        <path
          d="M32 19c-7-5-14-5-21-2v28c7-3 14-3 21 2 7-5 14-5 21-2V17c-7-3-14-3-21 2Zm0 0v28"
          fill="none"
          stroke="#b4f5ff"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M17 23c3-1 6-1 9 1m-9 7c3-1 6-1 9 1m12-8c3-2 6-2 9-1m-9 9c3-2 6-2 9-1"
          fill="none"
          stroke="#45dbf1"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span>
        <strong>Lernwerk</strong>
        <small>Programmieren lernen mit KI</small>
      </span>
    </button>
  );
}
