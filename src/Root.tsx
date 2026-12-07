import React from "react";
import { Composition } from "remotion";
import { Short } from "./Short";
import data from "./data/captions.json";

export const FPS = 30;

export const Root: React.FC = () => (
  <Composition
    id="Short"
    component={Short}
    durationInFrames={Math.ceil(data.duration * FPS)}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
