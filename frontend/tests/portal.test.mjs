import test from "node:test";
import assert from "node:assert/strict";
import { courses } from "../src/data/courses.js";
import { reviewStore } from "../src/data/portalStore.js";
const memory = new Map();
globalThis.localStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
};
test("HTML und PHP behalten vollständige Lerntexte und Codebeispiele", () => {
  assert.equal(courses.length, 2);
  assert.deepEqual(
    courses.map((course) => course.id),
    ["html", "php"],
  );
  assert.equal(new Set(courses.map((course) => course.id)).size, 2);
  for (const course of courses) {
    assert(course.lessons.length >= 2);
    for (const lesson of course.lessons) {
      assert(lesson.explanation.length >= 3);
      assert(lesson.mistake.length > 50);
      assert(lesson.exercise.length > 50);
      assert(lesson.solution.length > 50);
    }
  }
});
test("Bewertungen behalten Sterne, Avatar und Text ohne erfundene Einträge", () => {
  memory.clear();
  assert.deepEqual(reviewStore.list(), []);
  const entry = reviewStore.create({
    name: "Alex",
    rating: 4,
    avatar: 2,
    text: "Ein verständlicher Einstieg.",
  });
  assert.equal(reviewStore.list()[0].id, entry.id);
  assert.equal(reviewStore.list()[0].rating, 4);
  assert.equal(reviewStore.list()[0].avatar, 2);
});
