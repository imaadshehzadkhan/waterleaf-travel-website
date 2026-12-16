"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/** GPU snowfall: soft round flakes that drift and sway, wrapping inside a box. */
export default function Snow({ count = 2500, area = [60, 40, 40], size = 0.35, color = "#ffffff", speed = 1, opacity = 0.9 }: { count?: number; area?: [number, number, number]; size?: number; color?: string; speed?: number; opacity?: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * area[0];
      pos[i * 3 + 1] = Math.random() * area[1];
      pos[i * 3 + 2] = (Math.random() - 0.5) * area[2];
      rnd[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 1));
    return g;
  }, [count, area]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHeight: { value: area[1] },
      uSize: { value: size * 100 },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uPixelRatio: { value: 1 },
    }),
    [area, size, color, opacity],
  );

  useFrame((state, dt) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value += dt * speed;
    mat.current.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          uniform float uTime; uniform float uHeight; uniform float uSize; uniform float uPixelRatio;
          attribute float aRnd;
          varying float vAlpha;
          void main(){
            vec3 p = position;
            float fall = uTime * (0.8 + aRnd * 1.6);
            p.y = mod(p.y - fall, uHeight);
            p.x += sin(uTime * 0.6 + aRnd * 30.0) * (0.6 + aRnd);
            p.z += cos(uTime * 0.5 + aRnd * 20.0) * 0.6;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * (0.4 + aRnd) * uPixelRatio / -mv.z;
            vAlpha = smoothstep(0.0, 2.0, p.y) * smoothstep(uHeight, uHeight - 4.0, p.y) * (0.45 + aRnd * 0.55);
          }`}
        fragmentShader={/* glsl */ `
          uniform vec3 uColor; uniform float uOpacity;
          varying float vAlpha;
          void main(){
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d);
            gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
          }`}
      />
    </points>
  );
}
