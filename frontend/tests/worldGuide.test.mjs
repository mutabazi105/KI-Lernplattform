import test from "node:test";
import assert from "node:assert/strict";
import { createWorldGuide, guideMessages, selectGuideVoice } from "../src/services/worldGuide.js";
const male = { name: "Microsoft Stefan", lang: "de-DE", voiceURI: "Stefan", localService: true };
function fixture({ muted = false, voices = [male] } = {}) {
  const tasks = new Map(),
    spoken = [],
    store = new Map(muted ? [["lernwerk-guide-enabled", "off"]] : []);
  let next = 0,
    state,
    cancelled = 0;
  const speech = {
    getVoices: () => voices,
    speak: (utterance) => spoken.push(utterance),
    cancel: () => cancelled++,
  };
  const guide = createWorldGuide({
    speech,
    Utterance: class {
      constructor(text) {
        this.text = text;
      }
    },
    storage: { getItem: (key) => store.get(key), setItem: (key, value) => store.set(key, value) },
    onChange: (value) => (state = value),
    setTimer: (fn, delay) => {
      tasks.set(++next, { fn, delay });
      return next;
    },
    clearTimer: (id) => tasks.delete(id),
  });
  return {
    guide,
    spoken,
    tasks,
    store,
    get state() {
      return state;
    },
    get cancelled() {
      return cancelled;
    },
    tick() {
      const [id, task] = tasks.entries().next().value;
      tasks.delete(id);
      task.fn();
      return task.delay;
    },
  };
}
test("Eintritt spricht die Einführung; genau zwei Hinweise folgen erst nach Sprachende und Wartezeit", () => {
  const f = fixture();
  f.guide.setActive(true);
  assert.equal(f.spoken[0].text, guideMessages[0]);
  assert.equal(f.spoken[0].voice, male);
  f.spoken[0].onend();
  assert.equal(f.tick(), 22000);
  assert.equal(f.spoken[1].text, guideMessages[1]);
  f.spoken[1].onend();
  assert.equal(f.tick(), 35000);
  assert.equal(f.spoken[2].text, guideMessages[2]);
  f.spoken[2].onend();
  assert.equal(f.tasks.size, 0);
});
test("Interaktion und Verlassen stoppen Sprache und sämtliche Hinweise", () => {
  const f = fixture();
  f.guide.setActive(true);
  f.guide.interact();
  assert.equal(f.cancelled, 1);
  assert.equal(f.tasks.size, 0);
  f.guide.voicesChanged();
  assert.equal(f.spoken.length, 1);
  f.guide.setActive(false);
  f.guide.setActive(true);
  assert.equal(f.spoken.length, 2);
  f.guide.setActive(false);
  assert.equal(f.tasks.size, 0);
});
test("Stummschaltung bleibt gespeichert und Wiedereinschalten startet bewusst neu", () => {
  const f = fixture({ muted: true });
  f.guide.setActive(true);
  assert.equal(f.spoken.length, 0);
  f.guide.toggle();
  assert.equal(f.spoken.length, 1);
  f.guide.toggle();
  assert.equal(f.store.get("lernwerk-guide-enabled"), "off");
  assert.equal(f.tasks.size, 0);
});
test("Keine beliebige weibliche oder fremdsprachige Stimme als männliche Stimme ausgeben", () => {
  const female = { name: "Microsoft Katja", lang: "de-DE", voiceURI: "Katja" };
  assert.equal(selectGuideVoice([female, { name: "David", lang: "en-US" }]), undefined);
  const f = fixture({ voices: [female] });
  f.guide.setActive(true);
  assert.equal(f.state.status, "missing");
  assert.equal(f.spoken.length, 0);
  f.guide.selectVoice("Katja");
  assert.equal(f.spoken.length, 1);
});
test("Blockierte Wiedergabe kann manuell gestartet werden; Aufräumen entfernt Timer", () => {
  const f = fixture();
  f.guide.setActive(true);
  f.spoken[0].onerror();
  assert.equal(f.state.status, "blocked");
  assert.equal(f.tasks.size, 0);
  f.guide.replay();
  assert.equal(f.spoken.length, 2);
  f.guide.destroy();
  assert.equal(f.tasks.size, 0);
});
test("Später geladene Stimmen starten die Einführung nur einmal", () => {
  const voices = [];
  const f = fixture({ voices });
  f.guide.setActive(true);
  voices.push(male);
  f.guide.voicesChanged();
  f.guide.voicesChanged();
  assert.equal(f.spoken.length, 1);
  f.guide.destroy();
});
