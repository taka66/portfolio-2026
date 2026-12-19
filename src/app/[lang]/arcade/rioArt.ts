import type { Shift } from "./game";
import { rioRiff, leadVoice, feedback, singBack } from "./rio";
export function drawRioPick(c: CanvasRenderingContext2D) {
  c.fillStyle = "#39142f";
  c.beginPath();
  c.moveTo(-8, -4);
  c.quadraticCurveTo(-7, -11, 9, -1);
  c.quadraticCurveTo(1, 12, -5, 7);
  c.closePath();
  c.fill();
  c.fillStyle = "#ffb32e";
  c.beginPath();
  c.moveTo(-6, -4);
  c.lineTo(6, -1);
  c.lineTo(-4, 6);
  c.fill();
  c.fillStyle = "#fff";
  c.fillRect(-4, -3, 4, 2);
}
export function drawRio(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  reduce: boolean,
) {
  const { rio: r, time: t, p } = s,
    age = t - r.started,
    drunk = t < r.tipsyUntil;
  let f =
    s.moving && !reduce
      ? Math.floor(s.stride * 0.65) % 4
      : s.throwing > 0
        ? 5
        : 3;
  if (age < 0.8 && r.action) {
    if (r.action === feedback) f = age < 0.46 ? 7 : 6;
    else if (r.action === leadVoice || r.action === singBack)
      f = reduce ? 10 : [9, 8, 10, 11][Math.floor(age * 5)];
    else if (r.action === rioRiff) f = reduce ? 5 : 4 + Math.floor(age * 4);
    else f = 15;
  } else if (drunk)
    f =
      t - r.sip < 0.52
        ? 12
        : reduce
          ? 13
          : 13 + (Math.floor((t - r.sip) * 3) % 2);
  c.save();
  c.translate(Math.round(p.x), Math.round(p.y) - 7);
  c.scale(s.face, 1);
  if (!reduce && drunk) c.rotate(r.sway(s) * 0.22);
  if (!reduce && s.hurt && Math.sin(t * 38) > 0) c.globalAlpha = 0.6;
  const w = sheet.width / 4;
  c.drawImage(
    sheet,
    (f % 4) * w,
    Math.floor(f / 4) * w,
    w,
    w,
    -31,
    -31,
    62,
    62,
  );
  c.restore();
}
