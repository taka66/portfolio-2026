import { clamp, W, H } from "./field";
import type { Shift, Guest } from "./game";
import type { Regular } from "./regulars";

export const beat = 0.24;
const steps = 10;
export const danceLength = 260;

export function tickDancer(r: Regular, s: Shift, g: Guest, dt: number) {
  const t = r.age;
  switch (r.action) {
    case "walk":
      r.dir = g.x < s.p.x ? 1 : -1;
      if (t >= 1 && Math.hypot(s.p.x - g.x, s.p.y - g.y) <= danceLength) {
        r.enter("drink");
        s.sound("glass");
      }
      break;
    case "drink":
      if (t >= 1.15) {
        r.angle = Math.atan2(s.p.y - g.y, s.p.x - g.x);
        r.dir = g.x < s.p.x ? 1 : -1;
        r.enter("shriek");
        s.sound("shriek");
        s.fx({ x: g.x, y: g.y - 38 }, 48, "#ff7799", "キィヤァァ！", 0.6);
      }
      break;
    case "shriek":
      if (t >= 0.6) r.enter("dance");
      break;
    case "dance": {
      // Apply only the change in lateral offset so collisions can interrupt the step.
      const phase = Math.min(steps, t / beat);
      const prev = Math.max(0, (t - dt) / beat);
      const forward = ((phase - prev) * danceLength) / steps;
      const side =
        19 * (Math.sin((Math.PI * phase) / 2) - Math.sin((Math.PI * prev) / 2));
      const x = Math.cos(r.angle),
        y = Math.sin(r.angle);
      g.x = clamp(g.x + forward * x - side * y, g.r, W - g.r);
      g.y = clamp(g.y + forward * y + side * x, g.r, H - g.r);
      if (Math.floor(phase) === Math.floor(prev)) break;
      const last = phase === steps;
      const radius = last ? 72 : 38;
      const color = last ? "#ff4774" : "#ffcf69";
      const life = last ? 0.45 : 0.22;
      s.fx(g, radius, color, "", life);
      s.fx({ x: g.x, y: g.y - 36 }, 0, color, last ? "FINISH!" : "♪", life);
      s.sound(last ? "slapEnd" : "slap");
      if (last) r.enter("pose");
      if (Math.hypot(g.x - s.p.x, g.y - s.p.y) < radius) return last ? 14 : 8;
      break;
    }
    case "pose":
      if (t >= 0.8) r.enter("walk");
      break;
  }
  return 0;
}
