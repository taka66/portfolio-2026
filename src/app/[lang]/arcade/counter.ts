import { causes } from "./combat";
import { kitchenPose } from "./kai";
import type { Guest, Shift } from "./game";
import { equipment } from "./ledger";
import { counterPose, toastTime } from "./barCrew";
import { servicePose } from "./service";

export const decks = { x: 760, y: -48 };
const delay = 1.6;
const reach = 600;
const speed = 225;
// Angles in radians. Telegraph the same openings used by both hit tests.
const gaps = [1.15, 1.95, 2.52, 2.98];
const halfGap = 0.105;
function sheltered(p: { x: number; y: number }) {
  const angle = Math.atan2(p.y - decks.y, p.x - decks.x);
  return angle < 0 || gaps.some((center) => Math.abs(angle - center) < halfGap);
}
const distance = (p: { x: number; y: number }) =>
  Math.hypot(p.x - decks.x, p.y - decks.y);

// Only take orders while the bartender is at the counter, away from the decks.
export function bartender(s: Shift, reduce: boolean) {
  if (s.izakaya && !s.finale) {
    const pose = kitchenPose(s.time, reduce);
    if (pose.frame === 7) return { x: pose.x, name: pose.drink };
    return;
  }
  if (!s.hasTables) return;
  const t = s.time;
  if (s.arrival?.partner === "Megu") return;
  if (s.dualStaff && s.arrival?.partner !== "Mune" && s.p.x >= 565) return { x: 626, name: "Mune" };
  if ((s.isStaff || s.isDj) && s.arrival?.partner !== "Mune") {
    const pose = servicePose(t, s.isDj, reduce);
    if (
      (pose.action === "mix" || pose.action === "shot") &&
      (!s.isDj || s.p.x >= 510)
    )
      return { x: pose.x, name: "Mune" };
  }
  if (s.isStaff || toastTime(t, reduce) !== null) return;
  if (s.isDj && !reduce && t % 48 >= 23 && t % 48 < 31) return;
  const pose = counterPose(t, 0, false, false);
  if (!reduce && pose.frame >= 28 && pose.frame <= 31) return;
  return { x: reduce ? 380 : pose.x, name: "Megu" };
}

export class Counter {
  nextDrink = 0;
  served?: { x: number; start: number };
  boostedUntil = 0;
  private nextCheck = 44;
  mistake = -Infinity;
  private hit = new Set<Guest>();
  private crossed = false;
  private sounded = false;
  radius(t: number) {
    return (t - this.mistake - delay) * speed;
  }
  tick(s: Shift, reduce: boolean) {
    const { time: t, p } = s;
    if (!s.hasTables && !(s.izakaya && !s.finale)) {
      this.mistake = -Infinity;
      this.served = undefined;
      this.hit.clear();
      return false;
    }
    if (this.served && t - this.served.start >= 0.55) {
      this.served = undefined;
      this.boostedUntil = t + 8;
      s.hp = Math.min(s.maxHp, s.hp + 12);
      s.traits.sip(s);
      s.sound("cheers");
      s.fx(p, 48, "#ffda63", "ATK +20%", 0.85);
    }
    if (t >= this.nextDrink && p.y <= 60) {
      const host = bartender(s, reduce);
      if (host && Math.abs(host.x - p.x) < 48) {
        this.nextDrink = t + 6;
        if (s.izakaya || s.random() < 0.55) {
          this.served = { x: host.x, start: t };
          this.nextDrink = t + (s.izakaya ? 14 : s.owned & equipment.beer ? 20 : 32);
          s.fx({ x: host.x, y: -60 }, 30, "#ffee92", host.name + "!", 0.6);
          s.sound("glass");
        }
      }
    }
    // At :44 of each 48s rotation Tai is back from both service and toasts.
    if (s.isDj || s.izakaya) return false;
    if (t >= this.nextCheck) {
      const onTime = t - this.nextCheck < 0.5;
      this.nextCheck = 44 + 48 * (1 + Math.floor((t - 44) / 48));
      if (onTime && s.arrival?.partner !== "Tai" && !s.banter.line && s.night.until <= t && !s.encore.cut && !s.finale && s.random() < 0.45) {
        this.mistake = t;
        this.sounded = false;
        this.crossed = false;
        this.hit.clear();
        s.night.announce(s, [
          "Tai「やべっ…」  緑の切れ目へ！",
          "Tai: Oops… Dodge through green!",
        ]);
        s.sound("bell");
      }
    }
    const r = this.radius(t);
    if (r < 0) return false;
    if (r > reach) {
      this.mistake = -Infinity;
      this.hit.clear();
      return false;
    }
    if (!this.sounded) {
      s.sound("bass");
      this.sounded = true;
    }
    for (const g of s.guests) {
      if (g.hp <= 0 || this.hit.has(g) || Math.abs(distance(g) - r) > g.r + 9 || sheltered(g))
        continue;
      this.hit.add(g);
      s.damage(g, s.power * 3, 20);
    }
    if (!this.crossed && Math.abs(distance(p) - r) <= 20 && !sheltered(p)) {
      this.crossed = true;
      if (
        !s.hurt &&
        !s.encore.cut &&
        !s.mune.car.riding &&
        !s.staff.riding &&
        s.fuji.taxiUntil <= t
      )
        return s.takeHit(8, 0.65, 0.12, causes.decks, decks);
    }
    return false;
  }
}

export function drawFeedback(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  reduce: boolean,
) {
  const age = s.time - s.counter.mistake;
  if (!Number.isFinite(age)) return;
  c.save();
  c.translate(decks.x, decks.y);
  if (age < 1.9) {
    const frame = reduce ? 1 : age < 0.48 ? 0 : age < delay ? 1 : 2;
    c.drawImage(sheet, frame * 96, 288, 96, 96, -41, -66, 82, 82);
    c.fillStyle = "#ffe06a";
    c.fillRect(26, -67, 4, 12);
    c.fillRect(26, -52, 4, 4);
  }
  const r = s.counter.radius(s.time);
  c.fillStyle = "#42ffbf2b";
  c.strokeStyle = "#7dffcf99";
  c.lineWidth = 1;
  for (const center of gaps) {
    c.beginPath();
    c.arc(0, 0, reach, center - halfGap, center + halfGap);
    c.arc(0, 0, Math.max(0, r - 20), center + halfGap, center - halfGap, true);
    c.closePath();
    c.fill();
    c.stroke();
  }
  if (r > 0) {
    for (const offset of [0, 9, 17]) {
      if (r < offset) continue;
      c.beginPath();
      let start = 0;
      for (const center of gaps) {
        c.moveTo(Math.cos(start) * (r - offset), Math.sin(start) * (r - offset));
        c.arc(0, 0, r - offset, start, center - halfGap);
        start = center + halfGap;
      }
      c.moveTo(Math.cos(start) * (r - offset), Math.sin(start) * (r - offset));
      c.arc(0, 0, r - offset, start, Math.PI);
      c.lineWidth = offset ? 2 : 5;
      c.strokeStyle = offset ? "#ff317aaa" : "#ffeda6";
      c.stroke();
    }
  }
  c.restore();
}
