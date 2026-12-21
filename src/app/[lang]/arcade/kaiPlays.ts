import { coverMegu } from "./barSkills";
import type { Guest, Point, Shift } from "./game";
import { W } from "./field";

// Append after the previous roster so existing skill IDs stay stable.
export const armor = coverMegu + 1, homer = armor + 1, toastMura = armor + 2;
export const kaiPlays = [
  ["変身！イカヅチ", "Squid Thunder", "金色の拳で地面を揺らし、周囲の敵を攻撃。変身中は無敵", "Suit up with invincibility and slam nearby enemies with a golden fist."],
  ["看板直撃ホームラン", "Out of the park", "ユニフォームに着替え、フルスイング。打球が一直線に敵を貫く", "Suit up and smash a line drive through every enemy in its path."],
  ["Muraと一杯", "A round with Mura", "Muraと乾杯してHPを回復。6秒間、攻撃力が25%上がる", "Toast with Mura to heal and gain 25% attack power for 6 seconds."],
] as const;
export const playDelay = (id: number, level: number) =>
  [10, 6, 18][id - armor] - (level - 1) * [1, 0.6, 1.5][id - armor];
type Action = { id: number; start: number; face: number; source: number; fired: boolean };
type Drive = Point & { travel: number; dx: number; dy: number; start: number; hit: Set<Guest>; source: number; power: number };
const contact = [0.55, 0.4, 0.46];
const duration = [0.92, 0.85, 1.68];
const reach = 440;

export class KaiPlays {
  action?: Action;
  drive?: Drive;
  boostedUntil = 0;
  private ready = [0, 0, 0];
  private rest = 0;

  tick(s: Shift, base: number, target?: Guest) {
    const t = s.time;
    if (!this.action && target && t >= this.rest && !s.spotlight.active && !s.encore.cut) {
      const distance = Math.hypot(target.x - s.p.x, target.y - s.p.y);
      const i = this.ready.findIndex((at, i) => t >= at && s.upgrades[armor + i] &&
        (i !== 0 || distance < 115));
      if (i >= 0) {
        const id = armor + i;
        const face = id === toastMura ? (s.p.x > W - 90 ? -1 : s.p.x < 90 ? 1 : s.face)
          : Math.sign(target.x - s.p.x) || s.face;
        this.action = { id, face, start: t, source: base + i, fired: false };
        this.ready[i] = t + playDelay(id, s.upgrades[id]);
        this.rest = t + duration[i] + 0.45;
        s.cast(base + i);
        if (id === armor) {
          s.hurt = Math.max(s.hurt, duration[i]);
          s.sound("electric");
        }
      }
    }
    const a = this.action;
    if (a) {
      const age = t - a.start, i = a.id - armor, level = s.upgrades[a.id];
      if (!a.fired && age >= contact[i]) {
        a.fired = true;
        if (a.id === armor) {
          const radius = 118 + 10 * level;
          s.sound("smash");
          s.fx(s.p, radius, "#52fbe3", "THUNDER!", 0.36);
          for (const g of s.guests) {
            if (g.hp <= 0 || Math.hypot(g.x - s.p.x, g.y - s.p.y) > radius + g.r) continue;
            if (g.kind !== 4) g.dazed = Math.max(g.dazed, 0.42);
            s.damage(g, s.power * (2.4 + 0.65 * level), a.source);
          }
        } else if (a.id === homer) {
          // Begin at the tip of the bat, preserving the stance through contact.
          const x = s.p.x + a.face * 38;
          const angle = target && (target.x - s.p.x) * a.face >= 0
            ? Math.atan2(target.y - s.p.y, a.face * Math.max(1, (target.x - x) * a.face))
            : a.face > 0 ? 0 : Math.PI;
          const b: Drive = { x, y: s.p.y, travel: 0, dx: Math.cos(angle), dy: Math.sin(angle), start: t,
            hit: new Set(), source: a.source, power: s.power * (2 + 0.6 * level) };
          this.drive = b;
          this.strike(s, b, s.p, a.face, 0, 38);
          s.sound("slapEnd");
        } else {
          s.hp = Math.min(s.maxHp, s.hp + 6 + 2 * level);
          this.boostedUntil = t + 6;
          s.sound("cheers");
          s.fx(s.p, 62, "#ffd572", "CHEERS! ATK +25%", 0.7);
        }
      }
      if (age >= duration[i]) this.action = undefined;
    }
    const b = this.drive;
    if (!b) return;
    const end = Math.min(reach, (t - b.start) * 610);
    this.strike(s, b, b, b.dx, b.dy, end);
    b.travel = end;
    if (end >= reach) this.drive = undefined;
  }

  private strike(s: Shift, b: Drive, from: Point, dx: number, dy: number, end: number) {
    for (const g of s.guests) {
      if (g.hp <= 0 || b.hit.has(g)) continue;
      const x = g.x - from.x, y = g.y - from.y;
      const d = Math.max(b.travel, Math.min(end, x * dx + y * dy));
      if (Math.hypot(x - d * dx, y - d * dy) > g.r + 10) continue;
      b.hit.add(g);
      s.damage(g, b.power, b.source);
    }
  }

  drawPose(c: CanvasRenderingContext2D, sheet: HTMLImageElement, time: number, reduce: boolean) {
    const a = this.action!;
    const age = time - a.start;
    const row = a.id - armor;
    const frame = age < contact[row] * 0.5 ? 0 : age < contact[row] ? 1 :
      age < (contact[row] + duration[row]) / 2 ? 2 : 3;
    const sprite = (r: number, f: number, x: number) =>
      c.drawImage(sheet, f * 112, r * 112, 112, 112, x - 45, -53, 90, 90);
    if (a.id === armor) {
      const pose = age < 0.16 ? 0 : age < 0.34 ? 1 : age < contact[row] ? 2 : 3;
      sprite(0, pose, 0);
    } else if (a.id === homer) {
      sprite(1, frame, 0);
      if (!a.fired) {
        const left = 1 - age / contact[row];
        baseball(c, 38 + (reduce ? 0 : left * 64), -16 - (reduce ? 0 : 26 * Math.sin(left * Math.PI)));
      }
    } else {
      const pose = age < 0.28 ? 0 : age < 0.7 ? 1 : age < 1.25 ? 2 : 3;
      sprite(2, pose, 0);
      sprite(3, pose, 56 + Math.round(9 * Math.min(1, Math.abs(age - contact[row]) / 0.25)));
    }
  }

  drawDrive(c: CanvasRenderingContext2D, reduce: boolean) {
    const b = this.drive;
    if (!b) return;
    const x = b.x + b.dx * b.travel, y = b.y + b.dy * b.travel - 16;
    if (!reduce) {
      for (let i = 1; i <= 6; i++) {
        c.fillStyle = i < 3 ? "#fff9c3" : "#ffb52fa0";
        c.fillRect(Math.round(x - b.dx * i * 5), Math.round(y - b.dy * i * 5), 7 - i, 7 - i);
      }
    }
    baseball(c, x, y);
  }
}

const stitches = [
  "   ####   ",
  " ##rrww## ",
  " #wsrwww# ",
  "#wrwwwwrw#",
  "#rwwwwwwr#",
  "#wwwwwwwr#",
  "#rwwwwwrs#",
  " #rwwwrs# ",
  " ##rsss## ",
  "   ####   ",
];
const colors: Record<string, string> = { "#": "#281834", w: "#fffdf5", r: "#e33943", s: "#a5c7de" };
function baseball(c: CanvasRenderingContext2D, x: number, y: number) {
  for (let j = 0; j < stitches.length; j++)
    for (let i = 0; i < stitches[j].length; i++) {
      const color = colors[stitches[j][i]];
      if (!color) continue;
      c.fillStyle = color;
      c.fillRect(Math.round(x) + i - 5, Math.round(y) + j - 5, 1, 1);
    }
}
