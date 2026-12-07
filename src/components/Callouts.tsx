import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, fontFamily, outline } from "./theme";

type Item = { start: number; end: number; text: string; color: string };

// Big pop-up numbers at about 28% down, about 2x caption size, timed to the spoken word.
export const Callouts: React.FC<{ items: Item[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const it = items.find((i) => t >= i.start && t < i.end);
  if (!it) return null;
  const f0 = Math.round(it.start * fps);
  const pop = spring({ frame: frame - f0, fps, config: { damping: 9, stiffness: 190 }, durationInFrames: 14 });
  const out = interpolate(t, [it.end - 0.18, it.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const color = (COLORS as Record<string, string>)[it.color] ?? COLORS.yellow;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute", top: "24.5%", width: "100%", textAlign: "center",
          fontFamily, fontWeight: 900, fontSize: width * 0.108, color,
          transform: `scale(${0.4 + 0.6 * pop})`, opacity: out, textShadow: outline(Math.max(3, width * 0.004)),
        }}
      >
        {it.text}
      </div>
    </AbsoluteFill>
  );
};
