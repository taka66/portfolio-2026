import { avatars, type Character } from "@/lib/santa/avatars";

// The 4x4 sheet follows avatars order. Each 36px cell contains the original
// icon artwork with a transparent background and a one-pixel silhouette.
const coats: Record<Character, string> = {
  santa: "#ec4240",
  deer: "#bd703c",
  snow: "#fff4da",
  penguin: "#18273c",
  fox: "#ea722e",
  bear: "#fff4da",
  cat: "#272035",
  rabbit: "#fff4da",
  pigeon: "#8998b8",
  toast: "#c57236",
  capy: "#bd7843",
  sushi: "#fff4da",
  alien: "#91df92",
  radish: "#fff4da",
  pudding: "#ffcf54",
  shrimp: "#20273c",
};
const ink = "#281e3b";
export function runner(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  id: Character,
  phase: number,
  moving: boolean,
  throwing: boolean,
  ready: boolean,
) {
  const coat = coats[id],
    stride = moving ? Math.sin(phase) : 0;
  const lift = Math.round(Math.abs(stride) * 2);
  const long = id === "radish";
  const boot =
    id === "penguin" || id === "pigeon" ? "#ffae38" : long ? "#ed4b3f" : coat;
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function oval(x: number, y: number, w: number, h: number, color: string) {
    rect(x + 1, y, w - 2, h, ink);
    rect(x, y + 1, w, h - 2, ink);
    rect(x + 1, y + 1, w - 2, h - 2, color);
  }
  for (const d of [-1, 1]) {
    const x = d * 4 + Math.round(stride * d * 5),
      y = 6 - (stride * d < 0 ? lift * 2 : 0);
    const top = long ? -5 : 0;
    for (let j = top; j <= y; j++) {
      const knee = Math.round(((x - d * 4) * (j - top)) / (y - top)) + d * 4;
      rect(knee - 2, j, 5, 1, ink);
      rect(knee - 1, j, 3, 1, coat);
    }
    oval(x - 3, y - 1, 8, 5, boot);
    rect(x + 1, y, 2, 1, "#ffffff88");
  }
  c.save();
  c.translate(0, -lift);
  if (!long) {
    oval(-8, -7, 16, 13, coat);
    if (id === "santa") {
      rect(-7, 2, 14, 2, ink);
      rect(-2, 1, 4, 3, "#ffbe38");
    }
    if (
      id === "deer" ||
      id === "fox" ||
      id === "bear" ||
      id === "rabbit" ||
      id === "cat"
    ) {
      rect(-7, 0, 14, 3, id === "bear" ? "#379bc4" : "#e64947");
      rect(-2, 1, 3, 3, "#ffcc54");
    }
  }
  const swing = Math.round(stride * 2);
  oval(long ? -11 : -15, -3 + swing, 7, 7, coat);
  const index = avatars.indexOf(id);
  const bottom = long
    ? -4
    : ["santa", "bear", "rabbit", "cat", "deer", "fox"].includes(id)
      ? 1
      : 5;
  if (sheet.naturalWidth) {
    c.imageSmoothingEnabled = false;
    c.drawImage(
      sheet,
      (index % 4) * 36,
      Math.floor(index / 4) * 36,
      36,
      36,
      -18 + (throwing ? 1 : 0),
      bottom - 32,
      36,
      36,
    );
  } else {
    oval(-10, -17, 20, 18, coat);
    rect(-5, -10, 2, 3, ink);
    rect(4, -10, 2, 3, ink);
  }
  const hand = throwing ? 13 : long ? 5 : 9,
    height = throwing ? -7 : -3 - swing;
  oval(hand, height, 7, 7, coat);
  rect(hand + 2, height + 1, 3, 1, "#ffffff80");
  if (ready) {
    oval(hand, height - 5, 7, 7, "#f8ffff");
    rect(hand + 1, height - 1, 5, 2, "#a8d7ff");
  }
  c.restore();
}
