import * as THREE from "three";

const upperBody = /^(Spine(?:01|02)?|neck|Head|(?:Left|Right)(?:Arm|ForeArm|Hand))\./;
export const motionNames = {
  greeting: "Talk_with_Hands_Open",
  idle: "Idle_12",
  applause: "Clapping_Run",
  strength: "Show_Both_Arm_Muscles",
};

export function prepareClips(clips) {
  return Object.fromEntries(
    Object.entries(motionNames).map(([name, sourceName]) => {
      const source = clips.find((clip) => clip.name === sourceName);
      if (!source) throw new Error(`Animation fehlt: ${sourceName}`);
      const clip =
        name === "applause"
          ? THREE.AnimationUtils.subclip(source.clone(), name, 63, 123, 30)
          : source.clone();
      clip.name = name;
      // Füße und Becken bleiben auch beim Jubeln an ihrem Platz.
      clip.tracks = clip.tracks.filter((track) => upperBody.test(track.name));
      if (!clip.tracks.length) throw new Error(`Leere Animation: ${name}`);
      return [name, clip];
    }),
  );
}

function armClips(scene, idle) {
  const bones = [];
  scene.traverse((object) => {
    if (object.isBone) bones.push(object);
  });
  const rest = bones.map((bone) => bone.quaternion.clone());
  const mixer = new THREE.AnimationMixer(scene);
  mixer.clipAction(idle).play();
  mixer.update(0);
  const base = bones.map((bone) => bone.quaternion.clone());
  function pose(elbow, wrist, twist) {
    bones.forEach((bone, index) => bone.quaternion.copy(base[index]));
    for (const side of ["Left", "Right"]) {
      const sign = side === "Left" ? 1 : -1;
      for (const [name, child, point] of [
        [side + "Arm", side + "ForeArm", elbow],
        [side + "ForeArm", side + "Hand", wrist],
      ]) {
        const bone = scene.getObjectByName(name),
          next = scene.getObjectByName(child);
        scene.updateMatrixWorld(true);
        const origin = bone.getWorldPosition(new THREE.Vector3());
        const direction = next.getWorldPosition(new THREE.Vector3()).sub(origin).normalize();
        const target = new THREE.Vector3(sign * point[0], point[1], point[2])
          .sub(origin)
          .normalize();
        const rotation = new THREE.Quaternion().setFromUnitVectors(direction, target);
        rotation.multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
        bone.quaternion.copy(
          bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(rotation),
        );
      }
      scene.updateMatrixWorld(true);
      const hand = scene.getObjectByName(side + "Hand"),
        forearm = scene.getObjectByName(side + "ForeArm");
      const axis = hand
        .getWorldPosition(new THREE.Vector3())
        .sub(forearm.getWorldPosition(new THREE.Vector3()))
        .normalize();
      const rotation = new THREE.Quaternion()
        .setFromAxisAngle(axis, sign * twist)
        .multiply(hand.getWorldQuaternion(new THREE.Quaternion()));
      hand.quaternion.copy(
        hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(rotation),
      );
    }
    return bones.map((bone) => bone.quaternion.clone());
  }
  const calm = pose([0.2, 1.13, 0.025], [0.215, 0.88, 0.045], Math.PI / 2);
  const welcome = pose([0.25, 1.14, 0.12], [0.31, 1.25, 0.43], 0);
  const inviteLeft = calm.map((rotation, index) =>
    bones[index].name.startsWith("Left") ? welcome[index] : rotation,
  );
  const inviteRight = calm.map((rotation, index) =>
    bones[index].name.startsWith("Right") ? welcome[index] : rotation,
  );
  const flex = pose([0.36, 1.29, 0.025], [0.3, 1.51, 0.1], 0);
  const arms = bones.filter((bone) => /^(Left|Right)(Arm|ForeArm|Hand)$/.test(bone.name));
  function clip(name, times, poses) {
    return new THREE.AnimationClip(
      name,
      times.at(-1),
      arms.map(
        (bone) =>
          new THREE.QuaternionKeyframeTrack(
            bone.name + ".quaternion",
            times,
            poses.flatMap((pose) => pose[bones.indexOf(bone)].toArray()),
          ),
      ),
    );
  }
  const neutral = clip("idle", [0, 6], [calm, calm]);
  neutral.tracks.push(
    ...idle.tracks
      .filter((track) => !/^(Left|Right)/.test(track.name))
      .map((track) => track.clone()),
  );
  mixer.stopAllAction();
  mixer.uncacheRoot(scene);
  bones.forEach((bone, index) => bone.quaternion.copy(rest[index]));
  return {
    invitation: clip(
      "invitation",
      [0, 1.1, 2.1, 3.1, 4.2, 5.2, 6.2],
      [calm, inviteLeft, inviteLeft, calm, inviteRight, inviteRight, calm],
    ),
    idle: neutral,
    greeting: clip("greeting", [0, 1.2, 2.5, 3.5], [calm, welcome, welcome, calm]),
    strength: clip("strength", [0, 1.1, 2.4, 3.5], [calm, flex, flex, calm]),
  };
}

export class RobotMotion {
  constructor(scene, clips, onReveal = () => {}) {
    this.mixer = new THREE.AnimationMixer(scene);
    this.clips = prepareClips(clips);
    Object.assign(this.clips, armClips(scene, this.clips.idle));
    this.onReveal = onReveal;
    this.elapsed = 0;
    this.revealed = false;
    this.invitationNext = true;
    this.queuedCelebration = 0;
    this.mixer.addEventListener(
      "finished",
      (this.finished = () => {
        if (this.phase === "greeting" && this.queuedCelebration) {
          const count = this.queuedCelebration;
          this.queuedCelebration = 0;
          this.phase = "idle";
          this.celebrate(count);
        } else if (this.phase === "applause" && this.showStrength) {
          this.showStrength = false;
          this.play("strength");
        } else this.play("idle");
      }),
    );
    this.play("greeting");
  }
  play(name) {
    const previous = this.current;
    const action = this.mixer.clipAction(this.clips[name]);
    if (previous === action && name === "idle") return;
    action
      .reset()
      .setEffectiveWeight(1)
      .setEffectiveTimeScale(name === "idle" ? 0.7 : name === "applause" ? 0.9 : 1);
    action.setLoop(
      name === "idle" ? THREE.LoopRepeat : THREE.LoopOnce,
      name === "idle" ? Infinity : 1,
    );
    action.clampWhenFinished = name !== "idle";
    action.fadeIn(0.45).play();
    if (previous && previous !== action) previous.fadeOut(0.45);
    this.current = action;
    this.phase = name;
    this.phaseTime = 0;
  }
  celebrate(count) {
    if (this.phase === "greeting") {
      this.queuedCelebration = count;
      return;
    }
    this.showStrength = true;
    this.play("applause");
  }
  update(delta, paused, interacting = false) {
    if (paused) return;
    this.elapsed += delta;
    this.phaseTime += delta;
    this.mixer.update(delta);
    if (this.phase === "idle" && this.phaseTime >= 2.5 && !interacting) {
      this.play(this.invitationNext ? "invitation" : "strength");
      this.invitationNext = !this.invitationNext;
    }
    if (!this.revealed && this.elapsed >= 1.2) {
      this.revealed = true;
      this.onReveal();
    }
  }
  dispose() {
    this.mixer.removeEventListener("finished", this.finished);
    this.mixer.stopAllAction();
  }
}
