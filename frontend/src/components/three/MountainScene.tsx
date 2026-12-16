"use client";

import { Sky } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { fbm, ridged, smoothstep } from "./noise";
import Snow from "./Snow";

// ── Procedural Himalayan valley ────────────────────────────────────────────
const LEN = 900; // terrain depth (z)
const WID = 520; // terrain width (x)
const Z0 = LEN / 2 - 40; // camera start
const Z1 = -LEN / 2 + 60; // camera end
const WATER = 2.2;

/** Valley centre line the camera flies along. */
const pathX = (z: number) => Math.sin(z * 0.011) * 38 + Math.sin(z * 0.023 + 1.3) * 14;

/** Terrain height at world (x, z). */
export function heightAt(x: number, z: number) {
  const d = Math.abs(x - pathX(z));
  const walls = smoothstep(16, 95, d); // 0 in the valley floor, 1 on the slopes
  const mountains = ridged(x * 0.0075 + 10, z * 0.0075) * 150 + fbm(x * 0.02, z * 0.02) * 18;
  // a lake basin near the start (Dal Lake) and a broad bowl at Pahalgam
  const lake = Math.exp(-Math.pow((z - (Z0 - 70)) / 60, 2)) * 5 + Math.exp(-Math.pow((z - 0) / 40, 2)) * 1.5;
  const floor = 3.4 + fbm(x * 0.03, z * 0.03, 3) * 3 - lake;
  return floor * (1 - walls) + (mountains * walls + 4) * walls;
}

/** z on the journey for progress t ∈ [0,1]. */
const zAt = (t: number) => THREE.MathUtils.lerp(Z0, Z1, t);

export const STOPS = [
  { t: 0.04, name: "Srinagar", sub: "Dal Lake houseboats" },
  { t: 0.27, name: "Gulmarg", sub: "Meadow of flowers · Snow" },
  { t: 0.5, name: "Pahalgam", sub: "Valley of shepherds" },
  { t: 0.72, name: "Sonamarg", sub: "Meadow of gold · Glaciers" },
  { t: 0.95, name: "Ladakh", sub: "Land of high passes" },
];

function Terrain() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(WID, LEN, 260, 440);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
    g.computeVertexNormals();
    const nrm = g.attributes.normal as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const grass = new THREE.Color("#3f7a3a");
    const grassLight = new THREE.Color("#7aa84a");
    const forest = new THREE.Color("#1f4a2e");
    const rock = new THREE.Color("#6b6259");
    const snow = new THREE.Color("#f4f7fb");
    const shore = new THREE.Color("#8a8a5c");
    const desert = new THREE.Color("#b08a5a");
    const desertRock = new THREE.Color("#8a6a4f");
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const slope = 1 - nrm.getY(i);
      const n = fbm(x * 0.05, z * 0.05, 2);
      // the far end (Ladakh) becomes a cold high desert
      const arid = smoothstep(Z1 + 220, Z1 + 40, z);
      if (y < WATER + 0.6) c.copy(shore);
      else if (y < 22) c.copy(grass).lerp(grassLight, 0.5 + n).lerp(desert, arid);
      else if (y < 55) c.copy(forest).lerp(grass, 0.3 + n * 0.5).lerp(desertRock, arid);
      else c.copy(rock).lerp(desertRock, arid * 0.6);
      if (slope > 0.45 && y > 8) c.lerp(rock, smoothstep(0.45, 0.7, slope));
      // Gulmarg is famous for snow — drop the snow line around it
      const gulmarg = Math.exp(-Math.pow((z - zAt(0.27) + 60) / 70, 2));
      const snowLine = 78 + n * 22 + arid * 30 - gulmarg * 70;
      if (y > snowLine && slope < 0.65) c.lerp(snow, smoothstep(snowLine, snowLine + 12, y));
      if (gulmarg > 0.35 && y > WATER + 0.6) c.lerp(snow, Math.min(0.85, (gulmarg - 0.35) * 1.6 * (0.7 + n)));
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.92} metalness={0} flatShading />
    </mesh>
  );
}

function Water() {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (mat.current) mat.current.opacity = 0.82 + Math.sin(clock.elapsedTime) * 0.03;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, WATER, 0]}>
      <planeGeometry args={[WID, LEN]} />
      <meshStandardMaterial ref={mat} color="#2f8f9d" metalness={0.85} roughness={0.12} transparent opacity={0.85} />
    </mesh>
  );
}

/** Tiny shikara/houseboats bobbing on the lake. */
function Boats() {
  const group = useRef<THREE.Group>(null);
  const boats = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const z = Z0 - 50 - i * 9 - Math.random() * 10;
        return { x: pathX(z) + (Math.random() - 0.5) * 30, z, r: Math.random() * Math.PI, big: i % 3 === 0 };
      }),
    [],
  );
  useFrame(({ clock }) => {
    group.current?.children.forEach((b, i) => {
      b.position.y = WATER + 0.25 + Math.sin(clock.elapsedTime * 1.5 + i) * 0.08;
    });
  });
  return (
    <group ref={group}>
      {boats.map((b, i) => (
        <group key={i} position={[b.x, WATER, b.z]} rotation-y={b.r}>
          <mesh castShadow>
            <boxGeometry args={[b.big ? 5 : 3, 0.5, b.big ? 1.4 : 0.8]} />
            <meshStandardMaterial color={b.big ? "#7a4a26" : "#5a3418"} />
          </mesh>
          {b.big && (
            <mesh position={[0, 0.8, 0]}>
              <boxGeometry args={[3.6, 1.1, 1.2]} />
              <meshStandardMaterial color="#e9dcc0" />
            </mesh>
          )}
          {!b.big && (
            <mesh position={[0, 0.55, 0]}>
              <boxGeometry args={[1.2, 0.5, 0.7]} />
              <meshStandardMaterial color="#b3262e" />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

/** Pine forests scattered on the lower slopes (instanced). */
function Pines() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 2200;
  const matrices = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4();
    let tries = 0;
    while (out.length < count && tries < count * 20) {
      tries++;
      const z = (Math.random() - 0.5) * LEN * 0.95;
      const x = pathX(z) + (Math.random() - 0.5) * 220;
      const y = heightAt(x, z);
      const arid = smoothstep(Z1 + 220, Z1 + 40, z);
      if (y < WATER + 1.5 || y > 48 || Math.random() < arid || Math.abs(x - pathX(z)) < 22) continue;
      const s = 0.9 + Math.random() * 1.2;
      m.compose(new THREE.Vector3(x, y + 2.2 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
      out.push(m.clone());
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    matrices.forEach((mx, i) => mesh.setMatrixAt(i, mx));
    mesh.count = matrices.length;
    mesh.instanceMatrix.needsUpdate = true;
  }, [matrices]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} castShadow
    >
      <coneGeometry args={[1.1, 4.6, 6]} />
      <meshStandardMaterial color="#173d25" roughness={1} flatShading />
    </instancedMesh>
  );
}

const markerPos = (t: number) => {
  const z = zAt(t) - 55;
  const x = pathX(z) + 6;
  return new THREE.Vector3(x, Math.max(heightAt(x, z), WATER) + 2, z);
};

/** Glowing location pin. Its HTML label is positioned by <LabelProjector>. */
function Marker({ stop, progress }: { stop: (typeof STOPS)[number]; progress: MotionValue<number> }) {
  const pos = useMemo(() => markerPos(stop.t), [stop.t]);
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime;
    const near = 1 - Math.min(1, Math.abs(progress.get() - stop.t) / 0.12);
    ref.current.scale.setScalar(0.6 + near * 0.8);
  });
  return (
    <group position={pos}>
      <group ref={ref}>
        <mesh position={[0, 5, 0]}>
          <octahedronGeometry args={[1.4, 0]} />
          <meshStandardMaterial color="#d9a94e" emissive="#d9a94e" emissiveIntensity={1.6} metalness={0.6} roughness={0.2} />
        </mesh>
      </group>
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 5]} />
        <meshBasicMaterial color="#f0d49a" transparent opacity={0.7} />
      </mesh>
      <pointLight position={[0, 5, 0]} intensity={60} distance={40} color="#ffcf7a" />
    </group>
  );
}

/** Projects each marker to screen space and moves its DOM label there. */
function LabelProjector({ labels, progress }: { labels: React.RefObject<(HTMLDivElement | null)[]>; progress: MotionValue<number> }) {
  const { camera, size } = useThree();
  const points = useMemo(() => STOPS.map((s) => markerPos(s.t).add(new THREE.Vector3(0, 9, 0))), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    points.forEach((p, i) => {
      const el = labels.current?.[i];
      if (!el) return;
      v.copy(p).project(camera);
      const dist = camera.position.distanceTo(p);
      const visible = v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2 && dist < 420;
      const near = 1 - Math.min(1, Math.abs(progress.get() - STOPS[i].t) / 0.12);
      el.style.opacity = visible ? String(Math.min(1, 0.35 + near * 0.65) * Math.min(1, (420 - dist) / 120)) : "0";
      el.style.transform = `translate(-50%, -100%) translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`;
    });
  });
  return null;
}

/** Flies the camera along the valley according to scroll progress. */
function FlightCamera({ progress }: { progress: MotionValue<number> }) {
  const { camera, pointer } = useThree();
  const smooth = useRef(0);
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    smooth.current += (progress.get() - smooth.current) * 0.06;
    const t = smooth.current;
    const z = zAt(t);
    const x = pathX(z);
    const ground = Math.max(heightAt(x, z), WATER);
    const altitude = 16 + Math.sin(t * Math.PI) * 14;
    camera.position.set(x + pointer.x * 4, ground + altitude + pointer.y * 2, z);
    const za = z - 60;
    look.set(pathX(za), Math.max(heightAt(pathX(za), za), WATER) + 8, za);
    camera.lookAt(look);
  });
  return null;
}

export default function MountainScene({ progress, active, labels }: { progress: MotionValue<number>; active: boolean; labels: React.RefObject<(HTMLDivElement | null)[]> }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      camera={{ fov: 58, near: 0.5, far: 900, position: [0, 30, Z0] }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.Fog("#c9d6dc", 120, 520);
      }}
    >
      <Sky distance={4500} sunPosition={[120, 40, -400]} turbidity={6} rayleigh={1.4} mieCoefficient={0.006} mieDirectionalG={0.85} />
      <hemisphereLight args={["#e8f4ff", "#5a6a3a", 2.2]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[120, 160, -300]} intensity={3.4} color="#ffe2b8" />
      <directionalLight position={[-100, 120, 300]} intensity={1.2} color="#cfe6ff" />
      <FlightCamera progress={progress} />
      <Terrain />
      <Water />
      <Boats />
      <Pines />
      {STOPS.map((s) => (
        <Marker key={s.name} stop={s} progress={progress} />
      ))}
      <LabelProjector labels={labels} progress={progress} />
      <SnowFollower />
    </Canvas>
  );
}

/** Keep the snowfall around the camera as it travels. */
function SnowFollower() {
  const g = useRef<THREE.Group>(null);
  const { camera } = useThree();
  useFrame(() => {
    g.current?.position.set(camera.position.x, camera.position.y - 20, camera.position.z - 20);
  });
  return (
    <group ref={g}>
      <Snow count={1500} area={[80, 40, 60]} size={0.4} speed={1.2} opacity={0.8} />
    </group>
  );
}
