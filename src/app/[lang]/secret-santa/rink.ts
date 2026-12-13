import type { Character } from "@/lib/santa/avatars";
import { blocked, fields, shelter } from "./field";
import { refillSeconds, capacity, radius, over, type Fight } from "./fight";
const ink = "#172451",
  snow = "#f5fcff",
  gold = "#ffce59",
  red = "#f84758",
  blue = "#3966d9";
export function rink(
  canvas: HTMLCanvasElement,
  cast: Character[],
  faces: HTMLImageElement[],
  en: boolean,
) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const c = canvas.getContext("2d")!;
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function label(text: string, y: number, color = snow) {
    c.font = "bold 13px monospace";
    c.textAlign = "center";
    c.fillStyle = ink;
    c.fillText(text, 200, y + 2);
    c.fillStyle = color;
    c.fillText(text, 200, y);
  }
  let seed = 173;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.save();
  c.scale(1, 0.73);
  for (let y = 0; y < 83; y++)
    box(
      0,
      y,
      400,
      1,
      "hsl(" + (238 - y * 0.48) + " 55% " + (17 + y * 0.62) + "%)",
    );
  for (let x = 0; x < 400; x += 2) {
    const y = 32 + 12 * Math.sin(x / 42) + 3 * Math.cos(x / 13);
    for (let i = 0; i < 24; i++)
      box(x, y - i, 2, 1, "rgba(90,255,205," + (0.52 - i / 48) + ")");
  }
  for (let i = 0; i < 99; i++) box(rnd() * 400, rnd() * 56, 1, 1, snow);
  for (let i = -12; i <= 12; i++) {
    const w = Math.round(Math.sqrt(144 - i * i));
    box(305 - w, 23 + i, w * 2, 1, "#fff2ba");
  }
  for (let i = 0; i < 14; i++) {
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
  for (let i = 0; i < 63; i++) pine(i * 7, 82, 14 + rnd() * 26);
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
  cabin(350, 80);
  c.restore();
  box(0, 59, 400, 181, "#bee4ff");
  for (let y = 60; y < 240; y += 6) box(0, y, 400, 3, "#b7dcfa");
  for (let i = 0; i < 410; i++)
    box(
      rnd() * 400,
      60 + rnd() * 179,
      1 + Math.floor(rnd() * 5),
      1,
      rnd() > 0.5 ? snow : "#94c6ed",
    );

  for (const y of [59, 235]) {
    box(0, y, 400, 3, "#62416a");
    for (let x = 2; x < 400; x += 16) {
      box(x, y - 5, 4, 12, ink);
      box(x - 1, y - 6, 6, 3, snow);
      box(x + 1, y - 3, 2, 3, gold);
    }
  }
  const bg = c.getImageData(0, 0, 400, 240);
  const flakes = Array.from({ length: 85 }, () => [
    rnd() * 400,
    rnd() * 240,
    rnd(),
  ]);
  return (s: Fight, local: number, t: number) => {
    c.putImageData(bg, 0, 0);
    const own = s.players[local],
      enemy = s.players[1 - local];
    const freeAim = s.time >= 0 && !over(s) && blocked(s.map, own, enemy);
    const hidden = s.real && freeAim;
    const covered = shelter(s.map, own, enemy);
    const empty = !own.ammo && !covered;
    const glow = reduce.matches ? 0.8 : 0.65 + 0.35 * Math.sin(t * 5);
    for (const { x, y, w, h } of fields[s.map]) {
      box(x + 3, y + 3, w, h + 2, "#84addb");
      box(x, y - 5, w, h + 6, "#40629c");
      box(x + 1, y - 4, w - 2, h + 3, "#80bcea");
      for (let j = 3; j < w - 3; j += 9) box(x + j, y + h - 7, 2, 6, "#5899d2");
      box(x, y - 7, w, h, "#e5f9ff");
      box(x + 2, y - 9, w - 4, h, snow);
      box(x + 2, y + h - 10, w - 4, 3, "#b2e3ff");
      for (let j = 3; j < w - 4; j += 14) box(x + j, y - 6, 4, 2, "#cbebff");
      if (empty) {
        c.globalAlpha = glow;
        c.strokeStyle = "#11628d";
        c.lineWidth = 2;
        c.strokeRect(x - 1, y - 10, w + 2, h + 12);
        c.strokeStyle = gold;
        c.strokeRect(x, y - 9, w, h + 10);
        c.globalAlpha = 1;
      }
      box(x + 4, y - 5, 7, 2, "#63bcd6");
      box(x + 6, y - 7, 3, 6, "#63bcd6");
    }
    s.players.forEach((p, i) => {
      if (i !== local && hidden) return;
      const x = Math.round(p.x),
        y = Math.round(p.y),
        dir = (freeAim ? Math.cos(p.facing) < 0 : p.x > s.players[1 - i].x)
          ? -1
          : 1;
      const coat = i ? blue : red,
        light = i ? "#7adfff" : "#ff9970";
      const stride = Math.floor(t * 9) % 2;
      box(x - 11, y + 7, 22, 4, "#7caddb");
      box(x - 8, y + 11, 16, 1, "#92bfe4");
      if (i === local)
        for (let j = 0; j < 4; j++)
          box(x - 4 + j, y - 29 + j, 9 - j * 2, 1, gold);
      if (freeAim && i === local && p.ammo) {
        c.save();
        c.translate(x, y - 5);
        c.rotate(p.facing);
        c.beginPath();
        c.moveTo(25, 0);
        c.lineTo(17, -4);
        c.lineTo(17, 4);
        c.closePath();
        c.strokeStyle = ink;
        c.lineWidth = 2;
        c.stroke();
        c.fillStyle = gold;
        c.fill();
        c.restore();
      }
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
      if (!p.cool && p.ammo) box(9, -7, 6, 6, snow);
      c.restore();
    });
    for (const b of s.balls) {
      if (hidden && b.side !== local && blocked(s.map, own, b)) continue;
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
      if ((i === local || !hidden) && p.hit > 0.4)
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
        const x = i ? 382 - j * 13 : 9 + j * 13;
        box(x - 1, 8, 11, 11, ink);
        box(x, 9, 9, 9, p.score > j ? gold : i ? blue : red);
        box(x + 1, 10, 6, 2, snow);
      }
    });
    for (const [x, y, z] of flakes)
      box(
        (x + t * 7) % 400,
        (y + t * (18 + 18 * z)) % 240,
        z > 0.8 ? 2 : 1,
        1,
        snow,
      );

    box(94, 5, 72, 17, ink);
    for (let i = 0; i < capacity; i++) {
      box(100 + 10 * i, 9, 7, 7, i < own.ammo ? snow : "#455a85");
      box(101 + 10 * i, 15, 5, 2, i < own.ammo ? "#99dcff" : "#374675");
    }
    if (covered)
      box(
        98,
        19,
        own.ammo === capacity
          ? 62
          : Math.round((62 * own.refill) / refillSeconds),
        2,
        "#72ffdc",
      );
    c.font = "bold 10px monospace";
    c.textAlign = "left";
    c.fillStyle = ink;
    c.fillRect(235, 5, 72, 17);
    c.fillStyle = covered ? "#72ffdc" : own.ammo ? snow : gold;
    c.fillText(
      covered
        ? own.ammo === capacity
          ? "FULL"
          : "+ REFILL"
        : !own.ammo
          ? "EMPTY"
          : hidden
            ? "HIDDEN"
            : s.real
              ? "REAL"
              : "CLASSIC",
      244,
      17,
    );
    box(178, 4, 44, 19, ink);
    label(String(Math.ceil(45 - Math.max(s.time, 0))), 18);
    if (
      s.time >= 0 &&
      !over(s) &&
      (empty || (covered && own.ammo < capacity))
    ) {
      const text = empty
        ? en
          ? "Out of snow! Take cover behind a bank!"
          : "雪玉がない！ 雪壁の裏に寄って補充！"
        : (en ? "Refilling" : "雪玉を補充中") +
          "  " +
          own.ammo +
          " / " +
          capacity;
      c.save();
      c.font = "bold 12px sans-serif";
      c.textAlign = "center";
      const w = Math.ceil(c.measureText(text).width / 2) + 11;
      const color = empty ? gold : "#72ffdc";
      box(200 - w, 26, w * 2, 21, ink);
      c.globalAlpha = empty ? glow : 1;
      box(200 - w, 26, 3, 21, color);
      box(197 + w, 26, 3, 21, color);
      c.globalAlpha = 1;
      c.fillStyle = color;
      c.fillText(text, 200, 41);
      c.restore();
    }
    if (s.time < 0 || over(s)) {
      box(143, 118, 114, 25, ink);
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
