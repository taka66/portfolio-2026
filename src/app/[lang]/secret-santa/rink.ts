import { scenery } from "./scenery";
import { runner } from "./skaters";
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
  sheet: HTMLImageElement,
  cast: Character[],
  map: number,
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
  const bg = scenery(c, map);
  const motion = cast.map(() => ({
    x: 0,
    y: 0,
    phase: 0,
    until: 0,
    thrown: 0,
    cool: 0,
    dir: 0,
  }));
  const flakes = Array.from({ length: 85 }, () => [
    rnd() * 400,
    rnd() * 240,
    rnd(),
  ]);
  return (s: Fight, local: number, t: number, preview = false) => {
    c.putImageData(bg, 0, 0);
    const own = s.players[local],
      enemy = s.players[1 - local];
    const hidden =
      s.real && s.time >= 0 && !over(s) && blocked(s.map, own, enemy);
    const covered = shelter(s.map, own, enemy);
    const empty = !own.ammo && !covered;
    const glow = reduce.matches ? 0.8 : 0.65 + 0.35 * Math.sin(t * 5);
    for (const { x, y, w, h } of fields[s.map]) {
      if (empty) {
        c.globalAlpha = glow;
        c.strokeStyle = "#11628d";
        c.lineWidth = 2;
        c.strokeRect(x - 1, y - 10, w + 2, h + 12);
        c.strokeStyle = gold;
        c.strokeRect(x, y - 9, w, h + 10);
        c.globalAlpha = 1;
      }
    }
    if (!reduce.matches)
      for (let i = 0; i < 12; i++) {
        const x = (i * 79 + 27) % 400,
          y =
            map === 0
              ? 40 + Math.round(6 * Math.sin((x * Math.PI) / 100))
              : map === 1
                ? 74 + i * 13
                : 32 + (i % 4) * 5;
        const shine = Math.sin(t * 3 + i * 9);
        if (shine > 0.4) {
          c.globalAlpha = shine;
          box(x - 2, y, 5, 1, map === 1 ? snow : gold);
          box(x, y - 2, 1, 5, snow);
        }
      }
    c.globalAlpha = 1;
    s.players.forEach((p, i) => {
      if (i !== local && hidden) return;
      const x = Math.round(p.x),
        y = Math.round(p.y),
        m = motion[i];
      const distance = Math.hypot(m.x - p.x, m.y - p.y);
      if (distance > 0 && distance < 12) {
        m.phase += distance * 0.32;
        m.until = t + 0.09;
      }
      m.x = p.x;
      m.y = p.y;
      if (p.cool > m.cool) {
        m.thrown = t + 0.18;
        m.dir = p.throwAngle ?? p.facing;
      }
      m.cool = p.cool;
      const dir = (
        m.thrown > t
          ? Math.cos(m.dir) < 0
          : hidden
            ? Math.cos(p.facing) < 0
            : p.x > s.players[1 - i].x
      )
        ? -1
        : 1;
      c.globalAlpha = 0.23;
      box(x - 9, y + 8, 19, 3, ink);
      box(x - 6, y + 7, 13, 5, ink);
      c.globalAlpha = 1;
      box(x - 5, y + 11, 11, 2, i ? blue : red);
      if (i === local)
        for (let j = 0; j < 4; j++)
          box(x - 4 + j, y - 36 + j, 9 - j * 2, 1, gold);
      if (hidden && i === local && p.ammo) {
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
      runner(
        c,
        sheet,
        cast[i],
        m.phase,
        m.until > t,
        m.thrown > t,
        !p.cool && p.ammo > 0,
      );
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
    if (!preview && (s.time < 0 || over(s))) {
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
