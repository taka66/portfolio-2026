import { projectile } from "./projectiles";
import { W, H, clamp } from "./field";
import type { Shift, Point } from "./game";
export const shot = 12,
  tea = 13,
  shirt = 14,
  diva = 15,
  mule = 16,
  spice = 17,
  round = 18;
export class Drinks {
  nextShot = 0;
  nextTea = 0;
  nextKick = 0;
  echo = Infinity;
  nextStar = 0;
  show = 0;
  nextShow = Infinity;
  sip = 0;
  glasses: (Point & { age: number })[] = [];
  getLook(s: Shift) {
    return this.show > 0 ? 3 : s.upgrades[shirt];
  }
  reset(s: Shift, id: number) {
    if (id === shot) this.nextShot = 0;
    if (id === tea) this.nextTea = 0;
    if (id === mule) this.nextKick = 0;
    if (id === round) {
      if (!s.isStaff && !s.isDj && !s.isKawa) s.spotlight.gain(s.time, 30);
      s.traits.sip(s);
      this.sip = 1.2;
      s.fx(s.p, 50, "#ff9e48", "CHEERS!", 0.9);
      s.sound("pop");
    }
    if (id === diva) this.transform(s);
  }
  transform(s: Shift) {
    this.show = 7;
    s.cast(diva);
    this.nextShow = s.time + 24;
    this.nextStar = 0;
    s.fx(s.p, 100, "#ffda41", "SHOW TIME!", 0.95);
    s.sound("level");
  }
  tick(s: Shift, dt: number) {
    const { p, upgrades: u, time } = s;
    if (!s.encore.cut && u[diva] && time >= this.nextShow) this.transform(s);
    this.show = Math.max(0, this.show - dt);
    this.sip = Math.max(0, this.sip - dt);
    if (this.glasses.length)
      this.glasses = this.glasses.filter((g) => (g.age += dt) < 0.55);
    if (this.show > 0 && time >= this.nextStar) {
      this.nextStar = time + 0.88;
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 + time;
        s.shots.push({
          ...p,
          vx: Math.cos(a) * 310,
          vy: Math.sin(a) * 310,
          life: 0.95,
          star: true,
        });
      }
    }
    if (u[tea] && time >= this.nextTea && s.hp < s.maxHp) {
      const gain = Math.min(4 + u[tea] * 3, s.maxHp - s.hp);
      s.hp += gain;
      s.cast(tea);
      this.nextTea = time + 13;
      s.fx(p, 48, "#91ff8d", "+" + gain + " HP", 0.9, "tea");
      s.sound("xp");
    }
    if (u[shot] && time >= this.nextShot) {
      let count = 0;
      for (const g of s.guests) {
        if (g.hp <= 0 || Math.hypot(g.x - p.x, g.y - p.y) > 74 + u[shot] * 8)
          continue;
        this.glasses.push({ x: g.x, y: g.y, age: 0 });
        g.dazed = 0.9;
        s.damage(g, s.power * 2, shot);
        if (u[0]) {
          s.fx(g, 72, "#ff8433");
          for (const other of s.guests)
            if (other !== g && Math.hypot(other.x - g.x, other.y - g.y) < 72)
              s.damage(other, s.power, shot);
        }
        s.spotlight.shots++;
        count++;
        if (count === 2 + u[shot]) break;
      }
      if (count) {
        s.cast(shot);
        this.nextShot = time + 2.4 - u[shot] * 0.24;
        s.sound("glass");
      }
    }
    const echo = time >= this.echo;
    if (u[mule] && (echo || time >= this.nextKick)) {
      if (echo) this.echo = Infinity;
      const r = 86 + 14 * u[mule] + (echo ? 90 : 0);
      let hit = false;
      for (const g of s.guests) {
        const dx = g.x - p.x,
          dy = g.y - p.y,
          d = Math.hypot(dx, dy);
        if (g.hp <= 0 || d > r) continue;
        const push = s.encore.cut ? 0 : (g.kind === 4 ? 22 : 80) / (d || 1);
        g.x = clamp(g.x + dx * push, 12, W - 12);
        g.y = clamp(g.y + dy * push, 12, H - 12);
        s.damage(g, s.power * 1.3, mule);
        hit = true;
      }
      if (hit) {
        if (!echo) s.infusions.kick(s);
        if (!echo && u[2]) this.echo = time + 0.32;
        s.cast(mule);
        if (!echo) this.nextKick = time + 5 - u[mule] * 0.55;
        s.fx(p, r, "#ff7131", "KICK!", 0.46, "kick");
        s.sound("pop");
      }
    }
  }
}
export function pour(
  c: CanvasRenderingContext2D,
  s: Shift,
  props: HTMLImageElement,
) {
  const d = s.drinks,
    p = s.p;
  c.save();
  for (const g of d.glasses) {
    const t = g.age / 0.55;
    c.save();
    c.translate(g.x, g.y - 18 - t * 32);
    c.rotate(-t * 1.3);
    projectile(c, props, "jager", 36);
    c.restore();
  }
  if (d.sip > 0.2) {
    c.save();
    c.translate(p.x + 9 * s.face, p.y - 29);
    c.scale(s.face, 1);
    c.rotate(-1.35 + 0.42 * Math.cos(d.sip * 6));
    projectile(c, props, "shot", 24, 0, 6);
    c.restore();
  }
  if (d.show > 0 || d.sip > 0) {
    c.fillStyle = d.show ? "#ffdc41" : "#e63d42";
    c.font = "bold 16px sans-serif";
    for (let i = 0; i < 4; i++) {
      const a = s.time * 4 + i * 1.57;
      c.fillText(
        d.show ? "✦" : "♫",
        p.x + Math.cos(a) * 29,
        p.y - 42 + Math.sin(a) * 7,
      );
    }
  }
  c.restore();
}

export const spiceRadius = (level: number) => (level ? 95 + 18 * level : 0);
