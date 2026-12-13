import type { Character } from "@/lib/santa/avatars";
export function initial() {
  return {
    time: -2,
    players: [70, 250].map((x) => ({ x, y: 137, hit: 0, cool: 0, score: 0 })),
    balls: [] as {
      x: number;
      y: number;
      dx: number;
      dy: number;
      side: number;
      age: number;
    }[],
  };
}
export type Fight = ReturnType<typeof initial>;
export const over = (s: Fight) =>
  s.time >= 45 || s.players.some((p) => p.score >= 5);
const clamp = (x: number, min: number, max: number) =>
  Math.max(min, Math.min(max, x));
export function step(s: Fight, keys: number[], dt: number, cast: Character[]) {
  if (over(s)) return;
  s.time += dt;
  if (s.time < 0) return;
  s.players.forEach((p, i) => {
    const k = keys[i],
      dx = Number(!!(k & 2)) - Number(!!(k & 1)),
      dy = Number(!!(k & 8)) - Number(!!(k & 4));
    const who = cast[i];
    const speed =
      dt *
      (dx && dy ? 54 : 76) *
      (who === "pigeon"
        ? 1.19
        : who === "rabbit" && dx && dy
          ? 1.38
          : who === "deer" && dx
            ? 1.29
            : who === "penguin" && dy
              ? 1.27
              : 1);
    p.x = clamp(p.x + dx * speed, i ? 176 : 16, i ? 304 : 144);
    p.y = clamp(p.y + dy * speed, 94, 191);
    p.hit = Math.max(0, p.hit - dt);
    p.cool = Math.max(0, p.cool - dt);
  });
  s.players.forEach((p, i) => {
    if (keys[i] & 16 && !p.cool && p.hit < (cast[i] === "snow" ? 1.07 : 0.48)) {
      const who = cast[i],
        other = s.players[1 - i],
        dx = other.x - p.x,
        dy = other.y - p.y;
      const speed =
        who === "radish"
          ? 232
          : who === "capy"
            ? 144
            : who === "toast"
              ? 153
              : 186;
      const angles =
        who === "shrimp"
          ? [-0.22, 0, 0.22]
          : who === "sushi"
            ? [0, Math.sin(s.time * 4) > 0 ? 0.16 : -0.16]
            : who === "santa"
              ? [-0.035, 0.035]
              : who === "fox"
                ? [
                    0,
                    Math.atan2(2 * (p.y > 140 ? 195 : 90) - other.y - p.y, dx) -
                      Math.atan2(dy, dx),
                  ]
                : [0];
      for (const offset of angles) {
        const angle = Math.atan2(dy, dx) + offset;
        s.balls.push({
          x: p.x,
          y: p.y,
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          side: i,
          age: 0,
        });
      }
      p.cool =
        who === "cat"
          ? 0.45
          : who === "shrimp"
            ? 0.99
            : angles.length > 1
              ? 0.8
              : 0.64;
    }
  });
  s.balls = s.balls.filter((b) => {
    const who = cast[b.side];
    b.age += dt;
    if (who === "alien")
      b.dy += clamp((s.players[1 - b.side].y - b.y) * 4 - b.dy, -90, 90) * dt;
    if (who === "toast") {
      b.dx *= 1 + 0.68 * dt;
      b.dy *= 1 + 0.68 * dt;
    }
    b.x += b.dx * dt;
    b.y += (b.dy + (who === "pudding" ? 138 * Math.cos(b.age * 14) : 0)) * dt;
    if (who === "fox" && ((b.y < 90 && b.dy < 0) || (b.y > 195 && b.dy > 0)))
      b.dy *= -1;
    const target = s.players[1 - b.side];
    if (Math.hypot(b.x - target.x, b.y - target.y) < 8 + radius(who)) {
      if (!target.hit) {
        target.hit = cast[1 - b.side] === "snow" ? 1.37 : 0.78;
        s.players[b.side].score++;
      }
      return false;
    }
    return b.age < 2.1 && b.x > 0 && b.x < 320 && b.y > 70 && b.y < 208;
  });
}
export function cpu(s: Fight) {
  const p = s.players[1],
    enemy = s.players[0];
  const aim = 138 + 38 * Math.sin(s.time * 2.35);
  const x = 232 + 41 * Math.cos(s.time * 1.45);
  return (
    (p.y < aim ? 8 : 4) |
    (p.x < x ? 2 : 1) |
    (Math.abs(enemy.y - p.y) < 40 || Math.cos(s.time * 4) > 0.75 ? 16 : 0)
  );
}
// Only a bounded snapshot of the arena is accepted from the other tab.
export function snapshot(v: Fight) {
  return (
    v &&
    Number.isFinite(v.time) &&
    v.time >= -2 &&
    v.time <= 46 &&
    Array.isArray(v.players) &&
    v.players.length === 2 &&
    v.players.every(
      (p) =>
        p &&
        [p.x, p.y, p.hit, p.cool, p.score].every(Number.isFinite) &&
        Number.isInteger(p.score) &&
        p.score >= 0 &&
        p.score <= 5,
    ) &&
    Array.isArray(v.balls) &&
    v.balls.length < 24 &&
    v.balls.every(
      (b) =>
        b &&
        [b.x, b.y, b.dx, b.dy, b.age].every(Number.isFinite) &&
        (b.side === 0 || b.side === 1),
    )
  );
}

export const radius = (who: Character) =>
  who === "bear" ? 8 : who === "capy" ? 10 : 4;
