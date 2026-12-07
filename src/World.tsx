import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig, Key } from "./components/CameraRig";

// KOLA SUPERDEEP BOREHOLE world. Units: 10 units = 1 km depth. The hole is 122.6 units deep, the crust ~350.
// Everything is a pure function of time (no randomness, no useFrame) so renders are deterministic.
// Beat times follow the estimated narration (170 wpm); re-tune KEYS after the real voice is made if needed.

const DEPTH = 122.6;
const CRUST = 350;

const KEYS: Key[] = [
  { t: 0.0, pos: [7, 2.5, 17], look: [0, 9, 0], fov: 58 },        // low angle on the rig
  { t: 5.3, pos: [30, 16, 46], look: [0, 6, 0], fov: 52 },         // wide pull-back over the tundra
  { t: 12.4, pos: [4, -1, 11], look: [0, -9, 0], fov: 50 },        // start the dive down the shaft
  { t: 19.4, pos: [-4, -78, 12], look: [0, -86, 0], fov: 50 },     // rushing past the rock layers
  { t: 22.6, pos: [4, -112, 10], look: [0, -118, 0], fov: 48 },    // into the heat
  { t: 24.7, pos: [3, -117, 7], look: [0, -121, 0], fov: 46 },     // drill bit, rock closing in
  { t: 30.7, pos: [3.5, -118, 6], look: [0, -121, 0], fov: 46 },   // hold on the stuck drill
  { t: 32.8, pos: [12, 5, 24], look: [0, 4, 0], fov: 55 },         // whoosh back up to the rig, project stopped
  { t: 35.6, pos: [-7, -33, 14], look: [0, -40, 0], fov: 50 },     // dive to the water pockets
  { t: 41.6, pos: [7, -58, 12], look: [0, -62, 0], fov: 46 },      // plankton fossils
  { t: 47.3, pos: [0, -70, 15], look: [0, -70, 0], fov: 55 },      // the basalt layer that never appears
  { t: 54.0, pos: [26, -120, 150], look: [0, -150, 0], fov: 55 },  // pull back: a third of the crust
  { t: 58.6, pos: [34, -50, 210], look: [0, -120, 0], fov: 55 },   // final wide, hole glowing
  { t: 70, pos: [34, -40, 230], look: [0, -120, 0], fov: 56 },
];

const LAYERS = [
  "#d9bf8a", "#c9a977", "#dc8f8f", "#d07a7a", "#aaa4bf", "#9690b0",
  "#837ea4", "#716c96", "#9a5a6c", "#b14a52", "#c93d2c", "#dd2f1a",
];

const Figure: React.FC<{ x: number; z: number; t: number; i: number }> = ({ x, z, t, i }) => {
  const bob = Math.sin(t * 3 + i) * 0.08;
  return (
    <group position={[x, 0.45 + bob, z]}>
      <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.22, 0.26, 0.9, 6]} /><meshStandardMaterial color="#8d949c" flatShading /></mesh>
      <mesh position={[0, 0.62, 0]}><sphereGeometry args={[0.2, 6, 5]} /><meshStandardMaterial color="#aeb4ba" flatShading /></mesh>
      <mesh position={[0, 0.8, 0]}><coneGeometry args={[0.26, 0.16, 6]} /><meshStandardMaterial color="#ffffff" flatShading /></mesh>
    </group>
  );
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const drilling = t < 30.7;
  const bitY = t < 12.4 ? -2 : -Math.min(DEPTH, 4 + (t - 12.4) * 10);       // string grows during the dive
  const squeeze = clamp01((t - 24.7) / 5);                                  // rock closing in on the bit
  const shake = t > 24.7 && t < 30.7 ? Math.sin(t * 55) * 0.06 : 0;
  const rigColor = t < 30.7 ? "#e8702a" : "#7a5a44";                        // rig goes dull when the project stops

  const waterOn = clamp01((t - 35.6) / 1.2);
  const fossilsOn = clamp01((t - 41.6) / 1);
  const h2On = clamp01((t - 43.0) / 1);
  const ghost = t < 47.3 ? 0 : t < 52.9 ? 0.55 + 0.35 * Math.sin(t * 9) : clamp01(1 - (t - 52.9) / 0.6) * 0.5;

  return (
    <>
      <color attach="background" args={["#9fd0f5"]} />
      <fog attach="fog" args={["#bfe0f7", 120, 520]} />
      <CameraRig keys={KEYS} />
      <ambientLight intensity={0.95} />
      <directionalLight position={[40, 60, 50]} intensity={1.6} />
      <pointLight position={[0, -118, 12]} intensity={t > 19 && t < 31 ? 60 : 0} color="#ff5a1a" distance={60} />

      {/* tundra top + far hills */}
      <mesh position={[0, -0.5, -20]}><boxGeometry args={[400, 1, 80]} /><meshStandardMaterial color="#86ad45" flatShading /></mesh>
      {[-70, -40, -5, 30, 65, 100].map((x, i) => (
        <mesh key={i} position={[x, 4 + (i % 3) * 2, -62 - (i % 2) * 14]}>
          <coneGeometry args={[22 + (i % 3) * 6, 14 + (i % 4) * 4, 5]} />
          <meshStandardMaterial color={["#8f9aa6", "#a7826a", "#7d8f9e"][i % 3]} flatShading />
        </mesh>
      ))}

      {/* derrick + building + figures */}
      <group position={[0, 0, -2]}>
        <mesh position={[0, 8, 0]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[0.7, 3.2, 16, 4]} /><meshStandardMaterial color={rigColor} flatShading /></mesh>
        <mesh position={[0, 16.4, 0]}><boxGeometry args={[1.8, 0.8, 1.8]} /><meshStandardMaterial color="#f2f2f2" flatShading /></mesh>
        <mesh position={[8, 2, -1]}><boxGeometry args={[7, 4, 5]} /><meshStandardMaterial color={t < 30.7 ? "#4d86c7" : "#6a6f78"} flatShading /></mesh>
        <mesh position={[8, 4.4, -1]}><boxGeometry args={[7.4, 0.8, 5.4]} /><meshStandardMaterial color="#c9d3dc" flatShading /></mesh>
        {[-5, -3.6, 4, 5.3, 6.2].map((x, i) => <Figure key={i} x={x} z={3 + (i % 2)} t={t} i={i} />)}
      </group>
      {t >= 30.7 && (
        <mesh position={[0, 0.12, 3.2]}><cylinderGeometry args={[1.3, 1.3, 0.25, 8]} /><meshStandardMaterial color="#9b7c58" flatShading /></mesh>
      )}

      {/* cut face of the Earth, layer by layer */}
      {LAYERS.map((c, i) => (
        <mesh key={i} position={[0, -(i * 10.2 + 5.1) - 0.5, -6]}>
          <boxGeometry args={[400, 10.2, 12]} />
          <meshStandardMaterial color={c} flatShading emissive={i >= 7 ? "#ff3d00" : "#000000"} emissiveIntensity={i >= 7 ? (i - 6) * 0.16 : 0} />
        </mesh>
      ))}
      {/* deeper crust and the mantle glow, so the pull-back shows the scale */}
      <mesh position={[0, -(DEPTH + CRUST) / 2 - 1, -6]}><boxGeometry args={[400, CRUST - DEPTH, 12]} /><meshStandardMaterial color="#7e2f24" flatShading /></mesh>
      <mesh position={[0, -CRUST - 40, -6]}><boxGeometry args={[400, 80, 12]} /><meshStandardMaterial color="#ff8a1f" emissive="#ff5a00" emissiveIntensity={0.6} flatShading /></mesh>

      {/* the borehole (drawn 0.8 wide so it can be seen), glowing yellow at the bottom third */}
      <mesh position={[0, -DEPTH / 2, 0.15]}><boxGeometry args={[0.8, DEPTH, 0.2]} /><meshStandardMaterial color="#14110f" flatShading /></mesh>
      {t > 53 && (
        <mesh position={[0, -DEPTH / 2, 0.3]}><boxGeometry args={[2.2, DEPTH, 0.1]} /><meshStandardMaterial color="#ffe14a" emissive="#ffd000" emissiveIntensity={0.9} /></mesh>
      )}
      {/* drill string + bit */}
      {drilling && (
        <>
          <mesh position={[shake, bitY / 2 + 8, 0.35]}><cylinderGeometry args={[0.12, 0.12, Math.abs(bitY) + 16, 5]} /><meshStandardMaterial color="#c8ccd2" flatShading /></mesh>
          <mesh position={[shake, bitY - 0.4, 0.35]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.45, 0.9, 5]} /><meshStandardMaterial color="#f5c542" emissive="#ff6a00" emissiveIntensity={t > 22 ? 0.8 : 0} flatShading /></mesh>
        </>
      )}
      {/* soft rock squeezing in around the bit */}
      {t > 24.7 && t < 32.8 && [-1, 1].map((s) => (
        <mesh key={s} position={[s * (2.6 - 2.0 * squeeze), -DEPTH + 3, 0.45]}>
          <boxGeometry args={[1.6, 7, 0.6]} /><meshStandardMaterial color="#e2431f" emissive="#ff3d00" emissiveIntensity={0.7} flatShading />
        </mesh>
      ))}

      {/* water pockets, 3-6 km down */}
      {waterOn > 0 && [[-3.2, -34, 3.2], [3.4, -42, 2.6], [-2.6, -51, 3.6], [3.0, -57, 2.8]].map(([x, y, w], i) => (
        <mesh key={i} position={[x, y, 0.2]} scale={[waterOn * (1 + 0.05 * Math.sin(t * 4 + i)), waterOn, 1]}>
          <boxGeometry args={[w, 4.2, 0.3]} /><meshStandardMaterial color="#27a7ff" emissive="#0a74d8" emissiveIntensity={0.7} flatShading />
        </mesh>
      ))}
      {/* plankton fossils at 6 km */}
      {fossilsOn > 0 && [[-2.2, 0], [1.8, 1], [3.1, 2], [-0.9, 3]].map(([x, i], k) => (
        <group key={k} position={[x, -60 - (k % 2) * 1.8, 0.4]} scale={fossilsOn} rotation={[0, 0, t * 0.8 + k]}>
          <mesh><torusGeometry args={[0.45, 0.14, 5, 7]} /><meshStandardMaterial color="#fff6d6" emissive="#fff0a8" emissiveIntensity={0.6} flatShading /></mesh>
          <mesh><torusGeometry args={[0.22, 0.09, 5, 7]} /><meshStandardMaterial color="#fff6d6" flatShading /></mesh>
        </group>
      ))}
      {/* hydrogen bubbles rising */}
      {h2On > 0 && Array.from({ length: 22 }).map((_, i) => {
        const y = -95 + ((t * 7 + i * 5.3) % 48);
        const x = Math.sin(i * 2.1 + t) * 0.9;
        return (
          <mesh key={i} position={[x, y, 0.55]} scale={h2On}>
            <sphereGeometry args={[0.2 + (i % 3) * 0.08, 6, 5]} /><meshStandardMaterial color="#9dffd8" emissive="#3dffb0" emissiveIntensity={0.9} flatShading />
          </mesh>
        );
      })}
      {/* the basalt layer that never appears: a flickering ghost slab at 7 km */}
      {ghost > 0.01 && (
        <mesh position={[0, -70, 0.7]}>
          <boxGeometry args={[40, 6, 0.4]} /><meshStandardMaterial color="#2b3042" transparent opacity={ghost} wireframe={false} />
        </mesh>
      )}
    </>
  );
};
