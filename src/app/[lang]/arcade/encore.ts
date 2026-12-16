import { profiles, roles, firstExtra, djThief } from "./guests";
import type { Guest, Point, Shift } from "./game";
import { booth, waves } from "./night";
export const toastSource = 22;
export const director = 19;
export const ranks = ["D", "C", "B", "A", "S", "SS"];
export const milestones = [5, 10, 20, 40, 75];
export const sssTarget = 240;
export const comboWindow = 2.5;
export function grade(n: number, clean: number) {
  if (clean >= sssTarget) return "SSS";
  return ranks[milestones.filter((t) => n >= t).length];
}
export const badges = [
  ["100人撃破", "100 KO"],
  ["飲酒なしでクリア", "Sober close"],
  ["120コンボ", "120 combo"],
  ["監督デビュー", "Director"],
  ["大トリ撃破", "Boss down"],
];
export function achievements(g: Shift) {
  return [
    g.kills >= 100,
    g.mode === "win" && !g.upgrades[18],
    g.peak >= 120,
    g.upgrades[director],
    g.finale && g.finale.hp <= 0,
  ].reduce<number>((mask, v, i) => (v ? mask | (1 << i) : mask), 0);
}
export function dailySeed() {
  return Number(
    new Date(Date.now() + 9 * 3600000)
      .toISOString()
      .slice(0, 10)
      .replaceAll("-", ""),
  );
}
export class Encore {
  flights: (Point & {
    dj?: boolean;
    patron?: Guest["patron"];
    skin: number;
    angle: number;
    born: number;
  })[] = [];
  magnet?: Point;
  cut = 0;
  offered = false;
  nextCut = 0;
  cold = 0;
  nextAssist = 35;
  nextHeal = 0;
  shot?: Point & { born: number };
  nextSpecial = 42;
  specialIndex = 0;
  sway = 0;
  slow = 0;
  flash = 0;
  wet?: Point & { until: number };
  finish = 0;
  rankUntil = 0;
  cheersUntil = 0;
  private toast?: {
    front: Point[];
    seen: Set<Guest>;
    left: number;
    next: number;
    radius: number;
  };
  celebrate(g: Shift, at: Point) {
    const grand = g.chain % 120 === 0;
    if (!grand && g.chain !== 40 && g.chain !== 75) return;
    this.toast = {
      front: [{ x: at.x, y: at.y }],
      seen: new Set(),
      left: grand ? 36 : g.chain === 75 ? 16 : 8,
      next: g.time + 0.08,
      radius: grand ? 165 : 120,
    };
    if (grand) {
      this.cheersUntil = g.time + 1.35;
      g.sound("cheers");
      g.vault.magnet = Math.max(g.vault.magnet, 1.35);
    }
  }
  private spread(g: Shift) {
    const wave = this.toast;
    if (!wave || g.time < wave.next) return;
    const front: Point[] = [];
    for (const from of wave.front) {
      let branches = 0;
      for (const a of g.guests) {
        if (!wave.left || branches === 3) break;
        if (
          a.hp <= 0 ||
          wave.seen.has(a) ||
          (a.x - from.x) ** 2 + (a.y - from.y) ** 2 > wave.radius ** 2
        )
          continue;
        branches++;
        wave.left--;
        wave.seen.add(a);
        const to = { x: a.x, y: a.y };
        front.push(to);
        g.effects.push({
          ...to,
          from,
          age: 0,
          life: 0.24,
          r: 22,
          color: "#ffb631",
          text: "",
        });
        g.damage(a, g.power * 2, toastSource);
      }
      if (!wave.left) break;
    }
    if (front.length) g.sound("glass");
    wave.next = g.time + 0.09;
    wave.front = front;
    if (this.toast === wave && (!front.length || !wave.left))
      this.toast = undefined;
  }
  private queue: { name: readonly string[]; advanced: boolean }[] = [];
  get advanced() {
    return this.queue[0]?.advanced;
  }
  get evolution() {
    return this.queue[0]?.name;
  }
  announceRecipe(g: Shift, name: readonly string[], advanced = false) {
    this.queue.push({ name, advanced });
    if (this.queue.length === 1) this.startRecipe(g);
  }
  private startRecipe(g: Shift) {
    this.until = g.time + 1.55;
    if (this.advanced) {
      g.sound("top");
      g.fx(g.p, 190, "#64ffda", "", 0.85);
    } else g.sound("mix");
    g.fx(g.p, 115, "#ffcf49", "", 0.6);
  }
  until = 0;
  nextElite = 640;

  onKO(g: Shift, guest: Guest) {
    if (this.flights.length < 22 && !((g.kai || g.holdout || g.tomo) && guest === g.finale))
      this.flights.push({
        x: guest.x,
        y: guest.y,
        skin: guest.skin,
        patron: guest.patron,
        dj: g.djPreview && guest === g.finale,
        angle: Math.atan2(guest.y - g.p.y, guest.x - g.p.x),
        born: g.time,
      });
    if (g.kills % 65 === 0) this.magnet = { x: guest.x, y: guest.y };
    if (guest === g.finale) {
      this.finish = 0.42;
      g.sound("bass");
    }
  }
  tick(g: Shift, dt: number) {
    const { time: t, p, upgrades: u } = g;
    this.spread(g);
    if (this.queue.length && t >= this.until) {
      this.queue.shift();
      if (this.queue.length) this.startRecipe(g);
    }
    this.flights = this.flights.filter((f) => t - f.born < 0.42);
    if (
      this.magnet &&
      Math.hypot(p.x - this.magnet.x, p.y - this.magnet.y) < 42
    ) {
      this.magnet = undefined;
      g.vault.magnet = 2.8;
      g.fx(p, 130, "#6cfff5", "ALL IN!", 0.8);
      g.sound("zing");
    }
    if (t >= this.nextElite && g.endless && !g.overtime) {
      this.nextElite = t + 40;
      g.add(4);
      g.sound("boss");
    }
    if (
      t >= this.nextSpecial &&
      !this.cut &&
      !g.night.waveRemaining &&
      !waves.some((w) => Math.abs(w.time - t) < 4) &&
      g.guests.length < 150
    ) {
      this.nextSpecial = t + Math.max(6, 17 - t / 60);
      let role = this.specialIndex++ % firstExtra;
      if (g.floor.club && role === djThief) role = this.specialIndex++ % firstExtra;
      g.add(1);
      const a = g.guests[g.guests.length - 1];
      a.skin = profiles[role].skin;
      a.role = role;
      a.max = a.hp *= 3;
      a.speed = role === 0 ? 120 : 55;
      g.night.announce(g, roles[role]);
    }
    if (g.toppled && Math.hypot(p.x - 345, p.y - 375) < 40) this.sway = t + 0.4;
    if (this.wet && t > this.wet.until) this.wet = undefined;
    if (this.wet && Math.hypot(this.wet.x - p.x, this.wet.y - p.y) < 60)
      this.slow = t + 0.18;
    if (g.hasTables) {
      if (t >= this.nextAssist) {
        this.nextAssist = t + 42;
        this.shot = { x: 380, y: -56, born: t };
        if (g.hp < g.maxHp * 0.35)
          g.night.announce(g, ["何やってんの！", "Pull yourself together!"]);
      }
      if (this.shot && t - this.shot.born >= 0.7) {
        this.shot = undefined;
        g.fx(p, 180, "#ff984d", "ON THE HOUSE!", 0.7);
        for (const a of g.guests)
          if (Math.hypot(a.x - p.x, a.y - p.y) < 180)
            g.damage(a, g.power * 2, 21);
      }
      if (
        t >= this.nextHeal &&
        p.y < 52 &&
        Math.abs(p.x - 380) < 60 &&
        g.hp < g.maxHp
      ) {
        this.nextHeal = t + 30;
        g.hp = Math.min(g.maxHp, g.hp + 20);
        g.fx(p, 48, "#65ffac", "STAFF +HP", 0.8);
        g.sound("xp");
      }
    }
    if (u[director] && t >= this.nextCut && !g.drinks.show) {
      this.nextCut = t + 20;
      this.cut = 2.1;
      g.sound("bell");
    }
    if (this.cut > 0) {
      this.cut = Math.max(0, this.cut - dt);
      if (!this.cut) {
        for (const a of g.guests)
          g.damage(a, g.power * (g.floor.bonus.has(4) ? 6 : 3), director);
        g.fx(p, 260, "#fff58c", "ACTION!", 0.9);
        g.sound("bass");
      }
    }
    if (u[13] && u[4] && t >= this.cold) {
      this.cold = t + 6;
      g.fx(p, 150, "#92faff", "ICE!", 0.55);
      for (const a of g.guests)
        if (Math.hypot(a.x - p.x, a.y - p.y) < 150) {
          a.dazed = 1.2;
          g.damage(a, g.power, 13);
        }
    }
  }
  act(g: Shift, a: Guest, d: number) {
    if (
      a.special ||
      a.role === undefined ||
      a.role === 11 ||
      a.acted ||
      d > 155 ||
      a.dazed > 0 ||
      this.cut
    )
      return;
    const t = g.time;
    a.acted = true;
    switch (a.role) {
      case 1:
        for (let i = 0; i < 4; i++) g.add(0, i * 1.57);
        break;
      case 2:
        this.sway = t + 3;
        break;
      case 3:
        g.nextMic = t;
        break;
      case 4:
        a.dazed = 7;
        a.r = 24;
        break;
      case 5:
        this.wet = { x: a.x, y: a.y, until: t + 6 };
        break;
      case djThief:
        g.night.djReady = Math.max(g.night.djReady, t + 10);
        a.x = booth.x;
        a.y = booth.y;
        a.dazed = 4;
        break;
      case 7:
        this.slow = t + 0.65;
        break;
      case 10:
        for (const offset of [-65, 0, 65])
          g.hazards.push({
            x: g.p.x + offset,
            y: g.p.y,
            from: { x: a.x, y: a.y },
            age: 0,
            r: 26,
          });
        break;
      case 8:
        this.flash = t + 0.24;
        break;
    }
    g.fx(a, 34, "#ffbc60", roles[a.role][1], 0.62);
  }
}
