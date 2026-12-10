export const encouragementKey = "lernwerk-encouragement";
export const encouragementPhrases = [
  "Richtig! Gut gemacht. Weiter so!",
  "Stark! Du hast das verstanden. Auf zur nächsten Aufgabe!",
  "Sehr gut! Jeder Schritt bringt dich weiter.",
  "Geschafft! Du machst Fortschritte. Bleib dran!",
];
export function germanVoice(voices) {
  return (
    voices.find((voice) => /^de(?:-|$)/i.test(voice.lang) && voice.localService) ||
    voices.find((voice) => /^de(?:-|$)/i.test(voice.lang))
  );
}
export function createEncouragement({
  storage,
  speech,
  Utterance,
  onChange,
  onRequest = () => {},
  setTimer = setTimeout,
  clearTimer = clearTimeout,
}) {
  let enabled = true,
    sequence = 0,
    phrase = 0,
    timer = null,
    utterance = null,
    destroyed = false;
  try {
    enabled = storage?.getItem(encouragementKey) !== "off";
  } catch {}
  function publish(event = null) {
    if (!destroyed) onChange({ enabled, event });
  }
  function stop() {
    sequence++;
    if (timer !== null) {
      clearTimer(timer);
      timer = null;
    }
    if (utterance) {
      utterance.onstart = utterance.onend = utterance.onerror = null;
      try {
        speech.cancel();
      } catch {}
      utterance = null;
    }
    publish();
  }
  function celebrate({ completed = false } = {}) {
    if (!enabled || destroyed) return;
    stop();
    onRequest();
    const id = sequence;
    const text = completed
      ? "Thema geschafft! Das hast du gut gemacht. Sei stolz auf deinen Fortschritt!"
      : encouragementPhrases[phrase++ % encouragementPhrases.length];
    const event = { id, text, sound: "pending" };
    publish(event);
    timer = setTimer(() => {
      if (id === sequence) stop();
    }, 10000);
    function end(sound) {
      if (id !== sequence || destroyed) return;
      utterance = null;
      clearTimer(timer);
      publish({ ...event, sound });
      timer = setTimer(
        () => {
          if (id === sequence) stop();
        },
        sound === "unavailable" ? 6000 : 1600,
      );
    }
    try {
      const voice = germanVoice(speech?.getVoices?.() || []);
      if (!speech || !Utterance || !voice) {
        end("unavailable");
        return;
      }
      utterance = new Utterance(text);
      utterance.lang = "de-DE";
      utterance.voice = voice;
      utterance.rate = 0.97;
      utterance.pitch = 1;
      utterance.onstart = () => {
        if (id === sequence) publish({ ...event, sound: "speaking" });
      };
      utterance.onend = () => end("finished");
      utterance.onerror = () => end("unavailable");
      // Der Aufruf erfolgt direkt aus der Antwort-Schaltfläche heraus.
      speech.speak(utterance);
    } catch {
      end("unavailable");
    }
  }
  return {
    get enabled() {
      return enabled;
    },
    celebrate,
    stop,
    toggle() {
      stop();
      enabled = !enabled;
      try {
        storage?.setItem(encouragementKey, enabled ? "on" : "off");
      } catch {}
      publish();
    },
    destroy() {
      destroyed = true;
      stop();
    },
  };
}
