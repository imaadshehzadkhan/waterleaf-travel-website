"use client";

import { Float } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import Snow from "./Snow";

/** Camera that drifts gently with the pointer for depth/parallax. */
function Rig() {
  const { camera, pointer } = useThree();
  useFrame(() => {
    camera.position.x += (pointer.x * 3 - camera.position.x) * 0.03;
    camera.position.y += (6 + pointer.y * 1.5 - camera.position.y) * 0.03;
    camera.lookAt(0, 6, -20);
  });
  return null;
}

/** Glowing bokeh orbs floating in the light. */
function Bokeh({ count = 40 }) {
  const group = useRef<THREE.Group>(null);
  const items = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        p: [(Math.random() - 0.5) * 50, Math.random() * 20, -Math.random() * 30 - 5] as [number, number, number],
        s: 0.1 + Math.random() * 0.35,
        c: Math.random() > 0.6 ? "#f0d49a" : "#a9d8f7",
      })),
    [count],
  );
  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.y = Math.sin(clock.elapsedTime * 0.05) * 0.15;
  });
  return (
    <group ref={group}>
      {items.map((it, i) => (
        <Float key={i} speed={1 + (i % 4) * 0.4} floatIntensity={2} rotationIntensity={0}>
          <mesh position={it.p}>
            <sphereGeometry args={[it.s, 12, 12]} />
            <meshBasicMaterial color={it.c} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

/** A slowly rotating wireframe "leaf" emblem made of light — the WaterLeaf mark in 3D. */
function LeafEmblem({ lite }: { lite: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 2.6);
    s.bezierCurveTo(-1.8, 1, -1.6, -1.4, 0, -2.4);
    s.bezierCurveTo(1.6, -1.4, 1.8, 1, 0, 2.6);
    return s;
  }, []);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 0.4;
    ref.current.position.y = 9 + Math.sin(clock.elapsedTime * 0.8) * 0.4;
  });
  return (
    <group ref={ref} position={[13, 9, -16]}>
      <mesh>
        <extrudeGeometry args={[shape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 4 }]} />
        {lite ? <meshStandardMaterial color="#5fb4f0" roughness={0.2} transparent opacity={0.45} emissive="#0a2a5c" /> : <meshPhysicalMaterial color="#5fb4f0" transmission={0.9} roughness={0.08} thickness={1.2} ior={1.4} transparent opacity={0.55} emissive="#0a2a5c" />}
      </mesh>
      <mesh>
        <extrudeGeometry args={[shape, { depth: 0.3, bevelEnabled: false }]} />
        <meshBasicMaterial color="#d9a94e" wireframe transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

export default function HeroScene() {
  // Phones get fewer particles and no glass refraction, which is what costs the most.
  const [lite] = useState(() => window.matchMedia("(max-width: 767px), (pointer: coarse)").matches);
  return (
    <Canvas camera={{ position: [0, 6, 14], fov: 55 }} dpr={lite ? 1 : [1, 1.6]} gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }} style={{ pointerEvents: "none" }} eventSource={typeof document !== "undefined" ? document.body : undefined} eventPrefix="client">
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 20, 10]} intensity={2} color="#fff1d6" />
      <pointLight position={[13, 10, -12]} intensity={30} color="#d9a94e" />
      <Rig />
      <Snow count={lite ? 700 : 1800} area={[70, 30, 50]} size={0.32} speed={0.9} />
      <Bokeh count={lite ? 14 : 40} />
      <LeafEmblem lite={lite} />
    </Canvas>
  );
}
