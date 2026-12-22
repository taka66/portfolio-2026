import { drawKaiPose } from "./kaiPose";
import type { Guest, Shift, Point } from "./game";
import { bonfire } from "./fuji";

export const squidThrow = bonfire + 1,
  squidSweep = bonfire + 2,
  strongPour = bonfire + 3,
  dollCase = bonfire + 4;
export const kaiMenu = [
  [
    "イカ直送",
    "Squid express",
    "イカで2〜4人を貫通。ボスには威力＋25%",
    "Throw squid through 2–4 guests. +25% vs bosses.",
  ],
  [
    "剣先一閃",
    "Squid sweep",
    "近づいた客をまとめて薙ぎ払い、一瞬ひるませる",
    "Sweep nearby guests and briefly stun regulars.",
  ],
  [
    "濃いめで。",
    "Extra strong",
    "遠くにグラスを投げて周囲を足止め。ボスには追加ダメージ",
    "Lob a drink to stun a group. Bonus damage against bosses.",
  ],
  [
    "ケースの住人",
    "Pocket pals",
    "緑のケースから人形が順番に飛び出し、標的の周りを攻撃",
    "Cycle through five dolls that leap from the green case and hit a group.",
  ],
] as const;
export const kaiPaths = [
  {
    key: "grill",
    id: squidSweep,
    name: ["板場のエース", "Chef"],
    effect: ["薙ぎ払いの範囲と威力＋30%", "Sweep range and damage +30%"],
    skills: [squidSweep, squidThrow],
  },
  {
    key: "pour",
    id: strongPour,
    name: ["気前のいい店員", "Generous host"],
    effect: [
      "濃いめを3人以上かボスに当てるとHP＋4",
      "Hit 3 guests or a boss with a drink to heal 4 HP",
    ],
    skills: [strongPour, squidThrow],
  },
  {
    key: "case",
    id: dollCase,
    name: ["人形使い", "Puppeteer"],
    effect: ["人形が2体ずつ飛び出す", "Summon two dolls at once"],
    skills: [dollCase, strongPour],
  },
] as const;

type Leap = {
  from: Point;
  to: Point;
  frame: number;
  start: number;
  source: number;
  power: number;
};
export class KaiPlayer {
  path?: (typeof kaiPaths)[number];
  leaps: Leap[] = [];
  private nextSweep = 0;
  private nextDrink = 0;
  private nextDoll = 0;
  private index = 0;
  private pose = 0;
  private until = 0;
  private target(s: Shift, far = false) {
    let best: Guest | undefined,
      range = far ? -1 : Infinity;
    for (const g of s.guests) {
      if (g.hp <= 0) continue;
      const d = Math.hypot(g.x - s.p.x, g.y - s.p.y);
      if (d > 315 || (far ? d <= range : d >= range)) continue;
      range = d;
      best = g;
    }
    return best;
  }
  private launch(
    s: Shift,
    to: Point,
    frame: number,
    source: number,
    power: number,
  ) {
    this.leaps.push({
      from: { ...s.p },
      to: { x: to.x, y: to.y },
      frame,
      start: s.time,
      source,
      power,
    });
    this.pose = frame === 13 ? 3 : 10;
    this.until = s.time + 0.33;
  }
  summon(s: Shift, source: number, power: number, second = false) {
    const frame = 14 + (this.index++ % 5);
    const target = this.target(s, second || frame === 18);
    if (target) this.launch(s, target, frame, source, power);
  }
  frame(s: Shift, reduce: boolean) {
    if (s.time < this.until) return this.pose;
    const denim = s.izakaya || s.spotlight.active || this.path?.key === "case";
    if (s.throwing > 0) return denim ? 11 : 2;
    return (
      (denim ? 8 : 0) +
      (s.moving && !reduce ? Math.floor(s.stride / Math.PI) % 2 : 0)
    );
  }
  tick(s: Shift, source: number) {
    const { time: t, upgrades: u, p } = s;
    const target = t >= this.until ? this.target(s) : undefined;
    s.kaiPlays.tick(s, s.playSource, s.golf.swing ? undefined : target);
    s.golf.tick(s, s.kaiPlays.action ? undefined : target, () => this.target(s, true));
    const near = s.kaiPlays.action || s.golf.swing ? undefined : target;
    const chef = this.path?.key === "grill" ? 1.3 : 1;
    const radius = (60 + 10 * u[squidSweep]) * chef;
    if (
      near &&
      u[squidSweep] &&
      t >= this.nextSweep &&
      Math.hypot(near.x - p.x, near.y - p.y) < radius
    ) {
      s.cast(source + 1);
      this.nextSweep = t + 3.2 - 0.45 * u[squidSweep];
      this.pose = 4;
      this.until = t + 0.28;
      s.sound("zing");
      s.fx(p, radius, "#ffb9cb", "", 0.28);
      for (const a of s.guests)
        if (a.hp > 0 && Math.hypot(a.x - p.x, a.y - p.y) <= radius) {
          if (a.kind !== 4) a.dazed = Math.max(a.dazed, 0.24);
          s.damage(
            a,
            s.power * (1.25 + 0.45 * u[squidSweep]) * chef,
            source + 1,
          );
        }
    } else if (near && u[strongPour] && t >= this.nextDrink) {
      s.cast(source + 2);
      this.nextDrink = t + 5.2 - 0.7 * u[strongPour];
      this.launch(
        s,
        this.target(s, true)!,
        13,
        source + 2,
        1 + 0.3 * u[strongPour],
      );
    } else if (near && u[dollCase] && t >= this.nextDoll) {
      s.cast(source + 3);
      this.nextDoll = t + 3.6 - 0.55 * u[dollCase];
      this.summon(s, source + 3, 1 + 0.45 * u[dollCase]);
      if (this.path?.key === "case")
        this.summon(s, source + 3, 1 + 0.45 * u[dollCase], true);
    }
    for (let i = this.leaps.length - 1; i >= 0; i--) {
      const a = this.leaps[i];
      if (t - a.start < 0.36) continue;
      this.leaps.splice(i, 1);
      const drink = a.frame === 13;
      const r = [80, 58, 92, 72, 65, 55][a.frame - 13];
      s.fx(a.to, r, drink ? "#ffc966" : "#55ffbd", "", 0.3);
      let hits = 0,
        boss = false;
      for (const g of s.guests) {
        if (g.hp <= 0 || Math.hypot(g.x - a.to.x, g.y - a.to.y) > r + g.r)
          continue;
        hits++;
        boss ||= g.kind === 4;
        if (g.kind !== 4) {
          if (drink || a.frame === 17)
            g.dazed = Math.max(
              g.dazed,
              drink ? 0.55 + 0.15 * u[strongPour] : 0.4,
            );
          if (a.frame === 16) g.dazed = Math.max(g.dazed, 0.26);
        }
        s.damage(
          g,
          s.power *
            a.power *
            (drink && g.kind === 4 ? 2 : a.frame === 14 ? 1.45 : 1),
          a.source,
        );
      }
      if (drink && this.path?.key === "pour" && (hits >= 3 || boss))
        s.hp = Math.min(s.maxHp, s.hp + 4);
    }
  }
}
export function kaiSprite(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  f: number,
  x: number,
  y: number,
  size: number,
) {
  c.drawImage(
    img,
    (f % 6) * 96,
    576 + Math.floor(f / 6) * 96,
    96,
    96,
    Math.round(x - size / 2),
    Math.round(y - size / 2),
    size,
    size,
  );
}
export function drawKaiPlayer(
  c: CanvasRenderingContext2D,
  s: Shift,
  img: HTMLImageElement,
  reduce: boolean,
  plays: HTMLImageElement,
  golf: HTMLImageElement,
) {
  const k = s.kaiPlayer;
  c.save();
  c.translate(Math.round(s.p.x), Math.round(s.p.y));
  c.scale(s.kaiPlays.action?.face ?? s.golf.swing?.face ?? s.face, 1);
  if (s.kaiPlays.action) s.kaiPlays.drawPose(c, plays, s.time, reduce);
  else if (s.golf.swing) s.golf.drawPose(c, golf, s.time);
  else drawKaiPose(c, img, k.frame(s, reduce));
  c.restore();
  s.kaiPlays.drawDrive(c, reduce);
  s.golf.drawBall(c, reduce);
  for (const a of k.leaps) {
    const u = Math.min(1, (s.time - a.start) / 0.36);
    const arc = reduce ? 0 : Math.sin(Math.PI * u) * (a.frame === 13 ? 38 : 30 + 12 * (a.frame - 14));
    kaiSprite(
      c,
      img,
      a.frame,
      a.from.x + (a.to.x - a.from.x) * u,
      a.from.y + (a.to.y - a.from.y) * u - 18 - arc,
      a.frame === 15 ? 44 : 32,
    );
  }
}
