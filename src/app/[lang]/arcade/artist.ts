import type { Guest, Shift } from "./game";
import type { Regular } from "./regulars";

export const figureJumpAt = 0.78;
const reveal = 0.38,
  kick = 1.4,
  vanish = 1.88;
const radius = 46;

// The leap uses movement speed once the figure has materialized.
export function figureFlight(age: number) {
  return age >= figureJumpAt && age < kick;
}

export function tickArtist(r: Regular, s: Shift, g: Guest, dt: number) {
  const t = r.age;
  switch (r.action) {
    case "walk":
      r.dir = g.x < s.p.x ? 1 : -1;
      if (t >= 1.1 && Math.hypot(s.p.x - g.x, s.p.y - g.y) < 300) {
        r.enter("drink");
        s.sound("glass");
      }
      break;
    case "drink":
      if (t >= 1.05) r.enter("sketch");
      break;
    case "sketch":
      if (t >= 1.32) {
        r.enter("summon");
        r.dir = g.x < s.p.x ? 1 : -1;
        r.aim = { x: s.p.x, y: s.p.y };
        s.sound("pop");
      }
      break;
    case "summon":
      if (t >= kick && t - dt < kick) {
        s.fx(r.aim, radius, "#ffd346", "POW!", 0.38);
        s.sound("smash");
        if (Math.hypot(s.p.x - r.aim.x, s.p.y - r.aim.y) < radius) return 14;
      }
      if (t >= vanish) r.enter("walk");
      break;
  }
  return 0;
}

export function drawFigure(
  c: CanvasRenderingContext2D,
  g: Guest,
  r: Regular,
  reduce: boolean,
  sprite: (f: number, x: number, y: number, w: number) => void,
) {
  const t = r.age;
  c.save();
  if (t < kick) {
    c.beginPath();
    c.arc(r.aim.x, r.aim.y, radius, 0, Math.PI * 2);
    c.fillStyle = "#ef4b4644";
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "#ff7358";
    c.stroke();
    if (!reduce) {
      c.beginPath();
      c.arc(r.aim.x, r.aim.y, radius * (1 - t / kick), 0, Math.PI * 2);
      c.strokeStyle = "#fff2a7";
      c.stroke();
    }
  }
  // The drawing expands out of the page, then jumps at the locked target.
  const grow = Math.min(1, t / reveal);
  const flight = Math.max(0, Math.min(1, (t - figureJumpAt) / (kick - figureJumpAt)));
  const x = g.x + r.dir * (13 + grow * 35);
  const y = g.y - 5 - grow * 7;
  const lift = reduce ? 0 : Math.sin(Math.PI * flight) * 66;
  const size = Math.round(15 + grow * 43);
  c.translate(
    Math.round(x + (r.aim.x - 18 * r.dir - x) * flight),
    Math.round(y + (r.aim.y - y) * flight - lift),
  );
  c.scale(r.dir, 1);
  c.globalAlpha = Math.min(1, (vanish - t) / 0.24);
  const frame = t < figureJumpAt ? 12 : flight < 0.33 ? 13 : flight < 0.64 ? 14 : 15;
  sprite(frame, -size / 2, -size / 2, size);
  c.restore();
}
