import {
  compile,
  impactAt,
  releaseAt,
  landingAt,
  swingDuration,
  swingContact,
} from "./fuji";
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
) {
  const { p, time: t, fuji: f } = s;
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
    const x = a.start.x + 14 * a.face,
      y = a.start.y - (reduce ? 46 : 54);
    prop(
      c,
      items,
      0,
      x + (a.end.x - x) * q,
      y + (a.end.y - y) * q - 4 * q * (1 - q) * (reduce ? 18 : 70),
      14,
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
        -55.5,
        -66 - jump,
        111,
        111,
      );
    } else {
      const frame =
        t < f.drinkUntil
          ? 6
          : f.phone
            ? 5
            : s.throwing > 0
              ? 3
              : s.moving && !reduce
                ? [1, 2, 3, 2][Math.floor(s.stride * 0.75) % 4]
                : 0;
      const i = frame + variant * 8;
      c.scale(s.face, 1);
      c.drawImage(body, (i % 4) * 64, (i >> 2) * 64, 64, 64, -37, -47, 74, 74);
    }
    c.restore();
    const status =
      t < f.drinkUntil && f.drink === "wine"
        ? "WINE"
        : t < f.sleepyUntil
          ? "Zzz"
          : t < f.happyUntil
            ? "♪ ♪"
            : t < f.tipsyUntil
              ? "SPD ↑"
              : f.phone && s.upgrades[compile]
                ? "</>"
                : "";
    if (status) {
      c.fillStyle = "#fff5b4";
      c.font = "bold 12px monospace";
      c.textAlign = "center";
      c.fillText(status, 0, -52);
    }
    if (!bag && !shooting && t < f.drinkUntil && f.drink !== "highball") {
      const wine = f.drink === "wine";
      c.drawImage(items, wine ? 128 : 159, 135, 31, 54, 18, -57, 13, 23);
    }
  }
  c.restore();
}
