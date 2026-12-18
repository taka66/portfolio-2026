import type { Shift } from "./game";
import { danceStep, mixDeck, onMe, smokeBreak, bento } from "./nana";
export function drawVinyl(c: CanvasRenderingContext2D) {
  for (const [i, color] of [
    "#65fff3",
    "#211a35",
    "#ff589f",
    "#ffffbd",
  ].entries()) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, 0, [9, 8, 4, 1][i], 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#ffffff99";
  c.fillRect(-6, -4, 3, 2);
  c.fillRect(4, 3, 3, 2);
}
export function drawNana(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  reduce: boolean,
) {
  const { nana: n, time: t, p } = s,
    age = t - n.started,
    z = n.smoke;
  c.save();
  if (z && t < z.until) {
    c.fillStyle = "#a2b4ec38";
    c.beginPath();
    c.arc(z.x, z.y, z.r, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4 + (reduce ? 0 : t * 0.4),
        r = z.r * Math.sqrt(i / 19);
      c.fillRect(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r, 9, 5);
    }
  }
  let f = s.moving && !reduce ? Math.floor(s.stride * 0.65) % 4 : 3;
  if (age < 0.9) {
    if (n.action === danceStep)
      f = reduce ? 6 : 4 + Math.floor((age * 4) / 0.9);
    else if (n.action === mixDeck)
      f = reduce ? 8 : 8 + (Math.floor(age * 5) % 2);
    else if (n.action === onMe) f = 11;
    else if (n.action === smokeBreak) f = 12;
    else if (n.action >= bento) f = 13 + n.action - bento;
    else f = 10;
  }
  if (f === 8 || f === 9) {
    for (let i = -8; i <= 8; i++) {
      const h = reduce
        ? 8
        : 5 + Math.round(18 * Math.abs(Math.sin(t * 9 + i * 2)));
      c.fillStyle = i % 2 ? "#ff58ae" : "#59fff0";
      c.fillRect(p.x + i * 5, p.y + 20 - h, 3, h);
    }
  }
  if (s.hurt && !reduce && Math.sin(t * 38) > 0) c.globalAlpha = 0.6;
  c.translate(Math.round(p.x), Math.round(p.y) - 10);
  c.scale(s.face, 1);
  const w = sheet.width / 4;
  c.drawImage(
    sheet,
    (f % 4) * w,
    Math.floor(f / 4) * w,
    w,
    w,
    -34,
    -34,
    68,
    68,
  );
  c.restore();
}
