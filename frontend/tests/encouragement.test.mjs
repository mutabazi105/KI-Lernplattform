import test from "node:test";
import assert from "node:assert/strict";
import {
  createEncouragement,
  encouragementKey,
  germanVoice,
} from "../src/services/encouragement.js";
function fixture({ muted = false, noVoice = false } = {}) {
  let state;
  const spoken = [],
    timers = new Map(),
    store = new Map(muted ? [[encouragementKey, "off"]] : []);
  let next = 0,
    cancelled = 0;
  const speech = {
    getVoices: () =>
      noVoice
        ? []
        : [
            { lang: "en-US", localService: true },
            { lang: "de-DE", localService: true },
          ],
    speak: (item) => spoken.push(item),
    cancel: () => cancelled++,
  };
  const controller = createEncouragement({
    speech,
    Utterance: class {
      constructor(text) {
        this.text = text;
      }
    },
    storage: { getItem: (key) => store.get(key), setItem: (key, value) => store.set(key, value) },
    onChange: (next) => (state = next),
    setTimer: (fn) => {
      timers.set(++next, fn);
      return next;
    },
    clearTimer: (id) => timers.delete(id),
  });
  return {
    controller,
    spoken,
    store,
    timers,
    get state() {
      return state;
    },
    get cancelled() {
      return cancelled;
    },
    finish() {
      const [id, fn] = timers.entries().next().value;
      timers.delete(id);
      fn();
    },
  };
}
test("Ermutigung verwendet denselben deutschen Text für Anzeige und Stimme und endet automatisch", () => {
  const f = fixture();
  f.controller.celebrate();
  assert.equal(f.spoken[0].text, f.state.event.text);
  assert.equal(f.spoken[0].lang, "de-DE");
  f.spoken[0].onstart();
  assert.equal(f.state.event.sound, "speaking");
  f.spoken[0].onend();
  f.finish();
  assert.equal(f.state.event, null);
  assert.equal(f.timers.size, 0);
});
test("Ausschalten stoppt sofort und verhindert weitere Ausgabe; Auswahl wird gespeichert", () => {
  const f = fixture();
  f.controller.celebrate();
  f.controller.toggle();
  assert.equal(f.cancelled, 1);
  assert.equal(f.state.event, null);
  assert.equal(f.store.get(encouragementKey), "off");
  f.controller.celebrate();
  assert.equal(f.spoken.length, 1);
  assert.equal(f.timers.size, 0);
  const muted = fixture({ muted: true });
  muted.controller.celebrate();
  assert.equal(muted.spoken.length, 0);
});
test("Neue Ermutigung ersetzt alte Ausgabe; Abbruch und Aufräumen entfernen Timer", () => {
  const f = fixture();
  f.controller.celebrate();
  const first = f.state.event.text;
  f.controller.celebrate();
  assert.notEqual(f.state.event.text, first);
  assert.equal(f.cancelled, 1);
  assert.equal(f.timers.size, 1);
  f.controller.destroy();
  assert.equal(f.timers.size, 0);
  assert.equal(f.cancelled, 2);
});
test("Ohne deutsche Stimme bleibt der Text sichtbar und verschwindet später", () => {
  const f = fixture({ noVoice: true });
  f.controller.celebrate({ completed: true });
  assert.equal(f.spoken.length, 0);
  assert.match(f.state.event.text, /Thema geschafft/);
  assert.equal(f.state.event.sound, "unavailable");
  f.finish();
  assert.equal(f.state.event, null);
});
test("Deutsche lokale Stimme wird bevorzugt; blockierte Sprachausgabe endet spätestens am Zeitlimit", () => {
  assert.equal(
    germanVoice([
      { lang: "de-DE", localService: false },
      { lang: "de-AT", localService: true },
    ]).lang,
    "de-AT",
  );
  const f = fixture();
  f.controller.celebrate();
  f.finish();
  assert.equal(f.state.event, null);
  assert.equal(f.cancelled, 1);
});
