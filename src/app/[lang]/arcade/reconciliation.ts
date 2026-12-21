import type { Shift } from "./game";
import { W } from "./field";

const partners = ["Mune", "Ten", "Megu"] as const;

export class Reconciliation {
  partner = 0;
  side = 1;
  started = -Infinity;
  boostedUntil = 0;
  private next = 0;
  private pending = false;

  pose(time: number) {
    const age = time - this.started;
    if (age < 1.75) return age < 0.36 || age > 1.44 ? 0 : 1;
    if (age >= 5 && age < 6.8) return age < 5.82 ? 2 : 3;
    return -1;
  }

  tick(s: Shift, level: number, source: number) {
    const t = s.time;
    if (this.pending && t >= this.started + 5) {
      this.pending = false;
      this.boostedUntil = t + 6 + 2 * level;
      s.sound("cheers");
      s.fx(s.p, 85, "#ffdb57", "", 0.6);
    }
    if (s.comedy.act || t < this.next || t < s.spotlight.cutUntil) return;
    const radius = 115 + 20 * level;
    const targets = s.guests.filter(g => g.hp > 0 &&
      Math.hypot(g.x - s.p.x, g.y - s.p.y) <= radius + g.r);
    if (!targets.length) return;
    s.cast(source);
    s.report.teams++;
    this.started = t;
    this.next = t + 24 - 2 * level;
    this.partner = Math.floor(s.random() * partners.length);
    this.side = s.p.x > W - 100 ? -1 : s.p.x < 100 ? 1 : s.face;
    this.pending = true;
    s.sound("slapEnd");
    s.fx(s.p, radius, "#ff704a", "", 0.54);
    for (const g of targets) s.damage(g, s.power * (2 + level), source);
  }

  caption(time: number, en: boolean) {
    const who = partners[this.partner];
    return this.pose(time) < 2
      ? en ? [`I never thought you'd`, `do that, ${who}!`]
        : [`俺は${who}がそんなやつだとは`, "思わなかったな"]
      : en ? ["Cheers to making up!", "POWER +30%"] : ["和解界隈！", "攻撃力 +30%"];
  }
}

export function drawReconciliation(c: CanvasRenderingContext2D, s: Shift,
  sheet: HTMLImageElement, reduce: boolean) {
  const scene = s.kawa.reconciliation;
  const frame = scene.pose(s.time);
  const age = s.time - scene.started;
  const toast = frame >= 2;
  const approach = reduce ? 0 : Math.max(0, 1 - (toast ? age - 5 : age) * 5);
  const distance = (toast ? scene.partner === 2 ? 59 : 68 : 74) + Math.round(12 * approach);
  c.save();
  c.translate(Math.round(s.p.x), Math.round(s.p.y));
  c.scale(scene.side, 1);
  const sprite = (row: number, pose: number) =>
    c.drawImage(sheet, pose * 96, row * 96, 96, 96, -37, -48, 74, 74);
  sprite(0, frame);
  c.save();
  c.translate(distance, 0);
  c.scale(-1, 1);
  sprite(scene.partner + 1, frame);
  c.restore();
  if (!reduce && (frame === 1 || frame === 2)) {
    c.fillStyle = toast ? "#fff498" : "#ff542e";
    const pulse = Math.floor(age * 9) % 2;
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 4; i++)
        c.fillRect(35 + dir * (4 + i * 2), -34 - 2 * i - pulse, 3, 3);
    }
    c.fillRect(34, -46 - pulse, 3, 8);
  }
  c.restore();
}
