import { DotGothic16, Jersey_10 } from "next/font/google";

const japanese = DotGothic16({
  weight: "400",
  preload: false,
  adjustFontFallback: false,
  variable: "--arcade-text",
});
const display = Jersey_10({
  weight: "400",
  subsets: ["latin"],
  adjustFontFallback: false,
  variable: "--arcade-display",
});

export const arcadeClasses = japanese.variable + " " + display.variable;
export const arcadeFace = [
  display.style.fontFamily,
  japanese.style.fontFamily,
  "monospace",
].join(", ");
