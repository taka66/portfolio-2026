import type { Shift, Point, Guest } from "./game";

// Order matches the five persisted achievement bits.
export const secrets = [
  {
    id: "tray",
    name: ["お盆スピン", "Tray spin"],
    detail: [
      "8秒ごと、近くの客をまとめて攻撃し1秒足止め",
      "Every 8s, hit and stun nearby guests for 1s",
    ],
    color: "#8eeaff",
  },
  {
    id: "water",
    name: ["命のチェイサー", "Water break"],
    detail: [
      "HPが半分以下になると12回復。再使用45秒",
      "Heal 12 at half HP or below. 45s cooldown",
    ],
    color: "#54ffb8",
  },
  {
    id: "tower",
    name: ["シャンパンタワー", "Champagne tower"],
    detail: [
      "30コンボごと、近くの客から最大7人に連鎖攻撃",
      "Every 30 combo, chain through up to 7 guests",
    ],
    color: "#ffdd62",
  },
  {
    id: "retake",
    name: ["もう一回！", "Take two"],
    detail: [
      "12秒ごと、最寄りの客の位置に時間差で2回の範囲攻撃",
      "Every 12s, hit the nearest area twice, 0.5s apart",
    ],
    color: "#ff87d0",
  },
  {
    id: "vip",
    name: ["VIPサービス", "VIP service"],
    detail: [
      "5秒ごと、中ボス・大トリに威力6倍の一撃",
      "Every 5s, land a 6× hit on an elite or boss",
    ],
    color: "#ff994f",
  },
] as const;
export type Secret = (typeof secrets)[number]["id"];
export const secretSource = 23;
export function equipped(id: unknown, badges: number) {
  return secrets.find((s, i) => s.id === id && badges & (1 << i))?.id;
}

function nearest(g: Shift, p: Point, range: number, seen?: Set<Guest>) {
  let target: Guest | undefined;
  for (const guest of g.guests) {
    if (guest.hp <= 0 || seen?.has(guest)) continue;
    const d = Math.hypot(guest.x - p.x, guest.y - p.y);
    if (d < range) {
      target = guest;
      range = d;
    }
  }
  return target;
}
export class SecretSkill {
  id?: Secret;
  ready = 0;
  pending = 0;
  repeat?: Point;
  traces: (Point & { from?: Point; born: number; r: number })[] = [];
  onCombo(n: number) {
    if (this.id === "tower" && n > 0 && n % 30 === 0) this.pending++;
  }
  tick(g: Shift) {
    const id = this.id;
    if (!id || g.daily) return;
    const t = g.time,
      p = g.p;
    if (this.traces.length)
      this.traces = this.traces.filter((f) => t - f.born < 0.48);
    if (t < this.ready) return;
    const trace = (a: Point, r: number, from?: Point) =>
      this.traces.push({
        x: a.x,
        y: a.y,
        born: t,
        r,
        from: from && { x: from.x, y: from.y },
      });
    const hit = (guest: Guest, m: number) =>
      g.damage(guest, g.power * m, secretSource);
    if (id === "water") {
      if (g.hp <= 0 || g.hp > g.maxHp / 2) return;
      const heal = Math.min(12, g.maxHp - g.hp);
      g.hp += heal;
      trace(p, 36);
      g.fx(p, 28, "#54ffb8", "+" + heal + " HP", 0.75);
      g.sound("zing");
      g.cast(secretSource);
      this.ready = t + 45;
    } else if (id === "tower") {
      if (!this.pending) return;
      let at: Point = p;
      const seen = new Set<Guest>();
      for (let i = 0; i < 7; i++) {
        const guest = nearest(g, at, i ? 185 : 260, seen);
        if (!guest) break;
        seen.add(guest);
        trace(guest, 16, at);
        hit(guest, 1.6);
        at = guest;
      }
      if (seen.size) {
        this.pending--;
        g.sound("cheers");
      }
    } else if (id === "vip") {
      const guest = g.guests.find((a) => a.kind === 4 && a.hp > 0);
      if (!guest) return;
      trace(guest, 42, p);
      hit(guest, 6);
      g.sound("bass");
      g.cast(secretSource);
      this.ready = t + 5;
    } else {
      const tray = id === "tray",
        radius = tray ? 115 : 88;
      const center = tray ? p : (this.repeat ?? nearest(g, p, 320));
      if (!center || (tray && !nearest(g, p, radius))) return;
      trace(center, radius);
      for (const a of g.guests) {
        if (a.hp <= 0 || Math.hypot(a.x - center.x, a.y - center.y) > radius)
          continue;
        if (tray) a.dazed = Math.max(a.dazed, 1);
        hit(a, tray ? 1.4 : 1.8);
      }
      g.sound(tray ? "mix" : "pop");
      this.repeat =
        tray || this.repeat ? undefined : { x: center.x, y: center.y };
      g.cast(secretSource);
      this.ready = t + (tray ? 8 : this.repeat ? 0.5 : 11.5);
    }
  }
}
