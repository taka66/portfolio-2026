import {
  stageTick,
  stageMove,
  canEnter,
  guestLanding,
  train,
  onTrain,
} from "./events";
import { moves, type Fighter } from "./skills";
import {
  theme,
  firstImpact,
  type Point,
  wind,
  blocked,
  walkable,
  shelter,
  fields,
} from "./field";
export const barGuestsEnabled = false;
export const lastCallSeconds = 4.2;
export const capacity = 6;
export const refillSeconds = 0.55;
export const duration = 60;
export const dashRest = 3;
export const chargeMs = 650;
export type Gift = {
  x: number;
  y: number;
  type: "twin" | "speed";
  expires: number;
};
export function initial(map = 0, real = false, boss = false) {
  return {
    time: -2,
    pausedBy: -1,
    guests: Boolean(boss && barGuestsEnabled),
    nextRound: 4,
    rounds: 0,
    guestBall: null as null | {
      x: number;
      y: number;
      prop: "mic" | "basketball";
      fromX: number;
      fromY: number;
      at: number;
    },
    falls: [] as { x: number; y: number; at: number }[],
    charm: null as null | { x: number; y: number },
    hp: fields[map].map(() => 5),
    sudden: false,
    gift: null as Gift | null,
    nextGift: 12,
    boss,
    drink: 0,
    raging: false,
    map,
    real,
    players: [36, 364].map((x, i) => ({
      stun: 0,
      warped: false,
      soak: 0,
      effect: "",
      effectTime: 0,
      vx: 0,
      vy: 0,
      twin: 0,
      boost: 0,
      facing: i === 0 ? 0 : Math.PI,
      waitForRelease: false,
      x,
      y: 147,
      throwAngle: 0,
      rest: 0,
      dash: 0,
      direction: 0,
      volleys: 0,
      meter: 25,
      guard: 0,
      rapid: 0,
      flash: 0,
      used: 0,
      closes: 0,
      shots: 0,
      hits: 0,
      cover: 0,
      near: -10,
      ammo: capacity,
      refill: 0,
      hit: 0,
      cool: 0,
      score: 0,
    })),
    balls: [] as {
      x: number;
      y: number;
      dx: number;
      dy: number;
      side: number;
      age: number;
      skimmed?: boolean;
      flight?: number;
      fast?: boolean;
      special?: boolean;
    }[],
  };
}
export type Fight = ReturnType<typeof initial>;
export const over = (s: Fight) =>
  (s.sudden
    ? s.players[0].score !== s.players[1].score || s.time >= duration + 15
    : s.time >= duration) || s.players.some((p) => p.score >= 5);
const clamp = (x: number, min: number, max: number) =>
  Math.max(min, Math.min(max, x));
export type ThrowTap = number | "auto" | "lob" | "fast" | undefined;
export function giftSpot(s: Fight, n: number) {
  const spots = [
    { x: 200, y: 147 },
    { x: 200, y: 78 },
    { x: 200, y: 216 },
    { x: 146, y: 147 },
    { x: 254, y: 147 },
  ].filter((q) => walkable(s, q) && !blocked(s, q, q, 14));
  return spots[(n + s.map) % spots.length];
}
function landingDistance(from: Point, to: Point, target: Point) {
  const distance = Math.hypot(to.x - target.x, to.y - target.y);
  return {
    distance,
    passing: distance > Math.hypot(from.x - target.x, from.y - target.y),
  };
}

// In the target's reference frame, the ball travels along a single segment.
// Stop at the first bank so a later contact cannot reach through cover.
function approach(
  from: Point,
  to: Point,
  start: Point,
  end: Point,
  limit: number,
) {
  const x = from.x - start.x,
    y = from.y - start.y;
  const dx = to.x - end.x - x,
    dy = to.y - end.y - y;
  const length2 = dx * dx + dy * dy;
  const t = length2 ? -(x * dx + y * dy) / length2 : Infinity;
  const nearest = clamp(t, 0, Math.min(1, limit));
  return {
    distance: Math.hypot(x + dx * nearest, y + dy * nearest),
    passing: t < 1,
  };
}
export function step(
  s: Fight,
  keys: number[],
  dt: number,
  cast: Fighter[],
  taps: ThrowTap[] = [],
) {
  if (over(s) || s.pausedBy >= 0) return;
  if (s.boss && s.players[0].score >= 3 && !s.raging) {
    if (!s.drink) {
      s.guestBall = null;
      s.nextRound = Math.max(s.nextRound, s.time + 2);
      s.drink = lastCallSeconds;
      for (const p of s.players) p.dash = p.hit = 0;
    }
    taps.length = 0;
    s.balls.length = 0;
    s.drink = Math.max(0, s.drink - dt);
    if (!s.drink) {
      s.raging = true;
      Object.assign(s.players[1], {
        rest: 0,
        ammo: capacity,
        cool: 0.35,
        volleys: 0,
      });
    }
    return;
  }
  s.time += dt;
  if (s.time < 0) return;
  if (s.time >= duration && !s.sudden) {
    if (s.players[0].score !== s.players[1].score) return;
    s.sudden = true;
    s.gift = null;
    for (const p of s.players) p.ammo = capacity;
  }
  if (s.sudden) {
    const count = 2 + Math.floor((s.time - duration) / 2) * 2;
    s.hp.fill(0, 0, Math.min(count, s.hp.length));
  }
  const stage = theme(s.map);
  stageTick(s, dt);
  if (s.gift && s.time >= s.gift.expires) s.gift = null;
  if (!s.sudden && s.time >= s.nextGift) {
    const n = (s.nextGift - 12) / 18;
    s.nextGift += 18;
    const spot = giftSpot(s, n);
    if (spot)
      s.gift = {
        ...spot,
        type: n % 2 ? "speed" : "twin",
        expires: s.time + 10,
      };
  }
  const starts = s.players.map(({ x, y, warped }) => ({ x, y, warped }));
  const existing = s.balls.length;
  s.players.forEach((p, i) => {
    p.guard = Math.max(0, p.guard - dt);
    p.rapid = Math.max(0, p.rapid - dt);
    p.flash = Math.max(0, p.flash - dt);
    p.twin = Math.max(0, p.twin - dt);
    p.boost = Math.max(0, p.boost - dt);
    const wild = i === 1 && s.raging;
    p.stun = Math.max(0, p.stun - dt);
    p.effectTime = Math.max(0, p.effectTime - dt);
    const k = p.stun ? 0 : keys[i],
      moveX = Number(!!(k & 2)) - Number(!!(k & 1)),
      moveY = Number(!!(k & 8)) - Number(!!(k & 4));
    if (moveX || moveY) p.facing = Math.atan2(moveY, moveX);
    p.rest = Math.max(
      0,
      p.rest - dt * (stage === 6 ? 1.5 : 1) * (cast[i] === "royal" ? 1.25 : 1),
    );
    if (k & 32 && !p.rest) {
      p.rest = wild ? 1.25 : dashRest;
      p.dash = 0.16;
      p.direction = p.facing;
    }
    const fast = p.dash > 0;
    const dx = fast ? Math.round(Math.cos(p.direction)) : moveX;
    const dy = fast ? Math.round(Math.sin(p.direction)) : moveY;
    p.dash = Math.max(0, p.dash - dt);
    const who = cast[i];
    const speed =
      dt *
      (stage === 5 && !fast && Math.abs(p.y - 147) <= 18 ? 1.4 : 1) *
      (p.boost && !fast ? 1.3 : 1) *
      (dx && dy ? Math.SQRT1_2 : 1) *
      (fast ? 238 : wild ? 96 : (76 * ((k >> 6) & 31 || 31)) / 31) *
      (fast
        ? 1
        : who === "pigeon"
          ? 1.19
          : who === "rabbit" && dx && dy
            ? 1.38
            : who === "deer" && dx
              ? 1.29
              : who === "penguin" && dy
                ? 1.27
                : 1);
    const other = s.players[1 - i];
    const can = (x: number, y: number) =>
      canEnter(s, p, { x, y }) &&
      walkable(s, { x, y }) &&
      Math.hypot(x - other.x, y - other.y) > 19;
    const oldX = p.x,
      oldY = p.y;
    const glide = stage === 1 && !fast ? Math.exp(-dt * 7) : 0;
    p.vx = dx ? (dx * speed) / dt : p.vx * glide;
    p.vy = dy ? (dy * speed) / dt : p.vy * glide;
    if (Math.abs(p.vx) < 1) p.vx = 0;
    if (Math.abs(p.vy) < 1) p.vy = 0;
    if (can(p.x + p.vx * dt, p.y)) p.x += p.vx * dt;
    else p.vx = 0;
    if (can(p.x, p.y + p.vy * dt)) p.y += p.vy * dt;
    else p.vy = 0;
    // Keep sliding along an edge, with a small assist near exposed corners.
    if (!fast && p.x === oldX && p.y === oldY && !!dx !== !!dy) {
      for (const side of [-1, 1]) {
        const sx = side * Math.abs(dy),
          sy = side * Math.abs(dx);
        if (
          can(p.x + sx * 5 + dx * speed, p.y + sy * 5 + dy * speed) &&
          can(p.x + sx * speed, p.y + sy * speed)
        ) {
          p.x += sx * speed;
          p.y += sy * speed;
          break;
        }
      }
    }
    stageMove(s, p, other, dt);
    if (s.gift && Math.hypot(s.gift.x - p.x, s.gift.y - p.y) < 16) {
      if (s.gift.type === "twin") p.twin = 7;
      else p.boost = 7;
      s.gift = null;
    }
    p.hit = Math.max(0, p.hit - dt);
    p.cool = Math.max(0, p.cool - dt);
  });
  s.players.forEach((p, i) => {
    const other = s.players[1 - i];

    const covered = shelter(s, p, other);
    if (covered) p.cover += dt;
    // Holding throw on empty shouldn't spend the first refill immediately.
    if (!(keys[i] & 16) || !covered) p.waitForRelease = false;
    else if (!p.ammo) p.waitForRelease = true;
    if (p.ammo < capacity && (covered || s.sudden || !s.hp.some(Boolean))) {
      p.refill +=
        dt *
        (stage === 4 ? 1.5 : 1) *
        (s.boss && i === 1
          ? 1.6
          : cast[i] === "shrimp"
            ? 0.78
            : cast[i] === "capy"
              ? 1.45
              : 1);
      if (p.refill >= refillSeconds) {
        p.ammo++;
        p.refill = 0;
      }
    } else p.refill = 0;
    const tap = taps[i];
    // Resolve on the host after meter gains from the previous simulation tick.
    // The boss has a separate transformation and attack cycle.
    if (p.meter >= 100 && !(s.boss && i === 1)) {
      taps[i] = undefined;
      const m = moves[cast[i]];
      p.meter = 0;
      p.used++;
      p.flash = 1;
      if (m.guard) p.guard = m.guard;
      if (m.boost) {
        p.boost = Math.max(p.boost, m.boost);
        p.rest = 0;
      }
      if (m.refill) p.ammo = capacity;
      if (m.reload) {
        p.rapid = m.reload;
        p.cool = 0;
      }
      if (m.speed || m.angles || m.lob) {
        const hidden = s.real && blocked(s, p, other);
        const aim = hidden
          ? p.facing
          : Math.atan2(other.y - p.y, other.x - p.x);
        const distance = hidden
          ? 150
          : Math.hypot(other.y - p.y, other.x - p.x);
        const flight = Math.max(0.6, distance / (stage === 3 ? 120 : 158));
        const speed = m.lob ? distance / flight : (m.speed ?? 202);
        p.volleys++;
        p.shots++;
        p.throwAngle = aim;
        p.cool = 0.62;
        for (const angle of m.angles ?? [0])
          s.balls.push({
            x: p.x,
            y: p.y,
            dx: Math.cos(aim + angle) * speed,
            dy: Math.sin(aim + angle) * speed,
            side: i,
            age: 0,
            special: true,
            ...(m.lob ? { flight } : {}),
          });
      }
      return;
    }
    if (p.stun || !p.ammo) {
      taps[i] = undefined;
      return;
    }
    if (p.waitForRelease && tap === undefined) return;
    if (
      (tap !== undefined || keys[i] & 16) &&
      !p.cool &&
      p.hit < (cast[i] === "snow" && !(s.boss && i === 1) ? 1.07 : 0.48)
    ) {
      const who = cast[i];
      const freeAim =
        typeof tap === "number" || (s.real && blocked(s, p, other));
      const aim =
        typeof tap === "number"
          ? tap
          : freeAim
            ? p.facing
            : Math.atan2(other.y - p.y, other.x - p.x);
      const king = s.boss && i === 1;
      p.volleys++;
      p.shots++;
      p.throwAngle = aim;
      taps[i] = undefined;
      const normalSpeed = king
        ? s.raging
          ? 225
          : 190
        : who === "shrimp"
          ? 158
          : who === "radish"
            ? 222
            : who === "capy"
              ? 168
              : who === "toast"
                ? 180
                : 186;
      const lob = tap === "lob";
      const distance = freeAim ? 150 : Math.hypot(p.x - other.x, p.y - other.y);
      const flight = Math.max(0.65, distance / (stage === 3 ? 96 : 126));
      const speed = lob
        ? distance / flight
        : normalSpeed * (tap === "fast" ? 1.6 : 1);
      const angles = lob
        ? [0]
        : king
          ? s.raging
            ? p.volleys % 2
              ? [0, -0.16, 0.16, -0.32, 0.32]
              : [0, -0.1, 0.1]
            : p.volleys % 3 === 1
              ? [-0.34, -0.17, 0, 0.17, 0.34]
              : [0]
          : who === "shrimp"
            ? p.ammo >= 3
              ? [-0.155, 0, 0.155]
              : p.ammo === 2
                ? [-0.11, 0.11]
                : [0]
            : who === "sushi"
              ? [0, Math.sin(s.time * 4) > 0 ? 0.16 : -0.16]
              : who === "santa"
                ? [-0.035, 0.035]
                : who === "fox"
                  ? [
                      0,
                      freeAim
                        ? p.y > 147
                          ? 0.5
                          : -0.5
                        : Math.atan2(
                            2 * (p.y > 147 ? 225 : 68) - other.y - p.y,
                            other.x - p.x,
                          ) - aim,
                    ]
                  : [0];
      const cost = who === "shrimp" ? angles.length : 1;
      if (p.twin && !king) angles.push(angles.length === 1 ? 0.13 : -0.1);
      for (const offset of angles) {
        const angle = aim + offset;
        s.balls.push({
          x: p.x,
          y: p.y,
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          side: i,
          age: 0,
          ...(lob ? { flight } : {}),
          ...(tap === "fast" ? { fast: true } : {}),
        });
      }
      p.ammo -= cost;
      p.cool = p.rapid
        ? 0.16
        : lob
          ? 1.05
          : king
            ? s.raging
              ? 0.65
              : angles.length > 1
                ? 1.35
                : 0.72
            : who === "cat"
              ? 0.45
              : who === "shrimp"
                ? 1.24
                : angles.length > 1
                  ? 0.8
                  : 0.64;
    }
  });
  const car = stage === 5 && !s.boss && !s.sudden ? train(s.time) : null;
  s.balls = s.balls.filter((b, index) => {
    const who = cast[b.side];
    b.age += dt;
    const target = s.players[1 - b.side];
    if (!b.flight && who === "alien" && !blocked(s, b, target, 2)) {
      const heading = Math.atan2(b.dy, b.dx),
        delta = Math.atan2(target.y - b.y, target.x - b.x) - heading;
      const angle =
        heading +
        clamp(
          Math.atan2(Math.sin(delta), Math.cos(delta)),
          -0.75 * dt,
          0.75 * dt,
        );
      const speed = Math.hypot(b.dx, b.dy);
      b.dx = Math.cos(angle) * speed;
      b.dy = Math.sin(angle) * speed;
    }
    if (!b.flight && who === "toast") {
      b.dx *= 1 + 0.68 * dt;
      b.dy *= 1 + 0.68 * dt;
    }
    const from = { x: b.x, y: b.y };
    const wave =
      !b.flight && who === "pudding" ? 0.4 * Math.cos(b.age * 18) : 0;
    const drift = wind(s.map, s.time);
    b.x += (b.dx - b.dy * wave + drift) * dt;
    b.y += (b.dy + b.dx * wave) * dt;
    if (car && (!b.flight || b.age >= b.flight) && onTrain(b, car, 3))
      return false;
    if (b.flight && b.age < b.flight) return true;
    // Lobs only collide at landing. Wavy shots still straighten near cover.
    let wall = b.flight ? firstImpact(s, b, b, 1) : firstImpact(s, from, b, 4);
    if (wave && wall.index >= 0) {
      b.x = from.x + b.dx * dt;
      b.y = from.y + b.dy * dt;
      wall = firstImpact(s, from, b, 4);
    }
    if (
      !b.flight &&
      who === "fox" &&
      ((b.y < 61 && b.dy < 0) || (b.y > 233 && b.dy > 0))
    )
      b.dy *= -1;
    const start = starts[1 - b.side];
    // New throws spawn after player movement. A warp is not a dash across the map.
    const stationary = index >= existing || (target.warped && !start.warped);
    const { distance, passing } = b.flight
      ? landingDistance(from, b, target)
      : approach(from, b, stationary ? target : start, target, wall.time);
    const contact = (b.flight ? 15 : 8) + ballRadius(who, b);
    if (
      wall.index >= 0 &&
      (b.flight || wall.time === 0 || distance >= contact)
    ) {
      s.hp[wall.index] = Math.max(
        0,
        s.hp[wall.index] - (b.flight || b.fast || b.special ? 2 : 1),
      );
      return false;
    }
    if (target.guard && distance < contact) return false;

    if (distance < contact) {
      if (!target.hit) {
        target.hit =
          cast[1 - b.side] === "snow" && !(s.boss && b.side === 0)
            ? 1.37
            : 0.78;
        s.players[b.side].score++;
        target.meter = Math.min(100, target.meter + 30);
        const shooter = s.players[b.side];
        shooter.hits++;
        shooter.meter = Math.min(100, shooter.meter + 15);
      }
      return false;
    }
    if (
      !b.skimmed &&
      !target.hit &&
      distance < contact + 5 &&
      passing &&
      !blocked(s, b, target)
    ) {
      b.skimmed = true;
      if (s.time - target.near > 0.45) {
        target.closes++;
        target.meter = Math.min(100, target.meter + 35);
        target.near = s.time;
        target.rest = 0;
      }
    }
    return (
      !b.flight && b.age < 3 && b.x > -20 && b.x < 420 && b.y > 54 && b.y < 243
    );
  });
  if (s.guests && !over(s)) guestLanding(s, cast);
}
// Only a bounded snapshot of the arena is accepted from the other tab.
export function snapshot(v: Fight) {
  return (
    v &&
    Number.isInteger(v.map) &&
    !!fields[v.map] &&
    typeof v.real === "boolean" &&
    Number.isFinite(v.time) &&
    v.time >= -2 &&
    v.time <= duration + 15.1 &&
    typeof v.sudden === "boolean" &&
    Array.isArray(v.hp) &&
    v.hp.length === fields[v.map].length &&
    v.hp.every((x) => Number.isInteger(x) && x >= 0 && x <= 5) &&
    (v.gift === null ||
      (v.gift &&
        [v.gift.x, v.gift.y, v.gift.expires].every(Number.isFinite) &&
        ["speed", "twin"].includes(v.gift.type))) &&
    v.boss === false &&
    Number.isFinite(v.nextGift) &&
    v.guestBall === null &&
    Array.isArray(v.falls) &&
    v.falls.length <= 2 &&
    v.falls.every((f) => f && [f.x, f.y, f.at].every(Number.isFinite)) &&
    (v.charm === null ||
      (v.charm && Number.isFinite(v.charm.x) && Number.isFinite(v.charm.y))) &&
    [-1, 0, 1].includes(v.pausedBy) &&
    v.drink === 0 &&
    v.raging === false &&
    Array.isArray(v.players) &&
    v.players.length === 2 &&
    v.players.every(
      (p) =>
        p &&
        [
          p.stun,
          p.effectTime,
          p.soak,
          p.x,
          p.guard,
          p.flash,
          p.rapid,
          p.used,
          p.closes,
          p.shots,
          p.hits,
          p.cover,
          p.vx,
          p.vy,
          p.boost,
          p.twin,
          p.y,
          p.hit,
          p.cool,
          p.score,
          p.refill,
          p.facing,
          p.rest,
          p.direction,
          p.dash,
          p.volleys,
          p.near,
        ].every(Number.isFinite) &&
        typeof p.warped === "boolean" &&
        ["", "GUARD", "SPEED", "REFILL", "BONK!", "SPA +5", "WARP"].includes(
          p.effect,
        ) &&
        (p.throwAngle === undefined || Number.isFinite(p.throwAngle)) &&
        Number.isFinite(p.meter) &&
        p.meter >= 0 &&
        p.meter <= 100 &&
        Number.isInteger(p.ammo) &&
        p.ammo >= 0 &&
        p.ammo <= capacity &&
        Number.isInteger(p.score) &&
        p.score >= 0 &&
        p.score <= 5,
    ) &&
    Array.isArray(v.balls) &&
    v.balls.length <= 40 &&
    v.balls.every(
      (b) =>
        b &&
        [b.x, b.y, b.dx, b.dy, b.age].every(Number.isFinite) &&
        (b.flight === undefined ||
          (Number.isFinite(b.flight) && b.flight >= 0.6 && b.flight < 6)) &&
        (b.special === undefined || typeof b.special === "boolean") &&
        (b.side === 0 || b.side === 1),
    )
  );
}

export const radius = (who: Fighter) =>
  who === "bear" ? 8 : who === "capy" ? 9 : 4;

export function ballRadius(id: Fighter, b: Fight["balls"][number]) {
  return b.special ? (moves[id].size ?? radius(id)) : radius(id);
}
