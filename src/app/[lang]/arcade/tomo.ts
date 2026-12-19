import { causes } from "./combat";
import { accents } from "./tomoPixels";
export { drawTomoMoves } from "./tomoPixels";
import type { Shift, Guest, Point } from "./game";
import { clamp, W, H, viewLeft } from "./field";
import { clearSeats } from "./karaoke";

export const moves = [
  "quick",
  "toast",
  "sake",
  "flirt",
  "lecture",
  "guitar",
  "kick",
  "poker",
  "hot",
  "bill",
  "song",
  "farewell",
  "hair",
  "climb",
  "brood",
  "bike",
] as const;
type Move = (typeof moves)[number];
const cues: Record<Move, [string, string]> = {
  quick: ["まず飲もー！", "First round!"],
  guitar: ["アコギで弾き語り", "Acoustic solo"],
  toast: ["てか飲もー！", "Let's drink!"],
  sake: ["日本酒、いくよ！", "Sake incoming!"],
  flirt: ["隣、いい？", "Mind if I join you?"],
  lecture: ["精米歩合って、実はね…", "Let me explain rice polishing…"],
  kick: ["俺だったら決めてたなー", "I’d have scored that!"],
  poker: ["オールイン！", "All in!"],
  hot: ["熱燗お待ち！", "Hot sake!"],
  bill: ["どれにします？", "Which one?"],
  farewell: ["俺もう帰ります", "I'm going home!"],
  hair: ["俺髪切ります", "Time for a haircut!"],
  climb: ["鍵と財布無くし", "Lost my keys and wallet!"],
  bike: ["泥酔・自転車にしがみつく", "Drunken bike grab!"],
  brood: ["ちょっと考えさせて", "Lost in thought"],
  song: ["メロいカラオケ", "Sweet serenade"],
};
const runEnd = 0.4,
  turnAt = 0.97,
  leapAt = 1.16,
  landAt = 1.45,
  revealAt = 1.25;
const rushAt = 1,
  crashAt = 1.9,
  napAt = 3.15,
  wakeAt = 5;
export class Tomo {
  viewWidth = 0;
  airborne(t: number) {
    return this.move === "climb" && t >= this.start && t - this.start < landAt;
  }
  private edge(playerX: number) {
    if (!this.viewWidth) return this.away < 0 ? 14 : W - 14;
    const left = viewLeft(playerX, this.viewWidth);
    return this.away < 0 ? left + 14 : left + this.viewWidth - 14;
  }
  wake(t: number) {
    if (
      this.move === "bike" &&
      t - this.start >= napAt &&
      t - this.start < wakeAt
    ) {
      this.start = -Infinity;
      this.next = t + 0.55;
      this.result = undefined;
    }
  }
  private bike(s: Shift, b: Guest, age: number) {
    if (age < rushAt || age >= wakeAt) return false;
    const goal = this.marks[0];
    if (age < crashAt || !this.fired) {
      this.result = ["止まらない！", "Can't stop!"];
      const k = Math.min(1, (age - rushAt) / (crashAt - rushAt));
      b.x = this.from.x + (goal.x - this.from.x) * k;
      b.y = this.from.y + (goal.y - this.from.y) * k;
      if (age >= crashAt) {
        clearSeats(b, b.r);
        this.fired = true;
      }
      if (
        !this.applied &&
        !s.staff.riding &&
        !s.mune.car.riding &&
        Math.abs(b.x - s.p.x) < 42 &&
        Math.abs(b.y - s.p.y) < 22
      ) {
        this.applied = true;
        return s.takeHit(14, 0.6, 0.15, causes.bike, this.from);
      }
    }
    if (age >= napAt) {
      this.result = ["寝落ち・回復中", "Sleeping…"];
      const pulses = Math.min(4, Math.floor((age - napAt) / 0.4));
      if (pulses > this.charged) {
        const gain = Math.min(
          b.max - b.hp,
          (pulses - this.charged) * Math.ceil(b.max * 0.01),
        );
        b.hp += gain;
        this.charged = pulses;
        if (gain > 0) s.fx(b, 22, "#5dfac2", "+" + gain, 0.36);
      }
    } else if (age >= crashAt) this.result = ["足、抜けない！", "I'm stuck!"];
    return false;
  }
  anchor: Point = { x: 0, y: 0 };
  away = 1;
  private planEscape(b: Guest, target: Point) {
    this.away = target.x >= b.x ? -1 : 1;
    if (this.move === "climb") {
      this.anchor = { x: this.edge(target.x), y: clamp(b.y, 110, H - b.r) };
      return;
    }
    // Prefer running away horizontally. Near a corner, take the clear aisle.
    let best = -Infinity;
    for (const angle of [
      0,
      0.55,
      -0.55,
      1.15,
      -1.15,
      Math.PI / 2,
      -Math.PI / 2,
    ]) {
      const candidate = { x: b.x, y: b.y };
      for (let i = 0; i < 8; i++) {
        candidate.x = clamp(
          candidate.x + this.away * Math.cos(angle) * 7,
          b.r,
          W - b.r,
        );
        candidate.y = clamp(candidate.y + Math.sin(angle) * 7, b.r, H - b.r);
        clearSeats(candidate, b.r);
      }
      const score =
        Math.hypot(candidate.x - target.x, candidate.y - target.y) +
        0.5 * Math.hypot(candidate.x - b.x, candidate.y - b.y);
      if (score > best) {
        best = score;
        this.anchor = candidate;
      }
    }
  }
  encore = false;
  move: Move = "toast";
  start = -Infinity;
  next = 0;
  locked = 0;
  slowed = 0;
  boost = 0;
  turn = 0;
  from: Point = { x: 0, y: 0 };
  marks: Point[] = [];
  fired = false;
  fans: Point[] = [];
  applied = false;
  charged = 0;
  won = false;
  rivals: Guest[] = [];
  clash = -Infinity;
  get duration() {
    if (this.move === "quick") return 0.48;
    if (this.move === "guitar") return 1.35;
    if (this.move === "bike") return wakeAt;
    return this.move === "climb"
      ? landAt
      : this.move === "farewell"
        ? revealAt
        : 0.95;
  }
  guarded(t: number) {
    return this.move === "brood" && t >= this.start && t - this.start < 1.55;
  }
  busy(t: number) {
    if (this.move === "quick" || this.move === "guitar")
      return t - this.start < this.duration + 0.32;
    if (this.move === "bike") return t - this.start < wakeAt;
    return (
      t - this.start <
      (this.move === "climb"
        ? 1.89
        : this.move === "hair" || this.move === "farewell"
          ? 1.84
          : this.move === "brood"
            ? 1.55
            : 1.05)
    );
  }
  rival(g: Guest) {
    const [l, r] = this.rivals;
    if (!l || !r || l.hp <= 0 || r.hp <= 0 || this.clash !== -Infinity) return;
    return g === l ? r : g === r ? l : undefined;
  }
  pull(s: Shift, dt: number) {
    if (
      this.move !== "farewell" ||
      !this.applied ||
      s.time >= this.locked ||
      s.time < this.locked - 0.34 ||
      !s.finale ||
      s.staff.riding ||
      s.mune.car.riding
    )
      return;
    const dx = s.finale.x - s.p.x,
      dy = s.finale.y - s.p.y,
      d = Math.hypot(dx, dy);
    if (d <= 44) return;
    const ratio = Math.min(d - 44, dt * 175) / d;
    return { x: dx * ratio, y: dy * ratio };
  }
  result?: [string, string];
  frame(t: number, step: number) {
    const age = t - this.start;
    if (this.move === "quick" || this.move === "guitar") {
      if (age < 0 || !this.busy(t))
        return (this.encore ? 62 : 54) + Math.floor(step * 2) % 8;
      if (this.move === "quick")
        return 76 + (age < 0.08 ? 0 : age < 0.16 ? 1 : age < 0.36 ? 2 : 3);
      return 72 + Math.floor(age * 8) % 4;
    }
    if (age >= 0) {
      if (this.move === "bike" && age < wakeAt) {
        if (age < 0.38) return 0;
        if (age < 0.84) return 44;
        if (age < rushAt) return 45;
        if (age < crashAt) return 46 + (Math.floor((age - rushAt) * 9) % 2);
        if (age < napAt)
          return age < 2.08 ? 50 : age < 2.28 ? 51 : age < 2.83 ? 52 : 53;
        return 48;
      }
      if (this.move === "farewell" && age < 1.85) {
        if (age < 0.92) return age % 0.46 < 0.27 ? 24 : 25;
        return age < revealAt ? 26 : 27;
      }
      if (this.move === "hair" && age < 1.84)
        return 28 + (age < 0.32 ? 0 : age < 0.6 ? 1 : age < 1.24 ? 2 : 3);
      if (this.move === "climb" && age < landAt) {
        if (age < runEnd) return 40 + (Math.floor(age * 10) % 2);
        if (age < turnAt)
          return 32 + Math.min(3, Math.floor((age - runEnd) * 7));
        if (age < leapAt) return 27;
        return age < 1.25 ? 42 : 43;
      }
      if (this.guarded(t)) return 36 + Math.min(3, Math.floor(age * 3));
    }
    if (age >= 1.36 || age < 0 || !Number.isFinite(age)) {
      return (this.encore ? 62 : 54) + Math.floor(step * 2) % 8;
    }
    const row =
      this.move === "toast"
        ? 12
        : this.move === "lecture"
          ? 16
          : this.move === "bill"
            ? 20
            : 0;
    if (row) {
      if (this.move === "bill")
        return row + (age < 0.22 ? 0 : age < 0.44 ? 1 : age < 0.95 ? 2 : 3);
      return (
        row +
        (age < 0.18 ? 0 : age < 0.4 ? 1 : age < 0.78 ? 2 : age < 1.22 ? 3 : 1)
      );
    }
    if (this.move === "kick")
      return age < 0.25 ? 5 : age < 0.55 ? 6 : age < 1.08 ? 7 : 4;
    if (this.move === "poker") return 9;
    if (this.move === "song") return this.encore ? 11 : 3;
    return this.encore ? 10 : 2;
  }
  reset() {
    this.marks = [];
    this.fans = [];
    this.rivals = [];
    this.clash = -Infinity;
    this.applied = false;
    this.charged = 0;
    this.won = false;
    this.locked = this.slowed = this.boost = 0;
    this.start = -Infinity;
    this.result = undefined;
  }
  begin(s: Shift, b: Guest, move: Move) {
    this.move = move;
    this.from = { x: b.x, y: b.y };
    this.start = s.time;
    this.fired = false;
    this.result = undefined;
    this.next = s.time + (this.encore ? 1.68 : 2.15) * s.attackInterval;
    this.marks = [];
    this.fans = [];
    this.rivals = [];
    this.clash = -Infinity;
    this.applied = false;
    this.charged = 0;
    this.won = false;
    if (move === "climb" || move === "hair" || move === "farewell")
      this.next = Math.max(this.next, s.time + 2.15);
    if (move === "brood")
      this.result = ["ちょっと考えさせて… 無敵", "Thinking… INVINCIBLE"];
    if (move === "guitar") {
      this.marks.push(this.from);
      this.next = s.time + 2.15;
    } else if (!["flirt", "poker", "song", "hair", "brood"].includes(move)) {
      const spread =
        move === "bill" ? 80 : move === "sake" || move === "hot" ? 63 : 0;
      for (const i of spread ? [-1, 0, 1] : [0]) {
        const point = {
          x: clamp(s.p.x + i * spread, 18, W - 18),
          y: clamp(s.p.y + (move === "hot" ? i * 37 : 0), 18, H - 18),
        };
        this.marks.push(point);
      }
    }
    if (move === "bike") {
      this.next = s.time + wakeAt + 0.45;
      this.away = s.p.x >= b.x ? 1 : -1;
      const goal = this.marks[0];
      const dx = goal.x - b.x,
        dy = goal.y - b.y,
        k = 100 / Math.max(1, Math.hypot(dx, dy));
      goal.x = clamp(goal.x + dx * k, 48, W - 48);
      goal.y = clamp(goal.y + dy * k, 45, H - 28);
      clearSeats(goal, b.r);
    }
    if (move === "climb" || move === "farewell")
      this.planEscape(b, this.marks[0]);
    s.sound(move === "guitar" ? "strum" : move === "song" ? "cheers" : "bell");
  }
  get radius() {
    if (this.move === "quick") return 23;
    if (this.move === "guitar") return 112;
    if (this.move === "farewell") return 72;
    if (this.move === "climb") return 60;
    return this.move === "lecture"
      ? 88
      : this.move === "toast"
        ? 75
        : this.move === "hot"
          ? 43
          : this.move === "bill"
            ? 36
            : 30;
  }
  get cue() {
    return this.result ?? cues[this.move];
  }
  recruit(s: Shift, b: Guest, count: number) {
    for (let i = 0; i < count && s.guests.length < 160; i++) {
      s.add(1);
      const g = s.guests[s.guests.length - 1];
      g.skin = this.move === "flirt" ? 14 : [9, 8, 4][i];
      g.x = clamp(b.x + Math.cos(2.1 * i) * 65, 20, W - 20);
      g.y = clamp(b.y + Math.sin(2.1 * i) * 65, 20, H - 20);
      clearSeats(g, g.r);
      if (Math.hypot(g.x - s.p.x, g.y - s.p.y) < 64) {
        g.x = s.p.x < W / 2 ? 740 : 140;
        g.y = 480;
      }
      g.hp = g.max = Math.round(g.max * 1.6);
      g.speed *= 1.23;
      g.dazed = 0.55;
      this.fans.push(g);
    }
  }
  private splitFans(s: Shift, b: Guest) {
    const center = {
      x: clamp(b.x + (s.p.x > b.x ? 86 : -86), 155, W - 80),
      y: clamp(b.y, 50, H - 50),
    };
    clearSeats(center, 28);
    for (const side of [-1, 1]) {
      if (s.guests.length >= 160) break;
      s.add(1);
      const g = s.guests[s.guests.length - 1];
      g.skin = side < 0 ? 12 : 14;
      g.x = center.x + side * 55;
      g.y = center.y;
      clearSeats(g, g.r);
      g.speed = 170;
      g.dazed = 0.23;
      this.rivals.push(g);
    }
  }
  tick(s: Shift, b: Guest) {
    const t = s.time;
    if (t >= this.next) {
      this.begin(s, b, moves[this.turn++ % moves.length]);
    }
    const age = t - this.start;
    if (this.move === "bike") return this.bike(s, b, age);
    if (this.move === "farewell" && age < revealAt) {
      // Two eased steps with a short hold before the reveal.
      const step = (start: number) =>
        (1 - Math.cos(Math.PI * clamp((age - start) / 0.32, 0, 1))) / 2;
      const k = (step(0.09) + step(0.55)) / 2;
      b.x = this.from.x + (this.anchor.x - this.from.x) * k;
      b.y = this.from.y + (this.anchor.y - this.from.y) * k;
    }
    if (this.move === "climb" && age < landAt) {
      if (age >= turnAt && !this.result)
        this.result = ["…と見せかけて！", "Got you!"];
      if (age <= leapAt) this.anchor.x = this.edge(s.p.x);
      const run = Math.min(1, age / runEnd);
      const leap = Math.max(0, (age - leapAt) / (landAt - leapAt));
      b.x =
        this.from.x +
        (this.anchor.x - this.from.x) * run +
        (this.marks[0].x - this.anchor.x) * leap;
      b.y =
        this.from.y +
        (this.anchor.y - this.from.y) * run +
        (this.marks[0].y - this.anchor.y) * leap;
    }
    if (this.move === "hair") {
      if (age >= 0.43 && !this.result) {
        this.splitFans(s, b);
        this.result = [
          "「切らないで！」 VS 「切って！」",
          "Keep it! VS Cut it!",
        ];
      }
      if (age < this.duration) return false;
      this.fired = true;
      const [l, r] = this.rivals;
      if (
        l &&
        r &&
        this.rival(l) &&
        Math.hypot(l.x - r.x, l.y - r.y) < l.r + r.r + 9
      ) {
        this.clash = t;
        this.result = ["まさかの同士討ち！", "Friendly fire!"];
        for (const g of [l, r]) {
          g.dazed = 0.65;
          s.damage(g, Math.ceil(g.max * 0.65));
        }
      }
      return false;
    }
    if (this.fired || age < this.duration) return false;
    this.fired = true;
    if (this.move === "guitar") s.sound("strum");
    const hit = this.marks.some(
      (m) => Math.hypot(s.p.x - m.x, s.p.y - m.y) <= this.radius,
    );
    switch (this.move) {
      case "brood":
        break;
      case "farewell":
        this.result = ["帰りません！", "Not leaving!"];
        if (hit && s.hurt <= 0 && !s.staff.riding && !s.mune.car.riding) {
          this.applied = true;
          this.locked = t + 0.57;
        }
        break;
      case "climb": {
        const m = this.marks[0];
        b.x = clamp(m.x, b.r, W - b.r);
        b.y = clamp(m.y, b.r, H - b.r);
        clearSeats(b, b.r);
        this.result = ["反転キック！", "Flying kick!"];
        if (hit && !s.staff.riding && !s.mune.car.riding)
          return s.takeHit(18, 0.75, 0.14, causes.climb, b);
        break;
      }
      case "flirt":
        if (s.random() < 0.6) {
          this.result = ["一杯だけね！", "Just one drink!"];
          this.recruit(s, b, 1);
        } else {
          this.result = ["結構です。", "No thanks."];
          b.dazed = Math.max(b.dazed, 0.85);
        }
        break;
      case "song":
        this.result = ["全員でサビ！", "Sing along!"];
        this.recruit(s, b, 3);
        break;
      case "poker": {
        const won = s.random() < 0.5;
        this.won = won;
        this.result = won
          ? ["フルハウス！ 威力UP", "Full house! Power up"]
          : ["ブタかよ…", "High card…"];
        if (won) this.boost = t + 6;
        break;
      }
      default: {
        if (s.hurt > 0 || s.staff.riding || s.mune.car.riding) break;
        if (!hit) {
          if (s.moving && ["quick", "sake", "kick", "hot", "guitar"].includes(this.move) &&
            this.marks.some(m => Math.hypot(s.p.x - m.x, s.p.y - m.y) < this.radius + 14))
            s.floor.dodge(s);
          break;
        }
        this.applied = true;
        if (this.move === "bill") {
          const cost = Math.max(0, Math.min(s.tips, 3));
          s.paidTips += cost;
          this.result = [
            cost ? `ごちそうさま！ -${cost} TIP` : "ツケとくね",
            cost ? `Thanks! -${cost} TIP` : "On the tab",
          ];
          this.charged = cost;
        } else if (this.move === "lecture") {
          this.locked = t + 0.5;
          this.slowed = t + 1.1;
        } else if (this.move === "toast") {
          this.slowed = t + 1.3;
        } else {
          if (this.move === "hot") this.result = ["熱っ！", "HOT!"];
          const power =
            this.move === "quick" ? 10 :
            this.move === "guitar" ? 18 :
            this.move === "hot" ? 21 : this.move === "kick" ? 24 : 15;
          return s.takeHit(
            Math.round(power * (t < this.boost ? 1.4 : 1)),
            0.75,
            0.14, causes.tomo, b,
          );
        }
      }
    }
    return false;
  }
}

// Three 576×192 portraits precede the eight-column boss atlas.
// All facial details, including the cheek mark, are part of the artwork.
function pose(
  c: CanvasRenderingContext2D, sheet: HTMLImageElement, frame: number,
  x: number, y: number, size: number,
) {
  c.drawImage(sheet, (frame % 8) * 192, 576 + Math.floor(frame / 8) * 192,
    192, 192, x, y, size, size);
}

export function drawTomo(
  c: CanvasRenderingContext2D,
  s: Shift,
  b: Guest,
  sheet: HTMLImageElement,
  reduce: boolean,
) {
  const a = s.tomo!,
    age = s.time - a.start,
    frame = a.frame(s.time, reduce ? 0 : b.step);
  c.save();
  const escape = a.move === "climb" && age >= 0 && age < landAt;
  if (escape) {
    if (!reduce && age > leapAt) {
      const progress = (age - leapAt) / (landAt - leapAt);
      for (let i = 0; i < 3; i++) {
        c.fillStyle = ["#ffad77", "#fff5c8", "#ff8390"][i];
        for (let j = 0; j < 12; j++) {
          const k = progress - (j + 3 + i) * 0.014;
          if (k < 0) break;
          const x = a.anchor.x + (a.marks[0].x - a.anchor.x) * k;
          const y =
            a.anchor.y + (a.marks[0].y - a.anchor.y) * k - 52 * (1 - k * k);
          c.fillRect(
            Math.round(x) - 3,
            Math.round(y) - 23 + i * 8,
            7,
            j < 6 ? 2 : 1,
          );
        }
      }
    }
  }
  c.translate(Math.round(b.x), Math.round(b.y));
  if (escape) {
    const rise = clamp((age - runEnd) / (turnAt - runEnd), 0, 1);
    const leap = clamp((age - leapAt) / (landAt - leapAt), 0, 1);
    const lift = rise * (1 - leap * leap) * (reduce ? 12 : 52);
    c.translate(0, -Math.round(lift));
  }
  const facing =
    a.move !== "guitar" && age < a.duration && a.marks.length
      ? a.marks[Math.floor(a.marks.length / 2)].x
      : s.p.x;
  const cycling = a.move === "bike" && age >= 0 && age < wakeAt;
  const flipped = cycling
    ? a.away < 0
    : escape
      ? (age < turnAt ? a.away : -a.away) < 0
      : facing < b.x;
  // The 192px sprites occupy 96 world units. Effects use the original 74-unit grid.
  const scale = 96 / 74;
  c.translate(0, Math.round(24 * (1 - scale)));
  c.scale(flipped ? -scale : scale, scale);
  if (a.move === "farewell" && age < 0.92 && !reduce)
    c.translate(0, -Math.round(2 * Math.abs(Math.sin((Math.PI * age) / 0.46))));
  const bikePose = frame >= 44 && frame <= 53;
  if (bikePose) c.translate(0, 17);
  if (cycling && age < 0.38)
    pose(c, sheet, 49, -12, -44, 96);
  if (frame === 48 && !reduce) c.translate(0, Math.round(Math.sin(age * 7)));
  if (frame === 52 && !reduce)
    c.translate(Math.round(2 * Math.sin(age * 38)), 0);
  if (bikePose) pose(c, sheet, frame, -48, -61, 96);
  else pose(c, sheet, frame, -37, -74 * 0.64, 74);
  accents(c, s, age, reduce, flipped);
  c.restore();
}
