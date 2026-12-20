import type { TomoPlayer } from "./tomoPlayer";

type C = CanvasRenderingContext2D;
type Sheet = HTMLImageElement;
type Label = (
  s: string,
  x: number,
  y: number,
  color: string,
  size: number,
) => void;

// 8 columns of 192px poses, anchored at the soles (row 182).
function pose(
  c: C,
  sheet: Sheet,
  frame: number,
  x: number,
  y: number,
  size: number,
) {
  const smooth = c.imageSmoothingEnabled;
  // Preserve small highlights on glassware at phone sizes.
  if (size < 60) c.imageSmoothingEnabled = true;
  c.drawImage(
    sheet,
    (frame % 8) * 192,
    Math.floor(frame / 8) * 192,
    192,
    192,
    Math.round(x - size / 2),
    Math.round(y - (size * 182) / 192),
    size,
    size,
  );
  c.imageSmoothingEnabled = smooth;
}

export function shot(c: C, sheet: Sheet, turn: number) {
  c.save();
  c.rotate(turn);
  pose(c, sheet, 30, 0, 8, 17);
  c.restore();
}

export function action(
  c: C,
  sheet: Sheet,
  a: TomoPlayer,
  t: number,
  reduce: boolean,
) {
  const climb = t - a.climbAt,
    slap = t - a.slapAt,
    host = t - a.hostAt,
    wheel = t - a.wheelAt;
  if (a.jump || climb < 1.26) {
    const frame =
      climb < 0.55
        ? reduce
          ? 12
          : [12, 13, 12, 13][Math.floor(climb * 7)]
        : climb < 1.06
          ? 14
          : 15;
    pose(c, sheet, frame, 0, 23, 74);
  } else if (slap < 0.38) {
    const frame = slap < 0.066 ? 8 : slap < 0.13 ? 9 : slap < 0.29 ? 10 : 11;
    pose(c, sheet, frame, 0, 23, 74);
    if (frame === 10 && !reduce) {
      const k = (slap - 0.13) / 0.16;
      c.save();
      c.translate(35, -23);
      c.globalAlpha = 1 - k;
      for (let i = 0; i < 9; i++) {
        c.rotate((Math.PI * 2) / 9);
        c.fillStyle = i % 2 ? "#ffb441" : "#fff6db";
        c.beginPath();
        c.moveTo(3 + k * 10, -1.5);
        c.lineTo((i % 2 ? 16 : 11) + k * 12, 0);
        c.lineTo(3 + k * 10, 1.5);
        c.fill();
      }
      c.restore();
    }
  } else if (host < 1.25) {
    const pouring = host < 0.22 ? 0 : host < 0.4 ? 1 : host < 0.86 ? 2 : 3;
    pose(
      c,
      sheet,
      20 + (host < 0.48 ? 0 : host < 0.66 ? 1 : host < 0.85 ? 2 : 3),
      32,
      23,
      host < 0.85 ? 35 : 44,
    );
    pose(c, sheet, pouring, 0, 23, 74);
  } else if (wheel < 1.15) {
    c.save();
    c.scale(-1, 1);
    if (wheel < 0.95)
      pose(
        c,
        sheet,
        wheel >= 0.6 ? 27 : reduce ? 24 : 24 + (Math.floor(wheel * 12) % 3),
        32,
        5,
        48,
      );
    pose(
      c,
      sheet,
      wheel < 0.26 ? 4 : wheel < 0.57 ? 5 : wheel < 0.92 ? 6 : 7,
      0,
      23,
      74,
    );
    c.restore();
  } else return false;
  return true;
}

export function lost(
  c: C,
  sheet: Sheet,
  x: number,
  y: number,
  age: number,
  reduce: boolean,
) {
  const k = reduce ? 1 : Math.min(1, age / 0.72);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(
      x + side * (12 + k * 42),
      y - 19 + 22 * k - 42 * Math.sin(Math.PI * k),
    );
    c.globalAlpha = Math.min(1, (2.2 - age) * 3);
    c.rotate(side * k * (reduce ? 0.25 : Math.PI * 2 + 0.25));
    pose(c, sheet, side < 0 ? 28 : 29, 0, 11, 25);
    c.restore();
  }
}

export function pachinko(
  c: C,
  sheet: Sheet,
  x: number,
  y: number,
  t: number,
  result: number,
) {
  const index = result === -1 ? Math.floor(t * 5) % 2 : result === 7 ? 2 : 3;
  pose(c, sheet, 16 + index, x, y, 66);
}
// Both players, their hands, glasses and table share a single 256 × 192 frame.
const rally = [
  [0, 0],
  [0.15, 1],
  [0.34, 2],
  [0.51, 3],
  [0.65, 4],
  [0.78, 5],
  [1.01, 4],
  [1.1, 6],
] as const;
export function roomFrame(t: number) {
  if (t < 1) return 8 + Math.min(7, Math.max(0, Math.floor((t - 0.18) * 16)));
  if (t >= 3.5) return 7;
  const beat = (t - 1) % 1.25;
  let index: number = 0;
  for (const [at, id] of rally) if (beat >= at) index = id;
  return index;
}
function roomCell(
  c: C,
  atlas: Sheet,
  id: number,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  c.drawImage(
    atlas,
    (id % 4) * 256,
    Math.floor(id / 4) * 192,
    256,
    192,
    x,
    y,
    w,
    h,
  );
}

function doorway(
  c: C,
  actors: Sheet,
  atlas: Sheet,
  t: number,
  reduce: boolean,
) {
  const k = reduce ? 1 : Math.floor(t * 10) % 4;
  const x = reduce ? -10 : -64 + t * 151 + Math.max(0, t - 0.65) * 230;
  const open = reduce ? 15 : roomFrame(t);
  const glow = c.createRadialGradient(92, 0, 8, 92, 0, 98);
  glow.addColorStop(0, "#ffcb80ac");
  glow.addColorStop(1, "#ff927000");
  c.fillStyle = glow;
  c.fillRect(-10, -65, 151, 130);
  roomCell(c, atlas, open, 8, -64, 168, 126);
  c.save();
  c.beginPath();
  c.rect(-145, -65, 262, 128);
  c.clip();
  if (!reduce) c.globalAlpha = Math.min(1, (1 - t) * 9);
  // Match the pair's grip as Tomo loses his footing.
  pose(c, actors, 44 + Math.min(k, 2), x - [31, 30, 37, 35][k], [60, 56, 30, 34][k], 104);
  pose(c, actors, 32 + k, x + 44, 54, 104);
  c.restore();
}

function table(c: C, atlas: Sheet, t: number, reduce: boolean) {
  const frame = roomFrame(t);
  c.save();
  c.translate(-128, -100);
  c.imageSmoothingEnabled = true;
  roomCell(c, atlas, frame, 0, 0, 256, 192);
  // The fingers cover the landing square. Flip the adjacent disc after contact.
  const beat = (t - 1) % 1.25;
  if (frame !== 7) {
    const black = beat >= 0.23 && beat < 0.43;
    const elapsed = beat - (black ? 0.23 : 0.43);
    if (elapsed >= 0) {
      const turn = reduce ? 1 : Math.min(1, elapsed / 0.1);
      const x = black ? 131 : 124,
        y = 115;
      c.fillStyle = black ? "#201922" : "#fff7e2";
      c.beginPath();
      c.ellipse(
        x,
        y - Math.sin(turn * Math.PI) * 2,
        3.1,
        Math.max(0.35, Math.abs(Math.cos(turn * Math.PI)) * 1.9),
        0,
        0,
        2 * Math.PI,
      );
      c.fill();
    }
  }
  c.restore();
}

export function timeRoom(
  c: C,
  actors: Sheet,
  atlas: Sheet,
  w: number,
  h: number,
  t: number,
  en: boolean,
  reduce: boolean,
  text: Label,
) {
  c.save();
  c.fillStyle = "#0b0519cc";
  c.fillRect(0, 0, w, h);
  c.translate(w / 2, h / 2);
  const scale = Math.min(w / 310, h / 242, 1.9);
  c.scale(scale, scale);
  c.imageSmoothingEnabled = false;
  const light = c.createRadialGradient(0, 6, 8, 0, 6, 174);
  light.addColorStop(0, "#7a4258");
  light.addColorStop(0.65, "#371d38");
  light.addColorStop(1, "#170e26");
  c.fillStyle = light;
  c.fillRect(-147, -115, 294, 230);
  c.strokeStyle = "#e7ad61";
  c.lineWidth = 1;
  c.strokeRect(-145, -113, 290, 226);
  c.fillStyle = "#120c20a1";
  c.fillRect(-144, 46, 288, 66);
  if (t < 1) doorway(c, actors, atlas, t, reduce);
  else table(c, atlas, t, reduce);
  text(en ? "ROOM OF SPIRIT & TIME" : "精神と時の部屋", 0, -89, "#ffcf83", 15);
  const caption =
    t < 1
      ? ["ちょっと付き合って。", "You’re coming with me."]
      : t < 2.25
        ? ["負けたら一杯。もう一局！", "Lose a game, take a shot!"]
        : t < 3.5
          ? ["もう一杯。もう一局！", "Another round!"]
          : ["致死量の酒とオセロ……", "Too many shots…"];
  text(caption[+en], 0, 105, "#fff6df", 12);
  c.restore();
}

// One 25px coin, drawn at 2× beside the final spin.
const coinRows = [5, 8, 9, 10, 11, 11, 12, 12, 12, 12, 12, 12, 12];
const fiveHundred = [0b11101110111, 0b10001010101, 0b11101010101, 0b00101010101, 0b11101110111];
export function lastCoin(c: C, x: number, y: number, age: number, reduce: boolean) {
  const lift = reduce ? 0 : Math.round(8 * Math.sin(Math.PI * Math.min(1, age / 0.38)));
  c.save();
  c.translate(Math.round(x), Math.round(y) - lift);
  c.scale(2, 2);
  for (let row = -12; row <= 12; row++) {
    const half = coinRows[12 - Math.abs(row)];
    c.fillStyle = "#522b26";
    c.fillRect(-half, row, half * 2 + 1, 3);
    c.fillStyle = row < -8 ? "#fff8b2" : row > 8 ? "#ba722a" : "#f9c657";
    c.fillRect(1 - half, row, half * 2 - 1, 1);
    if (Math.abs(row) <= 9) {
      c.fillStyle = row < 0 ? "#b26f2c" : "#fff7af";
      c.fillRect(3 - half, row, 2 * half - 5, 1);
      c.fillStyle = "#ffda75";
      c.fillRect(4 - half, row, 2 * half - 7, 1);
    }
  }
  c.fillStyle = "#703320";
  fiveHundred.forEach((bits, row) => {
    for (let col = 0; col < 11; col++)
      if (bits & (1 << (10 - col))) c.fillRect(col - 5, row - 2, 1, 1);
  });
  c.restore();
}
