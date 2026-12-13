import type { Character } from "@/lib/santa/avatars";
import { radius, over, type Fight } from "./fight";
const ink = "#172451",
  snow = "#f5fcff",
  gold = "#ffce59",
  red = "#f84758",
  blue = "#3966d9";
export function rink(
  canvas: HTMLCanvasElement,
  cast: Character[],
  faces: HTMLImageElement[],
) {
  const c = canvas.getContext("2d")!;
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function label(text: string, y: number, color = snow) {
    c.font = "bold 13px monospace";
    c.textAlign = "center";
    c.fillStyle = ink;
    c.fillText(text, 160, y + 2);
    c.fillStyle = color;
    c.fillText(text, 160, y);
  }
  let seed = 173;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 83; y++)
    box(
      0,
      y,
      320,
      1,
      "hsl(" + (238 - y * 0.48) + " 55% " + (17 + y * 0.62) + "%)",
    );
  for (let x = 0; x < 320; x += 2) {
    const y = 32 + 12 * Math.sin(x / 42) + 3 * Math.cos(x / 13);
    for (let i = 0; i < 24; i++)
      box(x, y - i, 2, 1, "rgba(90,255,205," + (0.52 - i / 48) + ")");
  }
  for (let i = 0; i < 99; i++) box(rnd() * 320, rnd() * 56, 1, 1, snow);
  for (let i = -12; i <= 12; i++) {
    const w = Math.round(Math.sqrt(144 - i * i));
    box(250 - w, 23 + i, w * 2, 1, "#fff2ba");
  }
  for (let i = 0; i < 11; i++) {
    const h = 18 + Math.floor(rnd() * 33);
    for (let j = 0; j < h; j++) {
      const x = i * 34 - j;
      box(x, 75 - h + j, 2 * j + 1, 1, "#6577bb");
      box(x, 75 - h + j, j, 1, "#98afe1");
      if (j < h * 0.31 + Math.sin(j) * 2)
        box(x, 75 - h + j, j + 4, 1, "#d4f1ff");
    }
  }
  function pine(x: number, y: number, h: number) {
    box(x - 2, y - 9, 4, 10, ink);
    for (let n = 0; n < 3; n++) {
      const top = y - h + n * h * 0.22;
      for (let j = 0; j < h * 0.41; j++) {
        const w = Math.floor(j * 0.64);
        box(x - w, top + j, w * 2 + 1, 1, "#143265");
        if (j < h * 0.26)
          box(x - w, top + j, w * 2 + 1, 1, n % 2 ? "#97d4f6" : "#bfefff");
        if (j < h * 0.2) box(x - w, top + j, w, 1, snow);
      }
    }
  }
  for (let i = 0; i < 52; i++) pine(i * 7, 82, 14 + rnd() * 26);
  function cabin(x: number, y: number) {
    box(x - 16, y - 18, 32, 19, "#612f55");
    box(x + 7, y - 31, 5, 17, ink);
    for (let j = 0; j < 17; j++) {
      box(x - j - 4, y - 34 + j, 2 * j + 8, 1, j < 12 ? snow : "#a73455");
    }
    for (let n = -1; n <= 1; n++) {
      box(x + n * 10 - 4, y - 14, 8, 12, ink);
      box(x + n * 10 - 3, y - 13, 6, 8, gold);
      box(x + n * 10 - 1, y - 13, 1, 8, "#c75d40");
    }
    for (let n = -18; n <= 18; n += 4)
      box(x + n, y - 17, 2, 2, n % 3 ? gold : red);
  }
  cabin(73, 80);
  cabin(216, 79);
  for (const x of [8, 33, 117, 187, 275, 309]) pine(x, 85, 44 + rnd() * 25);
  box(0, 81, 320, 127, "#bee4ff");
  for (let y = 83; y < 208; y += 6) box(0, y, 320, 3, "#b7dcfa");
  for (let i = 0; i < 410; i++)
    box(
      rnd() * 320,
      84 + rnd() * 124,
      1 + Math.floor(rnd() * 5),
      1,
      rnd() > 0.5 ? snow : "#94c6ed",
    );
  for (let y = 88; y < 200; y += 8) box(159, y, 2, 4, "#6ca6d9");
  for (const y of [81, 202]) {
    box(0, y, 320, 3, "#62416a");
    for (let x = 2; x < 320; x += 16) {
      box(x, y - 5, 4, 12, ink);
      box(x - 1, y - 6, 6, 3, snow);
      box(x + 1, y - 3, 2, 3, gold);
    }
  }
  const bg = c.getImageData(0, 0, 320, 208);
  const flakes = Array.from({ length: 85 }, () => [
    rnd() * 320,
    rnd() * 208,
    rnd(),
  ]);
  return (s: Fight, local: number, t: number) => {
    c.putImageData(bg, 0, 0);
    s.players.forEach((p, i) => {
      const x = Math.round(p.x),
        y = Math.round(p.y),
        dir = i ? -1 : 1;
      const coat = i ? blue : red,
        light = i ? "#7adfff" : "#ff9970";
      const stride = Math.floor(t * 9) % 2;
      box(x - 11, y + 7, 22, 4, "#7caddb");
      box(x - 8, y + 11, 16, 1, "#92bfe4");
      if (i === local)
        for (let j = 0; j < 4; j++)
          box(x - 4 + j, y - 29 + j, 9 - j * 2, 1, gold);
      if (p.hit > 0 && Math.floor(t * 14) % 2) return;
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      box(-7, 4 + stride, 6, 5, ink);
      box(2, 5 - stride, 6, 5, ink);
      box(-8, -5, 16, 11, ink);
      box(-6, -4, 12, 8, coat);
      box(-5, -4, 3, 6, light);
      box(-16, -6 + stride, 10, 4, ink);
      box(-16, -6 + stride, 9, 3, gold);
      box(-9, -7, 18, 5, ink);
      box(-8, -6, 16, 3, gold);
      box(-10, -16, 20, 10, ink);
      box(-8, -15, 16, 8, "#ffd299");
      box(-6, -14, 14, 5, "#ffe6b4");
      box(-1, -13, 2, 4, ink);
      box(6, -13, 2, 4, ink);
      box(-5, -10, 3, 2, "#f78670");
      box(-9, -21, 16, 7, ink);
      box(-7, -22, 12, 7, coat);
      box(-7, -21, 4, 5, light);
      box(-11, -17, 22, 3, snow);
      box(-8, -25, 6, 4, snow);
      if (faces[i]?.naturalWidth) {
        c.imageSmoothingEnabled = false;
        c.save();
        c.scale(dir, 1);
        c.drawImage(faces[i], -10, -25, 20, 20);
        c.restore();
      }
      box(-10, -3, 6, 6, ink);
      box(-9, -2, 4, 4, coat);
      box(6, -3, 6, 6, ink);
      box(7, -2, 4, 4, coat);
      if (!p.cool) box(9, -7, 6, 6, snow);
      c.restore();
    });
    for (const b of s.balls) {
      box(b.x - 4, b.y + 6, 9, 3, "#7caddb");
      const r = radius(cast[b.side]);
      for (let k = -r; k <= r; k++) {
        const w = Math.round(Math.sqrt(r * r - k * k));
        box(b.x - w - 1, b.y - 3 + k, 2 * w + 3, 1, b.side ? blue : red);
        if (Math.abs(k) !== r)
          box(
            b.x - w,
            b.y - 3 + k,
            2 * w + 1,
            1,
            k > r * 0.4 ? "#a0c9ef" : snow,
          );
      }
    }
    s.players.forEach((p, i) => {
      if (p.hit > 0.4)
        for (let j = 0; j < 18; j++) {
          const r = (0.78 - p.hit) * 78;
          box(
            p.x + Math.sin(j * 4) * r,
            p.y - 5 + Math.cos(j * 4) * r,
            4,
            4,
            j % 3 ? snow : gold,
          );
        }
      for (let j = 0; j < 5; j++) {
        const x = i ? 302 - j * 13 : 9 + j * 13;
        box(x - 1, 8, 11, 11, ink);
        box(x, 9, 9, 9, p.score > j ? gold : i ? blue : red);
        box(x + 1, 10, 6, 2, snow);
      }
    });
    for (const [x, y, z] of flakes)
      box(
        (x + t * 7) % 320,
        (y + t * (18 + 18 * z)) % 208,
        z > 0.8 ? 2 : 1,
        1,
        snow,
      );
    box(138, 4, 44, 19, ink);
    label(String(Math.ceil(45 - Math.max(s.time, 0))), 18);
    if (s.time < 0 || over(s)) {
      box(103, 118, 114, 25, ink);
      const diff = s.players[local].score - s.players[1 - local].score;
      label(
        s.time < 0
          ? s.time < -1
            ? "READY?"
            : "GO!"
          : diff === 0
            ? "DRAW"
            : diff > 0
              ? "YOU WIN!"
              : "YOU LOSE",
        135,
        gold,
      );
    }
  };
}
