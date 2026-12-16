"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";

let webgl: boolean | null = null;
function hasWebGL() {
  if (webgl === null) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      webgl = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

/** If a 3D scene fails, drop the scene and keep the page. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Mounts a 3D scene only while it is near the screen, once the browser is idle,
 * and only where WebGL works. `delay` keeps it out of the way of first paint.
 */
export default function SceneGate({ children, delay = 0, margin = "300px" }: { children: ReactNode; delay?: number; margin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(delay === 0);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!delay) return;
    let idle = 0;
    const t = setTimeout(() => {
      if ("requestIdleCallback" in window) idle = requestIdleCallback(() => setReady(true), { timeout: 2000 });
      else setReady(true);
    }, delay);
    return () => {
      clearTimeout(t);
      if (idle) cancelIdleCallback(idle);
    };
  }, [delay]);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);

  return (
    <div ref={ref} className="absolute inset-0">
      {ready && near && hasWebGL() && <SceneBoundary>{children}</SceneBoundary>}
    </div>
  );
}
