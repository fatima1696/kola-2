import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, fontFamily } from "./theme";

// Yellow rounded tag with the video title, top-left, first ~4 s only.
export const TagChip: React.FC<{ title: string; endSec: number }> = ({ title, endSec }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  if (!title || t > endSec) return null;
  const o = interpolate(t, [0, 0.15, endSec - 0.25, endSec], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute", top: "17%", left: "9%", opacity: o,
          background: COLORS.yellow, color: COLORS.ink, fontFamily, fontWeight: 900,
          fontSize: width * 0.031, padding: `${width * 0.012}px ${width * 0.03}px`,
          borderRadius: width * 0.014, letterSpacing: 0.5, boxShadow: "0 4px 10px rgba(0,0,0,.3)",
        }}
      >
        {title}
      </div>
    </AbsoluteFill>
  );
};
