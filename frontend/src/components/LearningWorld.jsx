import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";
import WorldGuide, { useWorldGuide } from "./WorldGuide";
import TopicSearch from "./TopicSearch";
import { learningAreas } from "../data/learningAreas";
import { RobotMotion } from "./robotMotion";
import { sceneLayout, targetAtHit } from "./bodyTargets";
import "./learning-world.css";

const modelURL = `${import.meta.env.BASE_URL}models/robot.glb`;
function originalTextureLoader(loader) {
  loader.register((parser) => {
    // Eingebettete Originalbilder über den Bild-Loader laden, damit fehlgeschlagene
    // ImageBitmap-Decodierung die farbige Textur nicht still durch Weiß ersetzt.
    parser.textureLoader = new THREE.TextureLoader(parser.options.manager);
    parser.textureLoader.setCrossOrigin(parser.options.crossOrigin);
    return { name: "LERNWERK_original_textures" };
  });
}

class ModelBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    console.error("Lernwerk model:", error);
  }
  render() {
    return this.state.error ? (
      <div className="world-error" role="alert">
        <strong>Der 3D-Lernbegleiter konnte nicht gestartet werden.</strong>
        <p>Bitte öffne das Projekt über START.bat und lade die Seite neu.</p>
        <button onClick={() => window.location.reload()}>Erneut laden</button>
      </div>
    ) : (
      this.props.children
    );
  }
}

function CameraLayout() {
  const { camera, size, gl } = useThree();
  useLayoutEffect(() => {
    if (!size.width || !size.height) return;
    const layout = sceneLayout(size.width, size.height);
    const world = gl.domElement.closest(".learning-world");
    const heading = world?.querySelector(".world-purpose");
    const safeTop = heading
      ? heading.getBoundingClientRect().bottom - gl.domElement.getBoundingClientRect().top + 8
      : 0;
    // Den freien Raum bis zum unteren Rand nutzen; Kopf und Füße bleiben vollständig sichtbar.
    const foot = Math.min(0.95, layout.foot + 0.085);
    const heightLimit = (1.82 * size.height) / Math.max(1, foot * size.height - safeTop);
    const widthLimit = (0.72 * size.height) / Math.max(1, size.width * 0.52);
    const viewHeight = Math.max(heightLimit, widthLimit);
    const cameraY = (foot - 0.5) * viewHeight;
    camera.left = -size.width / 2;
    camera.right = size.width / 2;
    camera.top = size.height / 2;
    camera.bottom = -size.height / 2;
    camera.zoom = size.height / viewHeight;
    world?.style.setProperty("--robot-ankle-y", foot * size.height - 0.13 * camera.zoom + "px");
    world?.style.setProperty("--robot-ankle-x", 0.25 * camera.zoom + 12 + "px");
    world?.style.setProperty("--robot-text-offset", 0.36 * camera.zoom + "px");
    camera.position.set(0, cameraY, 6);
    camera.lookAt(0, cameraY, 0);
    camera.updateProjectionMatrix();
  }, [camera, gl, size.width, size.height]);
  return null;
}

function FootHalo({ paused }) {
  const ring = useRef();
  const time = useRef(0);
  useFrame((_, delta) => {
    if (!paused) time.current += delta;
    if (ring.current) ring.current.opacity = 0.68 + Math.sin(time.current * 4) * 0.3;
  });
  return (
    <group position={[0, -0.012, -0.18]} scale={[2.36, 0.24, 1]} renderOrder={-1}>
      <mesh renderOrder={-3}>
        <circleGeometry args={[0.255, 64]} />
        <meshBasicMaterial
          color="#173746"
          transparent
          opacity={0.16}
          depthWrite={false}
          depthTest={true}
        />
      </mesh>
      <mesh renderOrder={-2}>
        <ringGeometry args={[0.14, 0.27, 96]} />
        <meshBasicMaterial
          color="#39dce9"
          transparent
          opacity={0.21}
          depthWrite={false}
          depthTest={true}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh renderOrder={-1}>
        <ringGeometry args={[0.207, 0.222, 96]} />
        <meshBasicMaterial
          ref={ring}
          color="#43e5f5"
          transparent
          opacity={0.68}
          depthWrite={false}
          depthTest={true}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function Avatar({ open, hover, paused, reduced, celebration, onPause, onLoaded, onReveal }) {
  const source = useGLTF(modelURL, true, true, originalTextureLoader);
  const { camera, size, gl } = useThree();
  const actor = useMemo(() => {
    const scene = clone(source.scene);
    scene.traverse((object) => {
      if (object.isSkinnedMesh) object.frustumCulled = false;
    });
    scene.updateMatrixWorld(true);
    const bones = Object.fromEntries(
      [
        "Spine",
        "Spine01",
        "Spine02",
        "neck",
        "Head",
        "LeftArm",
        "RightArm",
        "LeftForeArm",
        "RightForeArm",
        "LeftHand",
        "RightHand",
      ].map((name) => [name, scene.getObjectByName(name)]),
    );
    const rest = Object.fromEntries(
      Object.entries(bones)
        .filter(([, bone]) => bone)
        .map(([name, bone]) => [name, bone.quaternion.clone()]),
    );
    return { scene, bones, rest };
  }, [source]);
  const motion = useRef(null);
  const animatedPose = useRef(null);
  const seen = useRef(celebration);
  const weights = useRef({ Left: 0, Right: 0 });
  const lastTarget = useRef(new THREE.Vector3());
  const temp = useMemo(
    () => ({
      start: new THREE.Vector3(),
      direction: new THREE.Vector3(),
      target: new THREE.Vector3(),
      world: new THREE.Quaternion(),
      change: new THREE.Quaternion(),
      parent: new THREE.Quaternion(),
      desired: new THREE.Quaternion(),
    }),
    [],
  );
  useEffect(() => {
    const controller = new RobotMotion(actor.scene, source.animations, onReveal);
    motion.current = controller;
    if (reduced) {
      controller.play("idle");
      controller.mixer.update(0);
      onReveal();
    }
    onLoaded();
    return () => {
      controller.dispose();
      motion.current = null;
      gl.domElement.style.cursor = "";
    };
  }, [actor, source, gl, onLoaded, onReveal]);
  useEffect(() => {
    if (seen.current !== celebration && motion.current) {
      seen.current = celebration;
      motion.current.celebrate(celebration);
    }
  }, [celebration]);
  useEffect(() => {
    if (reduced) onReveal();
  }, [reduced, onReveal]);

  function pointBone(boneName, childName, target, amount, limit) {
    const arm = actor.bones[boneName],
      elbow = actor.bones[childName];
    if (!arm || !elbow || amount < 0.001) return;
    actor.scene.updateMatrixWorld(true);
    arm.getWorldPosition(temp.start);
    elbow.getWorldPosition(temp.direction).sub(temp.start).normalize();
    temp.target.copy(target).sub(temp.start).normalize();
    arm.getWorldQuaternion(temp.world);
    temp.change.setFromUnitVectors(temp.direction, temp.target).multiply(temp.world);
    arm.parent.getWorldQuaternion(temp.parent).invert();
    temp.desired.copy(temp.parent.multiply(temp.change));
    const angle = arm.quaternion.angleTo(temp.desired);
    arm.quaternion.slerp(temp.desired, Math.min(amount, limit / Math.max(angle, 0.0001)));
  }

  useFrame((_, dt) => {
    const controller = motion.current;
    if (!controller) return;
    const delta = Math.min(dt, 0.05);
    if (paused) return;
    // Die Animationspose wiederherstellen, damit sich Zusatzdrehungen nicht aufsummieren.
    if (animatedPose.current)
      for (const [name, rotation] of Object.entries(animatedPose.current))
        actor.bones[name].quaternion.copy(rotation);
    controller.update(delta, false, Boolean(hover?.element?.isConnected));
    animatedPose.current = Object.fromEntries(
      Object.entries(actor.bones)
        .filter(([, bone]) => bone)
        .map(([name, bone]) => [name, bone.quaternion.clone()]),
    );
    for (const name of ["Spine", "Spine01", "Spine02", "neck", "Head"]) {
      const bone = actor.bones[name],
        rest = actor.rest[name];
      if (!bone || !rest) continue;
      const angle = rest.angleTo(bone.quaternion),
        limit = name.startsWith("Spine") ? 0.1 : 0.16;
      if (angle > limit) bone.quaternion.copy(rest.clone().slerp(bone.quaternion, limit / angle));
    }
    const sway =
      controller.phase === "idle" && !hover ? Math.sin(controller.elapsed * 1.15) * 0.045 : 0;
    actor.bones.Spine?.quaternion.multiply(
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), sway),
    );
    actor.bones.Spine01?.quaternion.multiply(
      new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        Math.sin(controller.elapsed * 0.7) * 0.04,
      ),
    );
    const canPoint = controller.phase === "idle" && hover?.element?.isConnected;
    let target = null;
    if (canPoint) {
      const rect = hover.element.getBoundingClientRect();
      target = new THREE.Vector3(
        ((rect.left + rect.width / 2) / size.width) * 2 - 1,
        1 - ((rect.top + rect.height / 2) / size.height) * 2,
        0,
      ).unproject(camera);
      target.z = 0.12;
      lastTarget.current.copy(target);
    }
    for (const side of ["Left", "Right"]) {
      const selected = canPoint && side === (hover.side === "left" ? "Right" : "Left");
      weights.current[side] =
        controller.phase === "idle"
          ? THREE.MathUtils.damp(weights.current[side], selected ? 1 : 0, 5, delta)
          : 0;
      const sign = side === "Left" ? 1 : -1;
      const handTarget = (target || lastTarget.current).clone();
      const elevation = Math.atan2(handTarget.y - 1.16, Math.abs(handTarget.x));
      pointBone(
        side + "Arm",
        side + "ForeArm",
        new THREE.Vector3(sign * 0.25, 1.16 + Math.sin(elevation) * 0.055, 0.1),
        weights.current[side],
        0.36,
      );
      pointBone(side + "ForeArm", side + "Hand", handTarget, weights.current[side], Math.PI);
    }
  });
  function click(event) {
    const target = targetAtHit(event);
    if (!target) return;
    event.stopPropagation();
    if (target === "motion") onPause();
    else open(target);
  }
  return (
    <group>
      <FootHalo paused={paused} />
      <primitive
        object={actor.scene}
        onClick={click}
        onPointerMove={(event) => {
          gl.domElement.style.cursor = targetAtHit(event) ? "pointer" : "";
        }}
        onPointerOut={() => {
          gl.domElement.style.cursor = "";
        }}
      />
    </group>
  );
}

export default function LearningWorld({
  open,
  progress,
  level,
  paused,
  onPause,
  celebration,
  active = true,
  onReady,
  user,
  courses,
  onLogout,
  onWelcome,
  theme,
  onThemeChange,
}) {
  const [revealed, setRevealed] = useState(false),
    [hover, setHover] = useState(null);
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const onLoaded = React.useCallback(() => onReady?.(), [onReady]);
  const onReveal = React.useCallback(() => setRevealed(true), []);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)"),
      change = () => setReduced(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  const guide = useWorldGuide(active && revealed);
  const guideInteraction = (event) => {
    if (event.target.closest?.(".guide-controls")) return;
    if (event.target.closest?.("button,input,select") || event.target.tagName === "CANVAS")
      guide.interact();
  };
  const toggleMotion = () => {
    if (reduced) {
      setReduced(false);
      return;
    }
    onPause();
  };
  const menus = learningAreas;
  const menu = (entries, side) =>
    entries.map(({ id, name: label, symbol }, index) => (
      <button
        key={id}
        className="glass-menu"
        style={{ "--order": index }}
        tabIndex={revealed ? 0 : -1}
        onClick={() => open("area:" + id)}
        onPointerEnter={(event) => setHover({ id, side, element: event.currentTarget })}
        onPointerLeave={() => setHover(null)}
        onFocus={(event) => setHover({ id, side, element: event.currentTarget })}
        onBlur={() => setHover(null)}
      >
        <b className="topic-symbol" aria-hidden="true">
          {symbol}
        </b>
        <span>{label}</span>
      </button>
    ));
  return (
    <div
      onPointerDownCapture={guideInteraction}
      onFocusCapture={guideInteraction}
      className={`learning-world ${revealed ? "menus-ready" : ""} ${paused || reduced ? "motion-off" : ""}`}
      style={{
        visibility: active ? "visible" : "hidden",
        "--luxury": progress / 100,
        backgroundImage: `url(${import.meta.env.BASE_URL}backgrounds/BG.png)`,
      }}
    >
      <header className="world-header">
        <Brand onClick={onWelcome} />
        <TopicSearch courses={courses} onOpen={open} />
        <nav className="header-actions" aria-label="Konto und Informationen">
          <ThemeToggle mode={theme} onToggle={onThemeChange} />
          <span className="user-badge">{user ? user.name : "Gast"}</span>
          {user && <button onClick={onLogout}>Abmelden</button>}
        </nav>
      </header>
      <div className="world-purpose">
        <h1>Programmieren lernen. Mit KI weiterdenken.</h1>
        <p className="world-tagline">Dein Wissen. Deine Zukunft.</p>
      </div>
      <div className="world-side-note note-left">
        <p>Wähle ein Thema und lies die Lerntexte kostenlos – ganz in deinem eigenen Tempo.</p>
      </div>
      <div className="world-side-note note-right">
        <p>
          {user
            ? "Profil: Quizfragen üben. Dashboard: deinen Lernfortschritt ansehen."
            : "Profil: Quizfragen üben. Dashboard: Lernfortschritt ansehen. Beide sind nach der Anmeldung zugänglich – klicke dafür auf „Profil“."}
        </p>
      </div>
      <ModelBoundary>
        <Canvas
          orthographic
          style={{ position: "absolute", inset: 0, zIndex: 2 }}
          dpr={[1, 1.5]}
          camera={{ position: [0, 1, 6], near: 0.1, far: 30, zoom: 200 }}
          gl={{ alpha: true, antialias: true }}
          fallback={
            <div className="world-error">
              Für den 3D-Lernbegleiter wird ein Browser mit WebGL benötigt.
            </div>
          }
        >
          <CameraLayout />
          <ambientLight intensity={1.3} />
          <hemisphereLight args={["#f3fbff", "#617687", 1.7]} />
          <directionalLight position={[2, 4, 5]} intensity={2.5} color="#fff7ec" />
          <directionalLight position={[-3, 2, 3]} intensity={1.8} color="#c0f2ff" />
          <Suspense fallback={null}>
            <Avatar
              open={open}
              hover={hover}
              paused={paused || reduced || !active}
              reduced={reduced}
              celebration={celebration}
              onPause={toggleMotion}
              onLoaded={onLoaded}
              onReveal={onReveal}
            />
          </Suspense>
        </Canvas>
      </ModelBoundary>
      <nav
        aria-label="UI/UX, Künstliche Intelligenz und Data Science"
        className="world-menu left-menu"
        inert={!revealed ? "" : undefined}
      >
        {menu(
          menus.filter((area) => area.side === "left"),
          "left",
        )}
      </nav>
      <nav
        aria-label="Frontend, Backend und Datenbanken"
        className="world-menu right-menu"
        inert={!revealed ? "" : undefined}
      >
        {menu(
          menus.filter((area) => area.side === "right"),
          "right",
        )}
      </nav>
      <div className="body-accessible">
        <button onClick={() => open("dashboard")}>Dashboard öffnen</button>
        <button onClick={() => open("profile")}>Profil öffnen</button>
      </div>
      <WorldGuide guide={guide} />
      <div className="robot-motion-controls">
        <button
          className="motion-control"
          onClick={toggleMotion}
          aria-pressed={paused || reduced}
          aria-label={paused || reduced ? "Bewegung fortsetzen" : "Bewegung pausieren"}
          title={paused || reduced ? "Bewegung fortsetzen" : "Bewegung pausieren"}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            {paused || reduced ? (
              <path d="m8 5 11 7-11 7Z" />
            ) : (
              <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
            )}
          </svg>
        </button>
      </div>
      <footer className="world-footer">
        {user ? (
          <div className="world-progress">
            <span>STUFE {level + 1} / 10</span>
            <strong>{progress}%</strong>
            <progress max="100" value={progress} aria-label="Lernfortschritt" />
          </div>
        ) : null}
      </footer>
    </div>
  );
}
