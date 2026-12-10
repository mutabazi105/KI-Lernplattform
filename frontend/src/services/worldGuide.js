export const guideMessages = [
  "Willkommen bei Lernwerk! Wähle ein Thema, das dich interessiert, und beginne mit den Lerntexten. Im Profil kannst du Quizfragen üben. Im Dashboard siehst du deinen Lernfortschritt. Für beide Bereiche musst du angemeldet sein.",
  "Noch nicht entschieden? Über die Suche kannst du auch direkt dein Wunschthema finden, zum Beispiel HTML oder PHP.",
  "Du kannst ganz in Ruhe anfangen. Öffne einen Lernbereich neben mir und lies zuerst die Grundlagen. Im Profil findest du die Übungen und im Dashboard deinen Lernfortschritt. Beide Bereiche sind nach der Anmeldung zugänglich.",
];
const enabledKey = "lernwerk-guide-enabled",
  voiceKey = "lernwerk-guide-voice";
const isGerman = (voice) => /^de(?:-|$)/i.test(voice.lang);
const knownMale = (voice) =>
  /\b(stefan|conrad|florian|markus|michael|hans|yannick|bernd|martin|dieter|andreas|thomas|david|daniel|philipp|jens|christian|jonas|georg|wolfgang)\b/i.test(
    voice.name,
  );
export function selectGuideVoice(voices, saved) {
  const german = voices.filter(isGerman);
  return (
    german.find((voice) => (voice.voiceURI || voice.name) === saved) ||
    german.find((voice) => knownMale(voice) && voice.localService) ||
    german.find(knownMale)
  );
}
export function createWorldGuide({
  speech,
  Utterance,
  storage,
  onChange,
  onRequest = () => {},
  setTimer = setTimeout,
  clearTimer = clearTimeout,
}) {
  let active = false,
    engaged = false,
    enabled = true,
    stage = 0,
    started = false,
    saved = "",
    timer = null,
    utterance = null,
    token = 0,
    destroyed = false,
    status = "ready",
    caption = "";
  try {
    enabled = storage?.getItem(enabledKey) !== "off";
    saved = storage?.getItem(voiceKey) || "";
  } catch {}
  const voices = () => speech?.getVoices?.().filter(isGerman) || [];
  function publish() {
    if (!destroyed)
      onChange({
        enabled,
        status,
        caption,
        voices: voices(),
        voice:
          selectGuideVoice(voices(), saved)?.voiceURI ||
          selectGuideVoice(voices(), saved)?.name ||
          "",
      });
  }
  function stop() {
    token++;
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
    caption = "";
    status = "ready";
  }
  function say() {
    if (!active || !enabled || engaged || stage >= guideMessages.length || destroyed) return;
    const voice = selectGuideVoice(voices(), saved);
    if (!voice || !Utterance) {
      status = "missing";
      publish();
      return;
    }
    stop();
    onRequest();
    started = true;
    const current = token;
    caption = guideMessages[stage];
    status = "pending";
    publish();
    function failed() {
      if (current !== token || destroyed) return;
      stop();
      status = "blocked";
      publish();
    }
    try {
      utterance = new Utterance(caption);
      utterance.voice = voice;
      utterance.lang = "de-DE";
      utterance.rate = 0.96;
      utterance.pitch = 1;
      utterance.onstart = () => {
        if (current === token) {
          status = "speaking";
          publish();
        }
      };
      utterance.onerror = failed;
      utterance.onend = () => {
        if (current !== token || destroyed) return;
        clearTimer(timer);
        timer = null;
        utterance = null;
        caption = "";
        status = "ready";
        stage++;
        publish();
        if (stage < guideMessages.length)
          timer = setTimer(
            () => {
              timer = null;
              say();
            },
            stage === 1 ? 22000 : 35000,
          );
      };
      timer = setTimer(failed, 35000);
      speech.speak(utterance);
    } catch {
      failed();
    }
  }
  return {
    setActive(value) {
      if (active === value) return;
      stop();
      active = value;
      engaged = false;
      stage = 0;
      started = false;
      publish();
      if (active && enabled) say();
    },
    interact() {
      if (!active) return;
      engaged = true;
      stop();
      publish();
    },
    toggle() {
      stop();
      enabled = !enabled;
      try {
        storage?.setItem(enabledKey, enabled ? "on" : "off");
      } catch {}
      engaged = false;
      stage = 0;
      started = false;
      publish();
      if (enabled) say();
    },
    replay() {
      stop();
      enabled = true;
      engaged = false;
      stage = 0;
      started = false;
      try {
        storage?.setItem(enabledKey, "on");
      } catch {}
      say();
    },
    voicesChanged() {
      publish();
      if (active && enabled && !engaged && !started) say();
    },
    selectVoice(value) {
      if (!voices().some((voice) => (voice.voiceURI || voice.name) === value)) return;
      saved = value;
      try {
        storage?.setItem(voiceKey, value);
      } catch {}
      stop();
      started = false;
      stage = 0;
      engaged = false;
      publish();
      if (enabled) say();
    },
    destroy() {
      destroyed = true;
      stop();
    },
  };
}
