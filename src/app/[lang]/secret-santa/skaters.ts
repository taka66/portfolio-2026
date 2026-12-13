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
// Eye centres relative to the bottom of each sprite, in atlas order.
const eyes = [
  [4, 12],
  [5, 10],
  [5, 15],
  [4, 14],
  [5, 10],
  [5, 10],
  [5, 9],
  [5, 8],
  [5, 16],
  [4, 10],
  [5, 7],
  [5, 6],
  [5, 10],
  [3, 8],
  [4, 10],
  [4, 14],
];
const heads: Partial<Record<Character, number>> = {
  santa: -2,
  fox: -3,
  deer: -2,
  bear: -2,
  rabbit: -2,
  cat: -2,
  capy: -2,
  alien: -4,
};
function wince(c: CanvasRenderingContext2D, x: number, y: number) {
  for (const side of [-1, 1]) {
    c.fillStyle = "#fff1d6";
    c.fillRect(x * side - 3, y - 3, 6, 6);
    c.fillStyle = "#351934";
    for (let k = 0; k < 3; k++) {
      c.fillRect((x - k + 1) * side - 1, y + k - 3, 2, 2);
      c.fillRect((x - k + 1) * side - 1, y + 1 - k, 2, 2);
    }
  }
}
export function frostKing(
  c: CanvasRenderingContext2D,
  phase: number,
  throwing: boolean,
  hurt: boolean,
) {
  const ice = "#93ddff",
    white = "#f4fcff",
    navy = "#264180",
    gold = "#ffbe40";
  function block(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = ink;
    c.fillRect(x - 1, y - 1, w + 2, h + 2);
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  for (const side of [-1, 1]) {
    block(side * 6 - 4, 4 + Math.round(2 * Math.sin(phase) * side), 9, 5, navy);
    block(side * 13 - 4, throwing ? -12 : -7, 9, 11, ice);
    block(side * 15 - 4, throwing ? -16 : 0, 8, 6, white);
    block(side * 11 - 4, -21, 8, 6, gold);
    block(side * 14 - 2, -26, 4, 8, "#ffe7a7");
  }
  block(-10, -12, 21, 18, navy);
  block(-11, -8, 23, 6, "#cb385b");
  block(-3, -6, 6, 6, gold);
  block(-12, -21, 25, 14, ice);
  block(-10, -24, 21, 19, white);
  block(-9, -19, 19, 10, navy);
  for (const side of [-1, 1]) {
    block(side * 5 - 2, -14, 4, 3, "#66f4ff");
    block(side * 6 - 2, -10, 4, 5, white);
    block(side * 8 - 2, -30, 4, 7, gold);
  }
  block(-9, -26, 19, 4, gold);
  block(-2, -32, 5, 9, gold);
  block(-1, -28, 3, 4, "#ec3659");
  c.fillStyle = "#fff4ba";
  c.fillRect(-8, -26, 16, 1);
  c.fillRect(-1, -28, 1, 1);
  for (const side of [-1, 1]) {
    c.fillStyle = ice;
    c.fillRect(side * 7 - 2, -7, 4, 2);
    c.fillStyle = "#618dcc";
    c.fillRect(side * 6 - 2, 0, 4, 4);
    c.fillStyle = "#a1dfff";
    c.fillRect(side * 15 - 3, throwing ? -12 : 4, 6, 2);
    c.fillStyle = white;
    c.fillRect(side * 5 - 1, -14, 1, 2);
  }
  if (hurt) wince(c, 5, -14);
  else {
    c.fillStyle = white;
    c.fillRect(-9, -18, 6, 2);
    c.fillRect(4, -18, 6, 2);
    c.fillRect(-5, -17, 10, 2);
  }
}
export function runner(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  id: Character,
  phase: number,
  moving: boolean,
  throwing: boolean,
  ready: boolean,
  hurt: boolean,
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
  function mitten(x: number, y: number, color = coat) {
    rect(x + 2, y, 3, 7, ink);
    rect(x + 1, y + 1, 5, 5, ink);
    rect(x, y + 2, 7, 3, ink);
    rect(x + 1, y + 2, 5, 3, color);
    rect(x + 2, y + 1, 3, 5, color);
    rect(x + 2, y + 1, 3, 1, "#ffffff88");
    rect(x + 2, y + 5, 3, 1, "#532f5155");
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
    rect(x - 2, y + 2, 6, 1, "#58375d");
  }
  c.save();
  c.translate(0, -lift);
  const head = heads[id];
  if (head !== undefined) {
    // Neck overlaps the jaw. A shorter jacket narrows towards the feet.
    oval(-7, -8, 14, 14, coat);
    rect(-5, 1, 10, 4, id === "alien" ? "#5445a6" : coat);
    if (id === "alien") {
      oval(-9, -6, 18, 6, "#bfdbff");
      rect(-4, -3, 8, 2, "#3777bb");
      rect(-1, 1, 3, 3, "#78ffe2");
    }
    if (id === "capy") {
      rect(-7, -1, 14, 4, "#61c8cf");
      rect(-4, 0, 5, 1, "#fff");
    }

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
      rect(-8, -3, 16, 4, id === "bear" ? "#379bc4" : "#e64947");
      rect(-2, 0, 3, 3, "#ffcc54");
    }
  }
  const swing = Math.round(stride * 2);
  const reach = long ? 8 : head !== undefined ? 10 : 12;
  mitten(-reach - 3, -3 + swing);
  const index = avatars.indexOf(id);
  const bottom = head ?? (long ? -4 : 5);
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
  if (hurt) {
    const [gap, y] = eyes[index];
    wince(c, gap, bottom - y);
  }
  const hand = throwing ? reach + 2 : reach - 3,
    height = throwing ? -7 : -3 - swing;
  if (throwing) oval(reach - 4, -4, 10, 5, coat);
  mitten(hand, height);
  if (ready) {
    mitten(hand, height - 5, "#f8ffff");
    rect(hand + 2, height - 1, 3, 1, "#a8d7ff");
  }
  c.restore();
}
