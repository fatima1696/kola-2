import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { useThree } from "@react-three/fiber";
import type { PerspectiveCamera } from "three";

export type Key = { t: number; pos: [number, number, number]; look: [number, number, number]; fov?: number };

// One continuous camera: eased interpolation between keyframes plus a small constant drift so it never freezes.
// Set the camera during render (Remotion re-renders every frame); do not use useFrame for animation.
export const CameraRig: React.FC<{ keys: Key[] }> = ({ keys }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const t = frame / fps;
  const ts = keys.map((k) => k.t);
  const ease = { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const lerp = (sel: (k: Key) => number) => interpolate(t, ts, keys.map(sel), ease);
  const drift = Math.sin(t * 0.7) * 0.15;
  camera.position.set(lerp((k) => k.pos[0]) + drift, lerp((k) => k.pos[1]) + drift * 0.5, lerp((k) => k.pos[2]));
  camera.lookAt(lerp((k) => k.look[0]), lerp((k) => k.look[1]), lerp((k) => k.look[2]));
  camera.fov = lerp((k) => k.fov ?? 50);
  camera.updateProjectionMatrix();
  return null;
};
