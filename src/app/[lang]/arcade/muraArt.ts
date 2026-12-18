import type { Shift } from "./game";
import {
  vintageWine,
  bottomlessSake,
  cardamom,
  bilingual,
  bigFriend,
  kickOff,
} from "./mura";

export function drawGlass(c: CanvasRenderingContext2D, wine: boolean) {
  const block = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  block(-6, -9, 12, wine ? 11 : 17, "#342340");
  block(-5, -8, 10, wine ? 9 : 15, "#dcfaff");
  block(-4, -5, 8, wine ? 5 : 11, wine ? "#c51f59" : "#ffb953");
  block(-3, -7, 2, 5, "#fff");
  if (wine) {
    block(-2, 1, 4, 7, "#382445");
    block(-1, 1, 2, 7, "#dcfaff");
    block(-5, 7, 10, 3, "#382445");
    block(-4, 7, 8, 2, "#f5fdff");
  } else {
    block(1, -10, 7, 5, "#8ace48");
    block(2, -9, 4, 3, "#eefda1");
  }
}

export function drawMura(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  hoodie: HTMLImageElement,
  reduce: boolean,
) {
  const { mura: m, p, time: t } = s;
  const sprite = (
    img: HTMLImageElement,
    frame: number,
    x: number,
    y: number,
    dir: number,
    size: number,
  ) => {
    const cell = img.width / 4;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(dir, 1);
    c.drawImage(
      img,
      (frame % 4) * cell,
      Math.floor(frame / 4) * cell,
      cell,
      cell,
      -size / 2,
      -size / 2,
      size,
      size,
    );
    c.restore();
  };
  const h = m.helper;
  if (h) {
    const flying = t < h.dash;
    const f = flying
      ? 14
      : t - h.slam < 0.32
        ? 15
        : reduce
          ? 5
          : 5 + (Math.floor(t * 10) % 2);
    c.fillStyle = "#41ffe890";
    c.beginPath();
    c.ellipse(h.x, h.y + 22, 25, 6, 0, 0, Math.PI * 2);
    c.fill();
    const lift =
      flying && !reduce ? 22 * Math.sin(((h.dash - t) / 0.48) * Math.PI) : 0;
    sprite(hoodie, f, h.x, h.y - lift - 6, h.facing, 80);
    c.fillStyle = "#60ffe1";
    c.beginPath();
    c.moveTo(h.x - 6, h.y - lift - 49);
    c.lineTo(h.x + 6, h.y - lift - 49);
    c.lineTo(h.x, h.y - lift - 42);
    c.fill();
  }
  const age = t - m.started;
  let frame =
    s.moving && !reduce
      ? Math.floor(s.stride * 0.65) % 4
      : s.throwing > 0
        ? 10
        : 4;
  let face = s.face;
  if (age < 0.72) {
    switch (m.action) {
      case vintageWine:
        frame = age < 0.12 || age > 0.57 ? 4 : 5;
        break;
      case bottomlessSake:
        frame = age < 0.12 || age > 0.57 ? 6 : 7;
        break;
      case cardamom:
        frame =
          age < (m.morning ? 0.03 : 0.06)
            ? 8
            : age < (m.morning ? 0.09 : 0.18)
              ? 9
              : 10;
        break;
      case bilingual:
        frame = s.spotlight.active ? 15 : age < 0.42 ? 12 : 11;
        break;
      case bigFriend:
        frame = age < 0.3 ? 12 : 11;
        break;
      case kickOff:
        frame = age < 0.36 ? 14 : 11;
        if (h) face = h.facing;
        break;
    }
  }
  const lost = t < m.lostUntil;
  if (lost && age > 0.55) frame = 13;
  if (m.morning && !reduce) {
    c.fillStyle = "#ffbc52";
    for (let i = 0; i < 6; i++)
      c.fillRect(
        p.x + Math.sin(i * 7 + 2 * t) * 24,
        p.y + 20 - ((t * 45 + i * 11) % 65),
        3,
        4,
      );
  }
  c.save();
  if (s.hurt && !lost && !reduce && Math.sin(t * 38) > 0) c.globalAlpha = 0.55;
  const offset = frame === 14 ? 10 : frame === 11 || frame === 10 ? 6 : 0;
  sprite(sheet, frame, p.x + offset * face, p.y - 10, face, 68);
  c.restore();
}
