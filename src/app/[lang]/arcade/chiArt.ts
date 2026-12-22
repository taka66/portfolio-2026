import { chiCell } from "./chi";
import type { Shift } from "./game";

const characterSize = 68;
const characterY = -10;

export function drawChi(
  c: CanvasRenderingContext2D,
  s: Shift,
  main: HTMLImageElement,
  [base, extra, mura, ping, boxer, stumbler]: HTMLImageElement[],
  guests: HTMLImageElement,
  reduce: boolean,
) {
  function drawAlly(
    ally: { x: number; y: number; frame: number; face: number } | undefined,
    sheet: HTMLImageElement,
  ) {
    if (!ally) return;
    const size = characterSize;
    const f = reduce && ally.frame === 2 ? 1 : ally.frame;
    c.save();
    c.translate(Math.round(ally.x), Math.round(ally.y));
    c.scale(ally.face, 1);
    c.drawImage(sheet, (f % 3) * 192, Math.floor(f / 3) * 192, 192, 192,
      -size / 2, characterY - size / 2, size, size);
    c.restore();
  }
  drawAlly(s.chi.ally, boxer);
  drawAlly(s.chi.tallFriend, stumbler);
  const a = s.chi.action,
    age = a ? s.time - a.start : 0;
  const frame = reduce && !a ? 32 : s.chi.frame(s),
    ride = s.chi.riding;
  const face = ride ? s.face : (a?.face ?? s.face);
  c.save();
  c.translate(Math.round(s.p.x), Math.round(s.p.y));
  c.scale(face, 1);
  function sprite(
    sheet: HTMLImageElement,
    n: number,
    x: number,
    y: number,
    size: number,
    flip = false,
  ) {
    const cols = sheet === base ? 2 : 4,
      cell = sheet === guests ? 48 : 192;
    c.save();
    c.translate(x, y);
    if (flip) c.scale(-1, 1);
    c.drawImage(
      sheet,
      (n % cols) * cell,
      Math.floor(n / cols) * cell,
      cell,
      cell,
      -size / 2,
      -size / 2,
      size,
      size,
    );
    c.restore();
  }
  if (a?.index === 6) {
    const sip = age > 0.48 && age < 1.14;
    sprite(mura, sip ? 5 : 4, -46, -12, 68);
    sprite(ping, sip ? 12 : 8, 46, -12, 72, true);
    for (let i = 0; i < Math.min(7, 1 + Math.floor(age * 6)); i++) {
      const x = (i - 3) * 10;
      c.fillStyle = "#28203a";
      c.fillRect(x - 2, 9, 4, 6);
      c.fillRect(x - 4, 14, 8, 12);
      c.fillStyle = "#568462";
      c.fillRect(x - 2, 15, 4, 10);
      c.fillStyle = "#ffda98";
      c.fillRect(x - 3, 18, 6, 4);
      c.fillStyle = "#ff637d";
      c.fillRect(x - 2, 9, 4, 2);
    }
  }
  if (a?.index === 13 || a?.index === 14) {
    const pair = a.index === 13;
    const progress = reduce ? 1 : Math.min(1, age * 2);
    sprite(
      guests,
      0,
      36 + Math.round(progress * (pair ? 14 : 55)),
      -30,
      48,
      !pair && age < 0.25,
    );
    if (pair)
      sprite(guests, 11, 108 - Math.round(16 * progress), -30, 48, true);
  }
  if (a?.index === 5 && age > 0.48) {
    const g = a.target;
    c.save();
    c.scale(face, 1);
    c.translate(g.x - s.p.x, g.y - s.p.y - 32);
    c.fillStyle = "#29203c";
    c.fillRect(-3, -8, 6, 13);
    c.fillRect(-6, -16, 12, 10);
    c.fillStyle = "#c5d3ed";
    c.fillRect(-4, -15, 8, 6);
    c.fillStyle = "#ffeabb";
    c.fillRect(-3, -14, 4, 2);
    c.restore();
  }
  if (a?.index === 2 && age > 0.31) {
    c.save();
    c.scale(face, 1);
    c.translate(0, -16);
    c.rotate(Math.atan2(a.target.y - s.p.y, a.target.x - s.p.x));
    c.fillStyle = "#ffce6280";
    c.fillRect(20, -2, 194, 4);
    c.fillStyle = "#fff8c7";
    c.fillRect(35, -1, 180, 2);
    c.restore();
  }
  if (s.chi.drunk(s)) {
    c.fillStyle = "#ff6389";
    for (let j = 0; j < 3; j++)
      c.fillRect(
        j * 5 - 6,
        -(ride ? 83 : 50) -
          (reduce ? 0 : Math.round(2 * Math.sin(8 * s.time + j))),
        3,
        3,
      );
  }
  if (
    s.hurt > 0 &&
    !ride &&
    a?.index !== 8 &&
    !reduce &&
    Math.sin(s.time * 38) > 0
  )
    c.globalAlpha = 0.55;
  const cell = chiCell(frame);
  const sheet = cell.sheet === "chi-base" ? base : cell.sheet === "chi-extra" ? extra : main;
  const offset =
    frame === 5
      ? 13
      : frame === 7
        ? 14
        : frame === 11
          ? 9
          : frame === 15
            ? 8
            : 0;
  sprite(
    sheet,
    cell.index,
    offset,
    ride ? -26 : characterY,
    ride ? 108 : characterSize,
    frame >= 32,
  );
  c.restore();
}
