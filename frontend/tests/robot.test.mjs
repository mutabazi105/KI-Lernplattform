import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RobotMotion, prepareClips } from "../src/components/robotMotion.js";
import { targetAtHit, sceneLayout } from "../src/components/bodyTargets.js";

import { getEvolutionStage } from "../src/data/evolutionStages.js";

// Strukturtests prüfen ohne Texturdekodierung; die Browserprüfung kontrolliert die Materialien.
globalThis.self = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
const bytes = fs.readFileSync(new URL("../public/models/robot.glb", import.meta.url));
const asset = await new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  "",
);
function tick(controller, seconds) {
  for (let t = 0; t < seconds; t += 0.025) controller.update(0.025, false);
}

test("four required clips exist and keep lower-body bones out of the animation", () => {
  const clips = prepareClips(asset.animations);
  assert.deepEqual(Object.keys(clips), ["greeting", "idle", "applause", "strength"]);
  for (const clip of Object.values(clips)) {
    assert(clip.tracks.length > 0);
    assert(!clip.tracks.some((track) => /Hips|Leg|Foot|Toe/.test(track.name)));
  }
});
test("greeting reveals menus, pause freezes time, then idle and celebrations return correctly", () => {
  let reveals = 0;
  const controller = new RobotMotion(clone(asset.scene), asset.animations, () => reveals++);
  assert.equal(controller.phase, "greeting");
  controller.update(0.5, true);
  assert.equal(controller.elapsed, 0);
  assert.equal(reveals, 0);
  tick(controller, 1.3);
  assert.equal(reveals, 1);
  tick(controller, 3);
  assert.equal(controller.phase, "idle");
  controller.celebrate(1);
  assert.equal(controller.phase, "applause");
  tick(controller, controller.clips.applause.duration / 0.9 + 0.15);
  assert.equal(controller.phase, "strength");
  tick(controller, 4);
  assert.equal(controller.phase, "idle");
  controller.celebrate(3);
  tick(controller, controller.clips.applause.duration / 0.9 + 0.15);
  assert.equal(controller.phase, "strength");
  tick(controller, 4);
  assert.equal(controller.phase, "idle");
  assert.equal(reveals, 1);
  controller.dispose();
});
test("new progress during greeting is queued, and feet stay fixed", () => {
  const scene = clone(asset.scene);
  scene.updateMatrixWorld(true);
  const foot = scene.getObjectByName("LeftFoot");
  const before = foot.getWorldPosition(new THREE.Vector3());
  const controller = new RobotMotion(scene, asset.animations);
  controller.celebrate(1);
  assert.equal(controller.phase, "greeting");
  tick(controller, 4.8);
  assert.equal(controller.phase, "applause");
  scene.updateMatrixWorld(true);
  assert(before.distanceTo(foot.getWorldPosition(new THREE.Vector3())) < 1e-5);
  controller.dispose();
});
test("raycasts hit the real chest, Dashboard and Profil mesh surfaces", () => {
  const scene = clone(asset.scene);
  scene.updateMatrixWorld(true);
  let mesh;
  scene.traverse((object) => {
    if (object.isSkinnedMesh) {
      mesh = object;
      mesh.skeleton.update();
    }
  });
  for (const [y, expected] of [
    [1.39, "motion"],
    [1.26, "dashboard"],
    [1.14, "profile"],
  ]) {
    const hit = new THREE.Raycaster(
      new THREE.Vector3(0, y, 2),
      new THREE.Vector3(0, 0, -1),
    ).intersectObject(mesh)[0];
    assert(hit);
    assert.equal(targetAtHit(hit), expected);
  }
});
test("feet remain aligned with the image stage across mobile, tablet and desktop ratios", () => {
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1440, 1000],
    [1920, 1080],
    [2560, 800],
  ]) {
    const layout = sceneLayout(width, height);
    const camera = new THREE.OrthographicCamera(
      -width / 2,
      width / 2,
      height / 2,
      -height / 2,
      0.1,
      30,
    );
    camera.zoom = height / layout.viewHeight;
    camera.position.set(0, layout.cameraY, 6);
    camera.lookAt(0, layout.cameraY, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    const projected = new THREE.Vector3(0, 0, 0).project(camera);
    assert(Math.abs((1 - projected.y) / 2 - layout.foot) < 1e-6);
    assert(layout.foot >= 0.76 && layout.foot <= 0.89);
  }
});
test("Lernfortschritt durchläuft zehn Entwicklungsstufen", () => {
  for (let stage = 1; stage <= 10; stage++) assert.equal(getEvolutionStage(stage * 10).id, stage);
});

test("Einladung und Kraftpose wechseln ohne automatisches Klatschen", () => {
  const controller = new RobotMotion(clone(asset.scene), asset.animations);
  tick(controller, 3.7);
  assert.equal(controller.phase, "idle");
  for (let i = 0; i < 400; i++) controller.update(0.025, false, true);
  assert.equal(controller.phase, "idle");
  controller.update(0.025, false, false);
  assert.equal(controller.phase, "invitation");
  const time = controller.phaseTime;
  controller.update(1, true);
  assert.equal(controller.phaseTime, time);
  tick(controller, 6.5);
  assert.equal(controller.phase, "idle");
  tick(controller, 2.6);
  assert.equal(controller.phase, "strength");
  tick(controller, 4);
  assert.equal(controller.phase, "idle");
  controller.dispose();
});
