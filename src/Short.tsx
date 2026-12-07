import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { World } from "./World";
import { Captions } from "./components/Captions";
import { Callouts } from "./components/Callouts";
import { TagChip } from "./components/TagChip";
import data from "./data/captions.json";

// Narration is built in: public/voice.mp3 is made by scripts/narrate.py and played here.
// If this file is missing the render must fail (the workflow also checks the MP4 is not silent).
export const Short: React.FC = () => (
  <AbsoluteFill style={{ background: "#cfd8e3" }}>
    <Audio src={staticFile("voice.mp3")} />
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 50, position: [0, 6, 20], near: 0.1, far: 2000 }}>
      <World />
    </ThreeCanvas>
    <TagChip title={data.title} endSec={data.chipEnd} />
    <Callouts items={data.callouts} />
    <Captions chunks={data.chunks} />
  </AbsoluteFill>
);
