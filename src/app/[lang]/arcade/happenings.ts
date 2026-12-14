import { crowd, pop, popRadius } from "./house";
import type { Guest, Point, Shift } from "./game";
import { W, H, clamp } from "./field";
import { projectile } from "./projectiles";

export const events = ["party", "champagne", "blackout"] as const;
type EventId = (typeof events)[number];
const details = {
  party: {
    title: ["団体客が乱入！", "Party crashers!"],
    goal: ["王冠の幹事を倒せ", "KO the crowned hosts"],
    color: "#ff83bc",
  },
  champagne: {
    title: ["シャンパン祭り", "Champagne night"],
    goal: ["ボトルに近づいて開けろ", "Pop the bottles"],
    color: "#ffe373",
  },
  blackout: {
    title: ["停電！", "Lights out!"],
    goal: ["稲妻マークに触れて復旧", "Restore power"],
    color: "#66ffe1",
  },
} as const;
const stations = [
  { x: 130, y: 102 },
  { x: 441, y: 93 },
  { x: 734, y: 197 },
  { x: 185, y: 434 },
  { x: 504, y: 429 },
  { x: 746, y: 321 },
];
function pick<T>(pool: T[], g: Shift) {
  return pool.splice(Math.floor(g.random() * pool.length), 1)[0];
}
export class Happenings {
  remaining: EventId[] = [...events];
  active?: EventId;
  deadline = 0;
  cleared = 0;
  attempts = 0;
  rewardUntil = 0;
  hosts: Guest[] = [];
  spots: Point[] = [];
  get targets(): Point[] {
    return this.active === "party" ? this.hosts : this.spots;
  }
  get goal() {
    return this.active === "blackout" ? 2 : 3;
  }
  start(g: Shift) {
    if (
      !g.hasTables ||
      g.floor.tour ||
      g.daily ||
      g.endless ||
      g.anniversary ||
      !this.remaining.length ||
      this.active
    )
      return;
    const id = pick(this.remaining, g);
    this.active = id;
    this.deadline = g.time + 20;
    this.attempts++;

    if (id === "party") {
      // Use the arriving group, or the existing crowd when the spawn cap is full.
      const pool = g.guests
        .filter((a) => a.hp > 0 && a.kind !== 4 && !a.vip)
        .reverse();
      if (pool.length < 3) {
        this.active = undefined;
        this.attempts--;
        return;
      }
      for (let i = 0; i < 3; i++) {
        const host = pool[i * Math.min(4, Math.floor(pool.length / 3))];
        host.hp = host.max = Math.round(host.max * 1.5);
        this.hosts.push(host);
      }
    } else {
      const pool = stations.filter(
        (a) => Math.hypot(g.p.x - a.x, g.p.y - a.y) > 95,
      );
      for (let i = 0; i < this.goal; i++) this.spots.push({ ...pick(pool, g) });
    }
    g.night.announce(g, details[id].title);
  }
  tick(g: Shift) {
    const id = this.active;
    if (!id) return;
    if (g.time >= this.deadline) {
      this.active = undefined;
      this.spots = [];
      this.hosts = [];
      g.night.announce(
        g,
        id === "blackout"
          ? ["電気が戻った！", "Lights back on!"]
          : ["お開き！", "Time’s up!"],
      );
      return;
    }
    if (id === "party") {
      for (let i = this.hosts.length - 1; i >= 0; i--) {
        const host = this.hosts[i];
        if (host.hp > 0) continue;
        this.hosts.splice(i, 1);
        g.floor.burst(g, host, 112, 2, "CHEERS!", details.party.color);
        g.sound("cheers");
      }
    } else {
      const i = this.spots.findIndex(
        (p) => Math.hypot(p.x - g.p.x, p.y - g.p.y) <= 34,
      );
      if (i < 0) return;
      const [p] = this.spots.splice(i, 1);
      if (id === "champagne") {
        pop(g, p, 12 * (3 - this.spots.length));
      } else {
        g.fx(p, 100, details[id].color, "ON!", 0.5);
        g.sound("zing");
        for (const a of g.guests)
          if (a.kind !== 4) a.dazed = Math.max(a.dazed, 1.4);
      }
    }
    if (this.targets.length) return;
    this.active = undefined;
    this.cleared++;
    this.rewardUntil = g.time + 3;
    g.sound("level");
    g.fx(g.p, 170, details[id].color, "", 0.6);
  }
}

export function dimRoom(c: CanvasRenderingContext2D, s: Shift) {
  const h = s.night.events;
  if (h.active !== "blackout") return;
  const light = c.createRadialGradient(s.p.x, s.p.y, 48, s.p.x, s.p.y, 185);
  light.addColorStop(0, "#ffefad20");
  light.addColorStop(1, h.spots.length === 2 ? "#0c0827d9" : "#100c3588");
  c.fillStyle = light;
  c.fillRect(-150, -175, W + 300, H + 250);
}

export function drawHappening(
  c: CanvasRenderingContext2D,
  s: Shift,
  props: HTMLImageElement,
  reduce: boolean,
  left: number,
  top: number,
  w: number,
  h: number,
) {
  const e = s.night.events,
    bottle = s.night.house.bottle,
    id = bottle ? "champagne" : e.active;
  if (!id) return;
  const color = details[id].color;
  c.save();
  for (const p of bottle ? [bottle] : e.targets) {
    const x = Math.round(p.x),
      y = Math.round(p.y) - (id === "party" ? 59 : 0);
    const px = clamp(x, left + 23, left + w - 23),
      py = clamp(y, top + 64, top + h - 52);
    c.save();
    c.translate(px, py);
    const offscreen = px !== x || py !== y;
    if (offscreen) {
      c.save();
      c.rotate(Math.atan2(y - py, x - px));
      c.fillStyle = color;
      for (let i = -2; i <= 2; i++)
        c.fillRect(19 - 3 * Math.abs(i), i * 3 - 1, 4, 3);
      c.restore();
      c.scale(0.72, 0.72);
    }
    if (id === "champagne" && !offscreen) {
      const n = crowd(s, p);
      c.strokeStyle = n >= 10 ? "#ffe373cc" : "#ffe37365";
      c.lineWidth = 2;
      c.setLineDash([6, 9]);
      c.beginPath();
      c.arc(0, 0, popRadius, 0, 2 * Math.PI);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = "#170f27";
      c.fillRect(-22, -42, 44, 18);
      c.fillStyle = color;
      c.font = "bold 14px monospace";
      c.textAlign = "center";
      c.fillText("×" + n, 0, -28);
    }
    if (id === "party") {
      c.fillStyle = "#260e31";
      c.fillRect(-12, -6, 24, 14);
      c.fillStyle = color;
      c.fillRect(-10, 1, 20, 5);
      for (const j of [-8, 0, 8]) c.fillRect(j - 2, j ? -4 : -7, 4, 9);
    } else {
      c.fillStyle = "#140c30db";
      c.beginPath();
      c.arc(0, 0, 18, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = color;
      c.lineWidth = 2;
      c.stroke();
      if (!reduce) c.translate(0, Math.round(2 * Math.sin(s.time * 5)));
      if (id === "champagne") {
        projectile(c, props, "cascade", 40);
        c.fillStyle = color;
        for (const j of [-1, 1]) {
          c.fillRect(j * 11 - 1, -12, 2, 8);
          c.fillRect(j * 11 - 4, -9, 8, 2);
        }
      } else {
        c.fillStyle = color;
        for (let j = 0; j < 6; j++) {
          c.fillRect(1 - j * 2, -12 + j * 2, 8, 2);
          c.fillRect(1 - j * 2, j * 2, 8, 2);
        }
      }
    }
    c.restore();
  }
  c.restore();
}

export function drawEventHud(
  c: CanvasRenderingContext2D,
  s: Shift,
  vw: number,
  en: boolean,
  font: string,
) {
  const e = s.night.events,
    id = e.active;
  const booking = s.night.house;
  if (booking.target && s.canTalk) {
    const left = Math.ceil(booking.deadline - s.time);
    const count = Math.min(booking.target, s.kills - booking.before);
    c.save();
    c.fillStyle = "#140925ed";
    c.fillRect(
      vw / 2 - Math.min(vw - 16, 356) / 2,
      5,
      Math.min(vw - 16, 356),
      31,
    );
    c.fillStyle = left <= 5 ? "#ff8682" : "#ffe373";
    c.font = "bold 15px " + font;
    c.textAlign = "center";
    const hint = booking.bottle
      ? en
        ? "Lure to bottle"
        : "集めて抜栓！"
      : en
        ? "Group"
        : "団体予約";
    c.fillText(
      hint + "   " + count + "/" + booking.target + " KO   " + left + "s",
      vw / 2,
      26,
      Math.min(338, vw - 25),
    );
    c.restore();
    return;
  }
  if ((!id && e.rewardUntil <= s.time) || !s.canTalk || s.banter.line) return;
  const width = Math.min(vw - 18, 336),
    x = (vw - width) / 2;
  const color = id ? details[id].color : "#81ffbe";
  c.save();
  c.fillStyle = "#140925ed";
  c.fillRect(x, 5, width, 30);
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "bold " + (en ? 17 : 14) + "px " + font;
  if (id) {
    const left = Math.max(0, e.deadline - s.time);
    c.fillText(
      details[id].goal[+en] +
        "  " +
        (e.goal - e.targets.length) +
        "/" +
        e.goal +
        "   " +
        Math.ceil(left) +
        "s",
      vw / 2,
      19,
      width - 12,
    );
    c.fillRect(x, 33, (width * left) / 20, 2);
  } else
    c.fillText(
      en ? "CLEAR!  Gem magnet · 3s" : "達成！ 3秒間、宝石を自動回収",
      vw / 2,
      20,
      width - 10,
    );
  c.restore();
}
