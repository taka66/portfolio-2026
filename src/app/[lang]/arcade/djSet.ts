import { projectile, flyingCap } from "./projectiles";
import { clamp, W, H } from "./field";
import type { Shift, Point } from "./game";

export const moves = [
  "drop",
  "cap",
  "shot",
  "bass",
  "tickets",
  "remix",
] as const;
type Move = (typeof moves)[number];
type Hazard = Point & { kind: Move; r: number; live: boolean; side: number };
const deck = { x: W / 2, y: -28 };

export class DjSet {
  move: Move = "drop";
  next = 12;
  age = 10;
  stage = 0;
  repeat = false;
  turn = 0;
  lucky = false;
  miss = false;
  origin: Point = deck;
  aim: Point = { x: 0, y: 0 };
  beat = 60 / 142;
  hazards: Hazard[] = [];
  get active() {
    return this.age < 4.6;
  }
  get quiet() {
    return this.move === "bass" && this.age > 0.55 && this.age < 1.25;
  }
  get pose() {
    const t = this.age;
    if (!this.active) return 1;
    switch (this.move) {
      case "shot":
        return t < 1.4 ? 2 : 3;
      case "cap":
        return t < 1 ? 3 : t < 3.5 ? 4 : this.miss ? 5 : 1;
      case "bass":
        return t < 1.25 ? 0 : 5;
      case "tickets":
      case "remix":
        return t < 1.6
          ? 6
          : this.lucky
            ? 1
            : this.move === "remix" && t > 2.1
              ? Math.floor(t / this.beat) % 2
              : 7;
      default:
        return Math.floor(t / this.beat) % 2;
    }
  }
  cue(en: boolean) {
    const t = this.age;
    return {
      drop: ["左右にノれ！", "DROP THE BEAT!"],
      cap: this.miss && t >= 3.5 ? ["痛っ！", "OUCH!"] : ["くらえ！", "CATCH!"],
      shot:
        t < 0.7
          ? ["もう一杯！", "ONE MORE!"]
          : ["もう飲めねーよ！", "NO MORE SHOTS!"],
      bass:
        t < 1.25 ? ["やべっ…", "Oops…"] : ["爆音！ 外側へ！", "BASS! GET OUT!"],
      tickets:
        t < 1
          ? ["差せよォォ！", "GO! GO!"]
          : this.lucky
            ? ["当たった！", "JACKPOT!"]
            : t < 1.6
              ? ["…4着", "4TH…"]
              : ["ふざけんなぁぁ！", "NO WAY!"],
      remix:
        t < 1
          ? ["もう一曲だけ！", "ONE MORE TRACK!"]
          : ["4着！？ DROP!!", "4TH!? DROP!!"],
    }[this.move][+en];
  }
  start(s: Shift, move: Move) {
    this.age = 0;
    this.move = move;
    this.origin = s.finale ? { x: s.finale.x, y: s.finale.y } : deck;
    this.aim = { ...s.p };
    this.lucky = move === "tickets" && s.random() < 0.08;
    this.miss = move === "cap" && this.stage >= 3 && s.random() < 0.35;
    this.beat = 60 / (s.finale ? 156.9 : 142);
    this.next = s.time + (s.finale ? 5.1 : 16 - 1.5 * this.stage);
    this.hazards.length = 0;
    s.sound("bell");
  }
  end() {
    this.hazards.length = 0;
    this.age = 10;
  }
  tick(s: Shift, dt: number) {
    const boss = s.finale;
    if (boss && boss.hp <= 0) {
      this.end();
      return;
    }
    if (s.encore.cut) {
      this.next += dt;
      return;
    }
    if (s.time >= this.next) {
      const phase = boss
        ? Math.max(3, Math.floor(5 * (1 - boss.hp / boss.max)))
        : Math.floor(s.floor.tour ? (s.time - 400) / 36 : s.time / 120);
      this.stage = this.repeat ? 4 : clamp(phase, 0, 4);
      this.start(s, moves[this.turn++ % [1, 2, 3, 5, 6][this.stage]]);
    }
    const t = (this.age += dt);
    this.hazards.length = 0;
    if (!this.active) return;
    const { x, y } = this.origin,
      aim = this.aim;
    const mark = (
      kind: Move,
      x: number,
      y: number,
      r: number,
      live = true,
      side = 0,
    ) => this.hazards.push({ kind, x, y, r, live, side });
    if (this.move === "drop" || this.move === "remix") {
      for (let i = 0; i < 3; i++) {
        const elapsed = t - (3 + i * 2) * this.beat;
        if (elapsed < -0.65 || elapsed > 0.36) continue;
        if (elapsed >= 0 && elapsed < dt) s.sound("bell");
        for (const side of [-1, 1]) {
          if (i < 2 && side !== (i ? 1 : -1)) continue;
          mark(
            "drop",
            clamp(aim.x, 132, W - 132) + side * (i === 2 ? 102 : 64),
            0,
            64,
            elapsed >= 0,
            side,
          );
        }
      }
    }
    if (this.move === "cap" && t < 3.5) {
      const k = Math.sin((Math.max(0, t - 1) * Math.PI) / 2.5);
      mark(
        "cap",
        x + (aim.x - x) * 1.25 * k,
        y + (aim.y - y) * 1.25 * k,
        22,
        t >= 1,
      );
      if (t < 1) mark("cap", aim.x, aim.y, 22, false);
    }
    if (this.move === "shot") {
      const k = clamp((t - 1.4) / 0.7, 0, 1);
      mark("shot", aim.x, aim.y, 44, t >= 2.1);
      if (t >= 1.4 && t < 2.1)
        mark(
          "shot",
          x + (aim.x - x) * k,
          y + (aim.y - y) * k - 240 * k * (1 - k),
          9,
          false,
        );
    }
    if (this.move === "bass") {
      if (t >= 1.25 && t - dt < 1.25) {
        s.shake = 0.22;
        s.sound("boss");
      }
      if (t < 2.65)
        mark(
          "bass",
          x,
          y,
          t < 1.25 ? 194 : Math.min(194, 140 * (t - 1.25)),
          t >= 1.25,
        );
    }
    if (
      (this.move === "tickets" || this.move === "remix") &&
      !this.lucky &&
      t >= 1.6
    ) {
      for (let i = 0; i < 24; i++) {
        const fall = (t - 1.6 - (i % 3) * 0.34) * 310;
        if (fall >= 0 && fall < H + 30)
          mark(
            "tickets",
            ((i * 257) % W) + 32 * Math.sin(i + fall / 54),
            fall,
            14,
          );
      }
    }
    if (
      boss &&
      (this.move === "bass" ||
        (this.move === "cap" && t < 3.5) ||
        (this.move === "shot" && t < 1.4) ||
        this.lucky ||
        (this.miss && t >= 3.5))
    )
      boss.dazed = Math.max(boss.dazed, 0.18);
    if (
      s.hurt ||
      !this.hazards.some((h) => {
        if (!h.live) return false;
        if (h.kind === "drop") return Math.abs(h.x - s.p.x) < h.r;
        const d = Math.hypot(h.x - s.p.x, h.y - s.p.y);
        return h.kind === "bass" ? Math.abs(d - h.r) < 14 : d < h.r;
      })
    )
      return;
    s.hp = Math.max(0, s.hp - 12);
    s.hurt = 0.9;
    s.shake = 0.13;
    s.floor.chain = 0;
    s.sound("hurt");
    if (!s.hp) {
      s.mode = "lost";
      s.sound("stop");
    }
  }
}

export function drawHeadliner(
  c: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  set: DjSet,
  x: number,
  y: number,
  size: number,
) {
  const tap = set.move === "shot" && set.age < 0.7;
  const pose = tap ? Math.floor(set.age * 5) % 2 : set.pose,
    cell = tap ? 240 : 128;
  c.save();
  c.drawImage(
    images[tap ? 11 : 10],
    (pose % 4) * cell,
    Math.floor(pose / 4) * cell,
    cell,
    cell,
    x - size * 0.5,
    y - size + 6,
    size,
    size,
  );
  c.fillStyle = "#100d23";
  c.fillRect(x - size * 0.46, y - 10, size * 0.92, 17);
  c.fillStyle = "#bf4afa";
  c.fillRect(x - size * 0.46, y - 10, size * 0.92, 2);
  for (let i = -5; i <= 5; i++) {
    c.fillStyle = i % 2 ? "#43ffe2" : "#ff4589";
    c.fillRect(x + i * size * 0.075 - 2, y - 4, 4, 3 + ((i + 6) % 4));
  }
  c.restore();
}
export function drawSet(
  c: CanvasRenderingContext2D,
  set: DjSet,
  reduce: boolean,
  cap: HTMLImageElement,
  props: HTMLImageElement,
) {
  for (const h of set.hazards) {
    c.save();
    c.translate(h.x, h.y);
    c.lineWidth = h.live ? 4 : 2;
    c.strokeStyle = h.live ? "#fff4ac" : "#ffd13f";
    if (!h.live) c.setLineDash([7, 5]);
    if (h.kind === "drop") {
      c.fillStyle = h.live ? "#ff167a80" : "#ff27812b";
      c.fillRect(-h.r, 0, h.r * 2, H);
      c.strokeRect(-h.r, 0, h.r * 2, H);
      c.scale(h.side, 1);
      for (let y = 32; y < H; y += 64) {
        c.beginPath();
        c.moveTo(-9, y - 12);
        c.lineTo(6, y);
        c.lineTo(-9, y + 12);
        c.stroke();
      }
    } else if (h.kind === "tickets") {
      if (!reduce) c.rotate(Math.sin(h.y / 27 + h.x) * 0.8);
      projectile(c, props, "ticket", 34);
    } else if (h.kind === "cap" && h.live) {
      flyingCap(c, cap, set.age - 1, reduce);
    } else if (h.kind === "shot" && h.r === 9) {
      if (!reduce) c.rotate((set.age - 1.4) * 9);
      projectile(c, props, "jager", 44);
    } else if (h.kind === "shot" && h.live) {
      const t = Math.min(1, (set.age - 2.1) / 0.42);
      c.beginPath();
      c.arc(0, 0, h.r, 0, Math.PI * 2);
      c.fillStyle = "#ae421884";
      c.fill();
      c.stroke();
      for (let j = 0; j < 16; j++) {
        const a = (j * Math.PI) / 8,
          r = (reduce ? 1 : t) * (j % 2 ? 28 : 38);
        const x = Math.round(Math.cos(a) * r),
          y = Math.round(
            Math.sin(a) * r - (reduce ? 0 : 12 * Math.sin(t * Math.PI)),
          );
        c.fillStyle = "#ff821c";
        c.fillRect(x - 3, y - 3, 6, 6);
        c.fillStyle = "#ffe17d";
        c.fillRect(x - 2, y - 3, 3, 2);
      }
      projectile(c, props, "shot", 38);
    } else {
      c.beginPath();
      c.arc(0, 0, h.r, 0, Math.PI * 2);
      if (h.kind === "bass" && h.live) {
        c.strokeStyle = "#ff38a480";
        c.lineWidth = 28;
        c.stroke();
        c.strokeStyle = "#fff";
        c.lineWidth = 3;
      } else {
        c.fillStyle = h.live ? "#81ff5180" : "#ffd23e19";
        c.fill();
      }
      c.stroke();
    }
    c.restore();
  }
}

// Four stride cells followed by three rows of attack poses. Keep the
// cap off for precisely the flight interval used by the hazard.
export function floorPose(set: DjSet, step: number, reduce = false) {
  const t = set.age,
    walk = reduce ? 1 : Math.floor(step) & 3;
  if (!set.active) return walk;
  const beat = t / set.beat;
  const sway = danceFrame(beat, reduce);
  switch (set.move) {
    case "cap":
      return t < 0.72 ? 4 : t < 1 ? 7 : t < 3.5 ? 8 : set.miss ? 9 : walk;
    case "shot":
      return t < 1.4 ? 6 : t < 1.85 ? 7 : walk;
    case "bass":
      return t < 1.25 || t > 2.65 ? 10 : 11;
    case "tickets":
      return t < 1 ? 12 : set.lucky ? 15 : t < 1.6 ? 13 : t < 2.15 ? 14 : walk;
    case "remix":
      return t < 1 ? 15 : t < 1.6 ? 13 : t < 2.15 ? 14 : sway;
    case "drop":
      return beat < 8 ? sway : walk;
  }
}

// Rows 5 and 6 form a four-beat loop. The deep poses land on
// beats three (left) and five (right), matching the two danger lanes.
export function danceFrame(beat: number, reduce: boolean) {
  return 16 + (reduce ? 0 : Math.round(Math.max(0, beat) * 2) % 8);
}
export function drawFloorDj(
  c: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  frame: number,
  x: number,
  y: number,
  size: number,
  facing = 1,
  flash = false,
  airborne = false,
) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  // Dance poses face the audience, independent of the player’s position.
  if (frame < 16) c.scale(facing, 1);
  if (!airborne) {
    c.fillStyle = "#10082488";
    c.beginPath();
    c.ellipse(0, size * 0.414, size * 0.29, size * 0.064, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (flash) c.filter = "brightness(1.8)";
  c.drawImage(
    images[12],
    (frame % 4) * 128,
    Math.floor(frame / 4) * 128,
    128,
    128,
    -size / 2,
    -size * 0.53,
    size,
    size,
  );
  c.restore();
}
