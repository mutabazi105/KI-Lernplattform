import test from "node:test";
import assert from "node:assert/strict";
import { courses } from "../src/data/courses.js";
import { buildCourseCatalog } from "../src/services/learningData.js";
import { learningAreas, findTopics, dashboardTopics } from "../src/data/learningAreas.js";
import { pagePaths, pageForPath } from "../src/data/pageRoutes.js";
test("Sechs Bereiche bleiben erhalten; alle Unterthemen sind auswählbar", () => {
  assert.deepEqual(
    learningAreas.filter((area) => area.side === "right").map((area) => area.id),
    ["frontend", "backend", "datenbanken"],
  );
  assert.deepEqual(
    learningAreas.filter((area) => area.side === "left").map((area) => area.id),
    ["ui-ux", "ki", "data-science"],
  );
  const ids = learningAreas.flatMap((area) => area.topics);
  assert.equal(new Set(ids).size, 14);
  assert.deepEqual([...ids].sort(), dashboardTopics.map((topic) => topic.id).sort());
  assert.deepEqual(
    courses.map((course) => course.id),
    ["html", "php"],
  );
  for (const area of learningAreas)
    assert.equal(pageForPath(pagePaths["area:" + area.id]), "area:" + area.id);
});
test("Suche findet Titel, Bereiche und Unterthemen ohne Großschreibungsabhängigkeit", () => {
  for (const [query, id] of [
    [" HTML ", "html"],
    ["php", "php"],
    ["Frontend HTML", "html"],
    ["Backend PHP", "php"],
  ])
    assert(
      findTopics(buildCourseCatalog(), query).some((course) => course.id === id),
      query,
    );
  assert.equal(findTopics(courses, "nicht-vorhanden-123").length, 0);
  assert.equal(findTopics(courses, "CSS").length, 0);
  assert.equal(dashboardTopics.length, 14);
  assert.equal(buildCourseCatalog().length, 14);
});
