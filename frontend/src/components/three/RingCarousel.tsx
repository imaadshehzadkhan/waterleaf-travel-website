"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type Item = { image: string; caption: string };
const CW = 5.6; // card width
const CH = 3.8; // card height

/** Plane bent around a cylinder so cards wrap the ring like a panorama. */
function curvedPlane(w: number, h: number, radius: number) {
  const g = new THREE.PlaneGeometry(w, h, 24, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const a = x / radius;
    p.setX(i, Math.sin(a) * radius);
    p.setZ(i, Math.cos(a) * radius - radius);
  }
  g.computeVertexNormals();
  return g;
}

function Card({ item, angle, radius, onHover }: { item: Item; angle: number; radius: number; onHover: (c: string | null) => void }) {
  const tex = useTexture(item.image);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const geo = useMemo(() => curvedPlane(CW, CH, radius), [radius]);
  // cover-fit the photo into the card
  useMemo(() => {
    const img = tex.image as HTMLImageElement | undefined;
    if (!img?.width) return;
    const ia = img.width / img.height;
    const ca = CW / CH;
    tex.repeat.set(ia > ca ? ca / ia : 1, ia > ca ? 1 : ia / ca);
    tex.offset.set((1 - tex.repeat.x) / 2, (1 - tex.repeat.y) / 2);
  }, [tex]);
  useFrame(() => {
    if (!mesh.current) return;
    const s = hovered ? 1.08 : 1;
    mesh.current.scale.lerp(new THREE.Vector3(s, s, s), 0.12);
  });
  return (
    <group rotation-y={angle}>
      <mesh
        ref={mesh}
        geometry={geo}
        position={[0, 0, radius]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(item.caption);
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(null);
        }}
      >
        <meshBasicMaterial map={tex} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Ring({ items, onHover }: { items: Item[]; onHover: (c: string | null) => void }) {
  const group = useRef<THREE.Group>(null);
  const radius = Math.max(8, (items.length * (CW + 0.5)) / (Math.PI * 2));
  const drag = useRef({ active: false, x: 0, vel: 0.0025 });
  useFrame(({ pointer }) => {
    if (!group.current) return;
    if (!drag.current.active) drag.current.vel += (0.0025 - drag.current.vel) * 0.02;
    group.current.rotation.y += drag.current.vel;
    group.current.rotation.x += (pointer.y * 0.08 - group.current.rotation.x) * 0.05;
  });
  return (
    <group
      ref={group}
      onPointerDown={(e) => {
        drag.current.active = true;
        drag.current.x = e.clientX;
      }}
      onPointerUp={() => (drag.current.active = false)}
      onPointerLeave={() => (drag.current.active = false)}
      onPointerMove={(e) => {
        if (!drag.current.active) return;
        drag.current.vel = (e.clientX - drag.current.x) * 0.0006;
        drag.current.x = e.clientX;
      }}
    >
      {items.map((it, i) => (
        <Card key={it.image + i} item={it} angle={(i / items.length) * Math.PI * 2} radius={radius} onHover={onHover} />
      ))}
    </group>
  );
}

export default function RingCarousel({ items, onHover }: { items: Item[]; onHover: (c: string | null) => void }) {
  const radius = Math.max(8, (items.length * (CW + 0.5)) / (Math.PI * 2));
  return (
    <Canvas camera={{ position: [0, 1.2, radius + 7], fov: 45 }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }}>
      <fog attach="fog" args={["#040f24", radius + 5, radius * 2 + 6]} />
      <Suspense fallback={null}>
        <Ring items={items} onHover={onHover} />
      </Suspense>
    </Canvas>
  );
}
