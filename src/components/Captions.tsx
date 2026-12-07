import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, fontFamily, outline } from "./theme";

type Chunk = { start: number; end: number; words: string[]; hi: number };

// 2-4 words, one line, uppercase heavy sans, white with ONE yellow keyword, centred at about 62% down.
export const Captions: React.FC<{ chunks: Chunk[] }> = ({ chunks }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const idx = chunks.findIndex((c) => t >= c.start && t < c.end);
  if (idx < 0) return null;
  const c = chunks[idx];
  const pop = spring({ frame: frame - Math.round(c.start * fps), fps, config: { damping: 14, stiffness: 260 }, durationInFrames: 8 });
  const scale = 0.86 + 0.14 * pop;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
      <div
        style={{
          position: "absolute", top: "59.5%", width: "100%", textAlign: "center",
          fontFamily, fontWeight: 900, fontSize: width * 0.052, letterSpacing: 1,
          transform: `scale(${scale})`, textShadow: outline(Math.max(2, width * 0.003)),
          whiteSpace: "nowrap",
        }}
      >
        {c.words.map((w, i) => (
          <span key={i} style={{ color: i === c.hi ? COLORS.yellow : COLORS.white }}>
            {w}{i < c.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
