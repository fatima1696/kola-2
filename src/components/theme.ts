import { loadFont } from "@remotion/google-fonts/Nunito";

// Heavy rounded sans (the original's exact font is unverified; Nunito Black is the closest free match).
export const { fontFamily } = loadFont("normal", { weights: ["900"] });

export const COLORS = {
  yellow: "#F8E040",
  white: "#FFFFFF",
  orange: "#FF6A3D",
  ink: "#111111",
};

export const outline = (px: number) =>
  `${px}px ${px}px 0 #0b0b0b, -${px}px ${px}px 0 #0b0b0b, ${px}px -${px}px 0 #0b0b0b, -${px}px -${px}px 0 #0b0b0b, 0 ${px * 2}px ${px * 3}px rgba(0,0,0,.45)`;
