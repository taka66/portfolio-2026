import { soloComedy } from "./comedy";
import type { Guest, Point, Shift } from "./game";

export const driver = soloComedy + 1, putter = driver + 1;
export const golfMenu = [
  ["ドライバーショット", "Driver shot", "遠くの敵を狙って高く打ち上げ、着弾地点の周囲をまとめて攻撃", "Loft a drive at a distant enemy and hit everyone near the landing spot."],
  ["パター", "Putting stroke", "近くの敵に向けてボールを転がす。貫通し、ボス以外を足止め", "Roll a ball through nearby enemies, stunning all except bosses."],
] as const;
export const golfDelay = (id: number, level: number) =>
  id === driver ? 9 - (level - 1) : 6 - (level - 1) * 0.6;

type Swing = { id: number; start: number; face: number; target: Guest; fired: boolean };
type Ball = {
  from: Point; to: Point; start: number; progress: number; source: number;
  power: number; level: number; hit?: Set<Guest>;
};
const contact = (id: number) => id === driver ? 0.48 : 0.36;
const rollRange = 220;
const ballOffset = (id: number) => id === driver ? 33 : 15;

export class KaiGolf {
  swing?: Swing;
  ball?: Ball;
  private teeReady = 0;
  private puttReady = 0;

  tick(s: Shift, near: Guest | undefined, far: () => Guest | undefined) {
    const t = s.time;
    if (near && !this.swing && !this.ball && !s.spotlight.active && !s.encore.cut && t >= s.spotlight.cutUntil) {
      const drive = s.upgrades[driver] && t >= this.teeReady;
      const putt = s.upgrades[putter] && t >= this.puttReady &&
        Math.hypot(near.x - s.p.x, near.y - s.p.y) <= rollRange;
      if (drive || putt) {
        const id = drive ? driver : putter;
        const target = drive ? far() ?? near : near;
        this.swing = { id, target, start: t, face: Math.sign(target.x - s.p.x) || s.face, fired: false };
        const next = t + golfDelay(id, s.upgrades[id]);
        if (drive) this.teeReady = next;
        else this.puttReady = next;
        s.cast(s.golfSource + id - driver);
      }
    }
    const a = this.swing;
    if (a) {
      const age = t - a.start;
      if (!a.fired && age >= contact(a.id)) {
        a.fired = true;
        const target = a.target.hp > 0 ? a.target : near ?? a.target;
        const level = s.upgrades[a.id], drive = a.id === driver;
        const from = { x: s.p.x + a.face * ballOffset(a.id), y: s.p.y };
        const angle = Math.atan2(target.y - s.p.y, target.x - s.p.x);
        const to = drive ? { x: target.x, y: target.y } :
          { x: from.x + rollRange * Math.cos(angle), y: from.y + rollRange * Math.sin(angle) };
        this.ball = {
          from, to, start: a.start + contact(a.id), progress: 0, source: s.golfSource + a.id - driver,
          power: s.power * (drive ? 3 + 0.8 * level : 1.4 + 0.45 * level), level,
          hit: drive ? undefined : new Set(),
        };
        s.sound(drive ? "zing" : "pop");
      }
      if (age >= (a.id === driver ? 1.27 : 0.75)) this.swing = undefined;
    }
    const b = this.ball;
    if (!b) return;
    const u = Math.min(1, (t - b.start) / (b.hit ? 0.9 : 0.68));
    if (b.hit) {
      // Sweep the entire segment even when a frame skips over a guest.
      const end = u * (2 - u);
      const dx = (b.to.x - b.from.x) / rollRange, dy = (b.to.y - b.from.y) / rollRange;
      for (const g of s.guests) {
        if (g.hp <= 0 || b.hit.has(g)) continue;
        const x = g.x - b.from.x, y = g.y - b.from.y;
        const d = Math.max(b.progress * rollRange, Math.min(end * rollRange, x * dx + y * dy));
        if (Math.hypot(x - dx * d, y - dy * d) > g.r + 8) continue;
        b.hit.add(g);
        if (g.kind !== 4) g.dazed = Math.max(g.dazed, 0.85 + 0.15 * b.level);
        s.damage(g, b.power, b.source);
      }
      b.progress = end;
    } else {
      b.progress = u;
      if (u === 1) {
        const radius = 88 + 8 * b.level;
        s.sound("smash");
        s.fx(b.to, radius, "#ffe777", "FORE!", 0.35);
        for (const g of s.guests)
          if (g.hp > 0 && Math.hypot(g.x - b.to.x, g.y - b.to.y) <= radius + g.r)
            s.damage(g, b.power, b.source);
      }
    }
    if (u === 1) this.ball = undefined;
  }

  drawPose(c: CanvasRenderingContext2D, sheet: HTMLImageElement, time: number) {
    const a = this.swing!, age = time - a.start;
    const frame = a.id === driver
      ? age < 0.23 ? 0 : age < contact(a.id) ? 1 : age < 0.56 ? 2 : age < 0.69 ? 3 : age < 0.94 ? 4 : 5
      : age < 0.19 ? 6 : age < contact(a.id) ? 7 : 8;
    c.drawImage(sheet, frame % 3 * 144, Math.floor(frame / 3) * 144, 144, 144, -58, -73, 116, 116);
    if (!a.fired) golfBall(c, ballOffset(a.id), 20);
  }

  drawBall(c: CanvasRenderingContext2D, reduce: boolean) {
    const b = this.ball;
    if (!b) return;
    const u = b.progress;
    const x = Math.round(b.from.x + (b.to.x - b.from.x) * u);
    const y = Math.round(b.from.y + (b.to.y - b.from.y) * u) + 20;
    const lift = b.hit ? 0 : Math.round((reduce ? 32 : 100) * 4 * u * (1 - u));
    c.fillStyle = "#25152d88";
    c.fillRect(x - 4, y + 3, 9, 3);
    golfBall(c, x, y - lift);
  }
}

function golfBall(c: CanvasRenderingContext2D, x: number, y: number) {
  c.fillStyle = "#292038";
  c.fillRect(x - 2, y - 4, 5, 9);
  c.fillRect(x - 4, y - 2, 9, 5);
  c.fillRect(x - 3, y - 3, 7, 7);
  c.fillStyle = "#aacade";
  c.fillRect(x - 2, y - 2, 5, 6);
  c.fillRect(x - 3, y - 2, 7, 5);
  c.fillStyle = "#fff";
  c.fillRect(x - 2, y - 3, 4, 5);
  c.fillRect(x - 3, y - 2, 6, 3);
  c.fillStyle = "#86a8ca";
  c.fillRect(x, y, 1, 1);
  c.fillRect(x - 2, y + 1, 1, 1);
}
