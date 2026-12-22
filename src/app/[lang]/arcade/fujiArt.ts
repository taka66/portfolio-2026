import {
  compile,
  snacks,
  unaju,
  impactAt,
  releaseAt,
  landingAt,
  swingDuration,
  swingContact,
} from "./fuji";
import { clamp } from "./field";
import type { Shift } from "./game";
type Canvas = CanvasRenderingContext2D;
function prop(
  c: Canvas,
  items: HTMLImageElement,
  i: number,
  x: number,
  y: number,
  size: number,
) {
  c.drawImage(
    items,
    (i % 3) * 64,
    Math.floor(i / 3) * 64,
    64,
    64,
    x - size / 2,
    y - size / 2,
    size,
    size,
  );
}
export function drawFujiShot(
  c: Canvas,
  items: HTMLImageElement,
  type?: string,
) {
  if (!type) return prop(c, items, 0, 0, 0, 22);
  if (type === "mug") return prop(c, items, 2, 0, 0, 25);
  if (type === "ring" || type === "bracelet") {
    const r = type === "ring" ? 6 : 10;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.lineWidth = 5;
    c.strokeStyle = "#ae94cd";
    c.stroke();
    c.lineWidth = 4;
    c.strokeStyle = "#110d1b";
    c.stroke();
    if (r === 10) {
      c.fillStyle = "#433b54";
      c.fillRect(7, -3, 6, 6);
      c.fillStyle = "#9b92a7";
      c.fillRect(8, -2, 1, 4);
    }
    c.fillStyle = "white";
    c.fillRect(-2, -r - 2, 3, 2);
    return;
  }
  c.fillStyle = "#0b2737";
  c.fillRect(-7, -7, 14, 14);
  c.fillStyle = "#6bffed";
  c.font = "bold 12px monospace";
  c.textAlign = "center";
  c.fillText(type === "seek" ? "<>" : "{}", 0, 4);
}
export function drawFuji(
  c: Canvas,
  s: Shift,
  actions: HTMLImageElement,
  body: HTMLImageElement,
  items: HTMLImageElement,
  reduce: boolean,
  camp?: HTMLImageElement,
) {
  const { p, time: t, fuji: f } = s;
  const releaseAge = f.deployment ? t - f.deployment.start : Infinity;
  c.save();
  for (const a of f.arcs) {
    const q = Math.min(
      1,
      Math.max(0, (t - a.born - releaseAt) / (impactAt - releaseAt)),
    );
    c.strokeStyle = "#ffab5f";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(
      a.end.x,
      a.end.y,
      a.radius * (1 - q * 0.8),
      a.radius * 0.38 * (1 - q * 0.8),
      0,
      0,
      Math.PI * 2,
    );
    c.stroke();
    if (!a.released) continue;
    const x = a.start.x + 15 * a.face,
      y = a.start.y - (reduce ? 40 : 48);
    prop(
      c,
      items,
      0,
      x + (a.end.x - x) * q,
      y + (a.end.y - y) * q - 4 * q * (1 - q) * (reduce ? 18 : 70),
      16,
    );
  }
  if (f.beam && t < f.beam.until) {
    const { x, y } = f.beam;
    const light = c.createLinearGradient(x, y - 128, x, y);
    light.addColorStop(0, "#fff8bcdf");
    light.addColorStop(1, "#ff78253a");
    c.fillStyle = light;
    c.beginPath();
    c.moveTo(x - 28, y - 122);
    c.lineTo(x - 59, y);
    c.lineTo(x + 59, y);
    c.closePath();
    c.fill();
    prop(c, items, 6, x - 28, y - 138, 49);
  }
  if (t < f.sparkUntil) {
    c.beginPath();
    for (const a of f.bolts) c.lineTo(a.x, a.y - 12);
    c.lineWidth = 3;
    c.strokeStyle = "#52ffe0";
    c.stroke();
  }
  if (camp && f.fire) {
    const { start, radius, x, y } = f.fire;
    const age = t - start;
    const frame =
      age < 0
        ? 0
        : age < 0.25 || age > 2.75
          ? 1
          : reduce
            ? 2
            : 2 + (Math.floor(age * 8) % 2);
    const size = radius * 1.65;
    c.drawImage(
      camp,
      frame * 128,
      12 * 128,
      128,
      128,
      x - size / 2,
      y + 20 - size,
      size,
      size,
    );
  }
  c.translate(Math.round(p.x), Math.round(p.y));
  if (f.soaking) {
    prop(c, items, 7, 0, -10, 85);
    if (!reduce)
      for (let i = 0; i < 4; i++) {
        c.fillStyle = "#ebffffbd";
        c.fillRect(
          -24 + i * 15,
          -39 - (((1.6 - f.soaking) * 38 + 7 * i) % 27),
          4,
          6,
        );
      }
  } else if (t < f.taxiUntil) {
    c.scale(s.face, 1);
    prop(c, items, 5, 0, -5, 109);
  } else if (camp && f.scene) {
    const { start, id, face } = f.scene;
    const age = t - start;
    const variant = Number(f.shorts) + 2 * Number(f.hairDown);
    const row = variant * 3 + id - snacks;
    const frame =
      id === unaju
        ? age < 0.55
          ? 0
          : age < 0.9
            ? 1
            : age < 1.45
              ? 2
              : age < 1.87
                ? 0
                : 3
        : Math.min(3, Math.floor(age * 4));
    c.scale(id === unaju && age >= 1.45 ? -face : face, 1);
    c.drawImage(camp, frame * 128, row * 128, 128, 128, -37, -48, 74, 74);
  } else {
    const bag = t < f.bagUntil,
      shot = f.lastShot;
    const age = shot ? t - shot.born : Infinity;
    const shooting = shot && age < landingAt;
    const variant = (f.shorts ? 1 : 0) + (f.hairDown ? 2 : 0);
    if (s.hurt && !reduce && Math.sin(t * 32) > 0) c.globalAlpha = 0.65;
    c.save();
    if (bag || shooting) {
      const elapsed = t + swingDuration - f.bagUntil;
      const swing = reduce
        ? 2
        : elapsed < 0.09
          ? 0
          : elapsed < 0.2
            ? 1
            : elapsed < swingContact
              ? 2
              : elapsed < 0.36
                ? 3
                : elapsed < 0.48
                  ? 4
                  : elapsed < 0.55
                    ? 3
                    : 2;
      const shoot = shot?.released
        ? 4
        : reduce
          ? 2
          : age < 0.055
            ? 0
            : age < 0.11
              ? 1
              : age < 0.16
                ? 2
                : 3;
      const jump = bag || reduce ? 0 : Math.max(0, 9 - 400 * (age - 0.25) ** 2);
      c.scale(bag ? f.bagFace : (shot?.face ?? s.face), 1);
      c.drawImage(
        actions,
        (bag ? swing : shoot) * 96,
        (variant + (bag ? 4 : 0)) * 96,
        96,
        96,
        -37,
        -48 - jump,
        74,
        74,
      );
    } else {
      const frame =
        t < f.drinkUntil
          ? 6
          : f.phone || (releaseAge < 0.32 && !reduce)
            ? 5
            : s.throwing > 0
              ? 3
              : s.moving && !reduce
                ? [1, 2, 3, 2][Math.floor(s.stride * 0.75) % 4]
                : 0;
      const i = frame + variant * 8;
      c.scale(s.face, 1);
      c.drawImage(body, (i % 4) * 96, (i >> 2) * 96, 96, 96, -37, -48, 74, 74);
    }
    c.restore();
    const status =
      t < f.eelUntil
        ? "POWER ↑"
        : t < f.drinkUntil && f.drink === "wine"
          ? "WINE"
          : t < f.sleepyUntil
            ? "Zzz"
            : t < f.happyUntil
              ? "♪ ♪"
              : t < f.tipsyUntil
                ? "SPD ↑"
                : f.phone &&
                    s.upgrades[compile] &&
                    releaseAge >= 1 &&
                    (!f.typing || reduce)
                  ? "</>"
                  : "";
    if (status) {
      c.fillStyle = "#fff5b4";
      c.font = "bold 12px monospace";
      c.textAlign = "center";
      c.fillText(status, 0, -56);
    }
    if (!bag && !shooting && t < f.drinkUntil && f.drink !== "highball") {
      const wine = f.drink === "wine";
      c.drawImage(items, wine ? 128 : 159, 135, 31, 54, 18, -57, 13, 23);
    }
  }
  c.restore();
}

const programs = [
  {
    code: "seek()",
    body: "track(nearest);",
    ja: "追尾弾",
    en: "Seeker",
    color: "#57ffda",
    icon: [
      "0001000",
      "0011100",
      "0100010",
      "1101011",
      "0100010",
      "0011100",
      "0001000",
    ],
  },
  {
    code: "fork()",
    body: "spread(5);",
    ja: "拡散弾",
    en: "Spread",
    color: "#ffb854",
    icon: [
      "0001000",
      "1001001",
      "0101010",
      "0011100",
      "1011101",
      "0111110",
      "0001000",
    ],
  },
  {
    code: "chain()",
    body: "zapNext(5);",
    ja: "連鎖電撃",
    en: "Chain arc",
    color: "#cba3ff",
    icon: [
      "0000110",
      "0001100",
      "0011000",
      "0111110",
      "0001100",
      "0011000",
      "0110000",
    ],
  },
];

function drawSource(
  c: Canvas,
  code: string,
  body: string,
  color: string,
  progress: number,
) {
  const total = code.length + body.length + 6;
  let remaining = Math.floor(total * Math.min(1, progress / 0.84));
  c.font = "bold 11px monospace";
  const token = (value: string, x: number, y: number, ink: string) => {
    const typed = value.slice(0, remaining);
    c.fillStyle = ink;
    if (typed) c.fillText(typed, x, y);
    remaining -= typed.length;
    if (typed.length === value.length) return true;
    c.fillStyle = "#fff";
    c.fillRect(x + Math.round(typed.length * 6.62), y - 9, 2, 11);
    return false;
  };
  c.fillStyle = "#736b93";
  for (let i = 0; i < 3; i++) c.fillText(String(i + 1), 6, 14 + i * 14);
  if (!token("fn ", 19, 14, "#ff91bf")) return;
  if (!token(code + " {", 39, 14, color)) return;
  if (!token(body, 29, 28, "#fff")) return;
  token("}", 19, 42, color);
}

// Render after the combat effects so the release stays legible in a crowd.
export function drawFujiDeployment(
  c: Canvas,
  s: Shift,
  x: number,
  y: number,
  vw: number,
  vh: number,
  reduce: boolean,
  en: boolean,
  font: string,
) {
  const { deployment, soaking, taxiUntil } = s.fuji;
  if (soaking || s.fuji.scene || s.time < taxiUntil) return;
  const typing = reduce ? 0 : s.fuji.typing;
  const age = deployment ? s.time - deployment.start : Infinity;
  if (!typing && (!deployment || age < 0 || age >= 1)) return;
  const mode = typing
    ? s.fuji.nextProgram(s.upgrades[compile])
    : deployment?.mode;
  if (mode === undefined) return;
  const { code, body, color, icon, ja, en: english } = programs[mode];
  const left = Math.round(clamp(x - 70, 5, vw - 145));
  const top = Math.round(
    clamp(y < 175 && y + 98 <= vh ? y + 42 : y - 123, 5, vh - 56),
  );
  const open = typing ? Math.min(1, typing / 0.1) : 1;
  c.save();
  if (!typing && !reduce && age < 0.36) {
    // Pixel trail from the handset to the terminal, including near screen edges.
    for (let i = 0; i < 7; i++) {
      const u = (age - i * 0.023) / 0.21;
      if (u < 0 || u > 1) continue;
      const startX = x + s.face * 12;
      const startY = y - 24;
      const endY = top > y ? top : top + 49;
      c.fillStyle = i % 2 ? color : "#ffffff";
      c.fillRect(
        Math.round(
          startX +
            (left + 70 - startX) * u +
            s.face * 23 * Math.sin(u * Math.PI),
        ),
        Math.round(startY + (endY - startY) * u),
        4,
        4,
      );
    }
  }
  c.translate(left, top);
  c.globalAlpha = reduce || typing ? 1 : Math.min(1, (1 - age) / 0.14);
  const width = Math.round(140 * (1 - (1 - open) ** 3));
  c.fillStyle = color;
  c.fillRect(70 - width / 2, 0, width, 49);
  if (width > 4) {
    c.fillStyle = "#100e24";
    c.fillRect(72 - width / 2, 2, width - 4, 45);
  }
  if (open === 1) {
    c.fillStyle = color;
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    c.font = "bold 12px monospace";
    if (typing) {
      drawSource(c, code, body, color, (typing - 0.1) / 0.9);
      c.restore();
      return;
    }
    c.fillText("> " + code, 42, 18);
    const progress = reduce ? 1 : Math.min(1, age / 0.18);
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 7; i++)
        if (icon[j][i] === "1" && j < progress * 7)
          c.fillRect(10 + i * 4, 10 + j * 4, 4, 4);
    c.fillRect(42, 22, Math.round(86 * progress), 2);
    if (progress === 1) {
      for (const [i, j] of [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 2],
        [4, 1],
        [5, 0],
      ])
        c.fillRect(116 + i * 2, 10 + j * 2, 2, 2);
    }
    c.fillStyle = "#fff";
    c.font = "bold 16px " + font;
    c.fillText(en ? english : ja, 42, 41, 88);
  }
  c.restore();
}
