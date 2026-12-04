import React, { useEffect, useRef, useState } from "react";
import { createEncouragement } from "../services/encouragement";
import "./encouragement.css";
export function useEncouragement() {
  const [state, setState] = useState({ enabled: true, event: null }),
    controller = useRef(null);
  useEffect(() => {
    let storage;
    try {
      storage = window.localStorage;
    } catch {}
    const player = createEncouragement({
      storage,
      speech: window.speechSynthesis,
      Utterance: window.SpeechSynthesisUtterance,
      onChange: setState,
      onRequest: () => window.dispatchEvent(new Event("lernwerk:encouragement-start")),
    });
    controller.current = player;
    setState({ enabled: player.enabled, event: null });
    const warmVoices = () => window.speechSynthesis?.getVoices();
    warmVoices();
    window.speechSynthesis?.addEventListener("voiceschanged", warmVoices);
    const interrupt = () => player.stop();
    window.addEventListener("lernwerk:guide-start", interrupt);
    const hide = () => {
      if (document.hidden) player.stop();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      controller.current = null;
      player.destroy();
      window.removeEventListener("lernwerk:guide-start", interrupt);
      window.speechSynthesis?.removeEventListener("voiceschanged", warmVoices);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  return {
    ...state,
    celebrate: (options) => controller.current?.celebrate(options),
    stop: () => controller.current?.stop(),
    toggle: () => controller.current?.toggle(),
  };
}
function Confetti({ eventId }) {
  const canvas = useRef(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const surface = canvas.current,
      context = surface?.getContext("2d");
    if (!context) return;
    const colors = ["#35d4e7", "#176d8f", "#b4e8f4", "#d6e4ed", "#ffffff"];
    let width = innerWidth,
      height = innerHeight,
      frame = 0,
      last = 0,
      elapsed = 0;
    const pieces = Array.from({ length: width < 600 ? 75 : 140 }, () => ({
      x: Math.random(),
      y: -Math.random() * 0.8,
      speed: 0.17 + Math.random() * 0.18,
      drift: (Math.random() - 0.5) * 0.09,
      angle: Math.random() * 6.28,
      spin: (Math.random() - 0.5) * 7,
      size: 5 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    const resize = () => {
      width = innerWidth;
      height = innerHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      surface.width = width * ratio;
      surface.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const stop = () => {
      cancelAnimationFrame(frame);
      context.clearRect(0, 0, width, height);
    };
    function draw(time) {
      if (!last) last = time;
      const delta = Math.min((time - last) / 1000, 0.05);
      last = time;
      elapsed += delta;
      context.clearRect(0, 0, width, height);
      context.globalAlpha = Math.min(1, (5.4 - elapsed) / 0.7);
      for (const piece of pieces) {
        piece.y += piece.speed * delta;
        piece.x += piece.drift * delta;
        piece.angle += piece.spin * delta;
        context.save();
        context.translate(piece.x * width, piece.y * height);
        context.rotate(piece.angle);
        context.fillStyle = piece.color;
        context.fillRect(-piece.size / 2, -piece.size / 3, piece.size, piece.size * 0.65);
        context.restore();
      }
      if (elapsed < 5.4) frame = requestAnimationFrame(draw);
      else stop();
    }
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    media.addEventListener("change", stop);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      media.removeEventListener("change", stop);
    };
  }, [eventId]);
  return <canvas className="encouragement-confetti" ref={canvas} aria-hidden="true" />;
}
export default function Encouragement({ event, onClose }) {
  if (!event) return null;
  return (
    <>
      <Confetti eventId={event.id} />
      <div className="encouragement-celebration">
        <img
          key={event.id}
          className="encouragement-robot"
          src={`${import.meta.env.BASE_URL}celebration/robot-clapping.gif?erfolg=${event.id}`}
          width="315"
          height="311"
          alt=""
          aria-hidden="true"
          draggable="false"
        />
        <aside className="encouragement-toast" aria-label="Ermutigung">
          <div role="status" aria-live="polite" aria-atomic="true">
            <span className="eyebrow">GUT GEMACHT</span>
            <p>{event.text}</p>
          </div>
          {event.sound === "unavailable" && (
            <small>Sprachausgabe derzeit nicht verfügbar – lies die Ermutigung hier.</small>
          )}
          <button type="button" onClick={onClose} aria-label="Ermutigung schließen">
            ×
          </button>
        </aside>
      </div>
    </>
  );
}
