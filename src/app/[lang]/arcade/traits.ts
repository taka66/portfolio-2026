import type { Guest, Point, Shift } from "./game";
import { approach, clearTables } from "./tables";
import { spotlightSource } from "./spotlight";
import { clamp, W, H } from "./field";

export const traitSource = spotlightSource + 3;
type Buddy = Point & {
  skin: number;
  until: number;
  next: number;
  step: number;
  dir: number;
  clink: number;
  source: number;
};
const fistDuration = 6;
export class Traits {
  fistNotice(time: number) {
    const elapsed = time - (this.until - fistDuration);
    return elapsed >= 0 && elapsed < 0.8;
  }
  cups = 0;
  until = 0;
  nextCounter = 0;
  buddies: Buddy[] = [];
  groove = 0;
  pulse?: Point & { born: number; radius: number };
  private beat = 0;
  private beats = 0;
  private lock = 0;
  // The audio clock supplies phase only. Never replay beats missed in menus.
  musicPhase?: () => number | undefined;

  sip(s: Shift) {
    if (s.isNaoto || s.isChi || s.isRio || s.isNana || s.isMura || s.isPing || s.isTomo || s.isKai || s.isFuji || s.isAsa || s.isTen) return;
    if (s.isKawa) {
      s.kawa.sip(s);
      return;
    }
    if (s.isDj || s.isStaff || s.time < this.until) return;
    if (++this.cups < 3) return;
    this.cups = 0;
    this.until = s.time + fistDuration;
    this.nextCounter = s.time;
    s.sound("stir");
    s.fx(s.p, 86, "#ffb347", "", 0.8);
  }
  counter(s: Shift) {
    if (s.time >= this.until || s.time < this.nextCounter || !s.moving)
      return false;
    this.nextCounter = s.time + 1.5;
    s.hurt = 0.68;
    s.floor.burst(s, s.p, 92, 2.8, "COUNTER!", "#ffd06c", traitSource);
    s.sound("slapEnd");
    return true;
  }
  recruit(s: Shift, a: Guest) {
    if (
      !s.isStaff ||
      a.kind === 4 ||
      a.vip ||
      a.role !== undefined ||
      this.buddies.length >= 3 ||
      !s.staff.invited.includes(a)
    )
      return;
    this.addBuddy(s, a, traitSource);
  }
  addBuddy(s: Shift, a: Guest, source: number) {
    this.buddies.push({
      source,
      x: a.x,
      y: a.y,
      skin: a.skin,
      step: 0,
      dir: 1,
      until: s.time + 7,
      next: s.time + 0.35,
      clink: 0,
    });
    s.fx(a, 25, "#ff87bc", "♥", 0.55);
  }
  private help(s: Shift, dt: number) {
    const t = s.time;
    for (let i = this.buddies.length - 1; i >= 0; i--) {
      const b = this.buddies[i];
      if (t >= b.until) {
        this.buddies.splice(i, 1);
        continue;
      }
      let target: Guest | undefined,
        range = 195;
      for (const a of s.guests) {
        if (a.hp <= 0) continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < range) {
          range = d;
          target = a;
        }
      }
      const goal = target ?? { x: s.p.x + (i - 1) * 52, y: s.p.y + 48 };
      const distance = Math.hypot(goal.x - b.x, goal.y - b.y);
      if (distance > (target ? 33 : 8)) {
        let angle = Math.atan2(goal.y - b.y, goal.x - b.x);
        if (s.hasTables) angle = approach(b, goal, 11, angle, s.toppled);
        b.x = clamp(b.x + Math.cos(angle) * dt * 160, 12, W - 12);
        b.y = clamp(b.y + Math.sin(angle) * dt * 160, 12, H - 12);
        if (s.hasTables) clearTables(b, 11, s.toppled);
        b.step = (b.step + dt * 11) % 4;
        b.dir = goal.x > b.x ? 1 : -1;
      }
      if (target && range <= 50 && t >= b.next) {
        b.next = t + 1.45;
        b.clink = t + 0.3;
        s.floor.burst(
          s,
          target,
          54,
          s.isStaff ? 1 : 0.78,
          "",
          "#ff8fbc",
          b.source,
        );
        s.sound("glass");
      }
    }
  }
  tick(s: Shift, dt: number) {
    if (this.buddies.length) this.help(s, dt);
    if (!s.isDj) return;
    const bpm =
      s.finale && s.finale.hp > 0
        ? 156.9
        : s.spotlight.active || s.lastRound
          ? 144
          : s.street
              ? 128.25
              : 144;
    const phase = this.musicPhase?.();
    const prev = this.beat;
    this.beat = phase === undefined ? (prev + (dt * bpm) / 60) % 1 : phase % 1;
    if (this.beat >= prev || prev - this.beat < 0.5 || s.time < this.lock)
      return;
    this.lock = s.time + 0.3;
    if (++this.beats < 4) return;
    this.beats = 0;
    const radius = 92 + this.groove * 20;
    const listeners = s.guests.filter(
      (a) => a.hp > 0 && Math.hypot(a.x - s.p.x, a.y - s.p.y) <= radius + a.r,
    );
    const packed = listeners.length >= 3 || listeners.some((a) => a.kind === 4);
    this.groove = clamp(this.groove + (packed ? 1 : -1), 0, 4);
    if (!listeners.length) return;
    this.pulse = { ...s.p, radius, born: s.time };
    s.sound("bass");
    for (const a of listeners)
      s.damage(a, s.power * (0.45 + 0.18 * this.groove), traitSource);
    if (this.groove === 4) s.fx(s.p, radius, "#65efff", "DROP!", 0.38);
  }
}
