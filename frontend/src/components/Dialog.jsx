import React, { useEffect, useRef } from "react";

export default function Dialog({ title, onClose, children }) {
  const panel = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    panel.current.querySelector("button")?.focus();
    return () => previous?.focus();
  }, []);
  function keyboard(event) {
    if (event.key === "Escape") onClose();
    if (event.key !== "Tab") return;
    const controls = [
      ...panel.current.querySelectorAll('button,input,textarea,select,a[href],[tabindex="0"]'),
    ].filter((element) => !element.disabled && element.getClientRects().length);
    const first = controls[0],
      last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    }
    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  return (
    <div
      className="overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={panel}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={keyboard}
      >
        <button className="close" onClick={onClose} aria-label="Schließen">
          ×
        </button>

        {children}
      </section>
    </div>
  );
}
