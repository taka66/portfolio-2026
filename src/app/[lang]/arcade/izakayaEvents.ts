import type { Guest, Point, Shift } from "./game";

export const houseEvents = [
  [
    "ウーロンハイ優しめで",
    "Light oolong highball",
    "HPを25％回復",
    "Heal 25% HP",
  ],
  [
    "ウーロンハイ濃いめで",
    "Strong oolong highball",
    "覚醒ゲージ＋35",
    "Gauge +35",
  ],
  [
    "推しチーム勝利！",
    "We won!",
    "祝砲！ 野球ボール12連投",
    "12 victory pitches!",
  ],
  [
    "推しチーム敗戦…",
    "We lost…",
    "やけ酒の団体が来店！",
    "Here come the fans!",
  ],
  [
    "巨漢の男参戦",
    "The big guy joins in!",
    "12秒間、俺に任せろ！",
    "I've got this for 12s!",
  ],
] as const;
const home = { x: 50, y: -8 };
type Ball = Point & { target: Guest; born: number };

function nearest(s: Shift, p: Point) {
  let target: Guest | undefined;
  let best = Infinity;
  for (const g of s.guests) {
    if (g.hp <= 0) continue;
    const d = Math.hypot(g.x - p.x, g.y - p.y);
    if (d < best) {
      target = g;
      best = d;
    }
  }
  return target;
}

export class IzakayaEvents {
  remaining: number[] = [];
  id = -1;
  started = -Infinity;
  balls: Ball[] = [];
  helper?: Point;
  facing = 1;
  lastSlam = -Infinity;
  private next = 0;
  private left = 0;
  private previous = 0;

  waitingForHeavyweight(s: Shift) {
    return this.remaining.length === 1 && this.remaining[0] === 4 && (s.heavyweightFighting || !!s.mura.helper);
  }

  begin(s: Shift) {
    if (!this.remaining.length) this.remaining = houseEvents.map((_, i) => i).filter(i => !s.isNaoto || i !== 4);
    const available = s.heavyweightFighting || s.mura.helper
      ? this.remaining.filter(i => i !== 4) : this.remaining;
    if (!available.length) return;
    const choices = available.filter(
      (i) =>
        i !== this.id &&
        (i !== 0 || s.hp < s.maxHp) &&
        (i !== 3 || s.guests.length < 160),
    );
    const pool = choices.length ? choices : available;
    this.id = pool[Math.floor(s.random() * pool.length)];
    this.remaining.splice(this.remaining.indexOf(this.id), 1);
    this.started = this.previous = s.time;
    this.next = s.time + 0.45;
    this.left = 0;
    s.sound(this.id === 2 ? "jackpot" : this.id === 3 ? "bell" : "cheers");
    if (this.id === 0) {
      const gain = Math.min(s.maxHp - s.hp, Math.ceil(s.maxHp / 4));
      s.hp += gain;
      s.fx(s.p, 82, "#72ffbc", "HP +" + gain, 1);
    } else if (this.id === 1) {
      s.spotlight.charge = Math.min(100, s.spotlight.charge + 35);
      s.fx(s.p, 82, "#ffc85a", "+35", 1);
    } else if (this.id === 2) this.left = 12;
    else if (this.id === 3) this.left = 18;
    else this.helper = { ...home };
  }

  tick(s: Shift, source: number) {
    const t = s.time,
      age = t - this.started;
    const dt = t - this.previous;
    this.previous = t;
    if (this.left && t >= this.next && age < 6) {
      if (this.id === 3) {
        for (let i = 0; i < 6 && this.left && s.guests.length < 160; i++) {
          s.add(0, this.left * 2.4);
          const guest = s.guests[s.guests.length - 1];
          guest.patron = this.left % 2 ? 1 : 2;
          guest.rush = true;
          this.left--;
        }
        this.next = t + 0.55;
      } else {
        const target = nearest(s, s.p);
        if (target) {
          this.balls.push({
            x: s.p.x + (this.left % 2 ? 32 : -32),
            y: s.p.y - 42,
            target,
            born: t,
          });
          this.left--;
          this.next = t + 0.16;
          s.sound("throw");
        }
      }
    }
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      const g = b.target.hp > 0 ? b.target : nearest(s, b);
      if (!g || t - b.born > 2) {
        this.balls.splice(i, 1);
        continue;
      }
      b.target = g;
      const d = Math.hypot(g.x - b.x, g.y - b.y);
      if (d <= 540 * dt + g.r + 6) {
        s.floor.burst(s, g, 70, 3, "HIT!", "#84d9ff", source);
        this.balls.splice(i, 1);
      } else {
        b.x += ((g.x - b.x) * 540 * dt) / d;
        b.y += ((g.y - b.y) * 540 * dt) / d;
      }
    }
    const h = this.helper;
    if (!h) return;
    const enemy = age < 12 && nearest(s, h);
    const goal = age >= 12 ? home : enemy || s.p;
    const distance = Math.hypot(goal.x - h.x, goal.y - h.y);
    if (age >= 12 && distance < 2) {
      this.helper = undefined;
      return;
    }
    if (Math.abs(goal.x - h.x) > 2) this.facing = Math.sign(goal.x - h.x);
    if (enemy && distance < 54 && t - this.lastSlam >= 1.1) {
      this.lastSlam = t;
      s.floor.burst(s, h, 102, 4, "DON!", "#61ffe7", source);
      s.sound("smash");
    }
    if (t - this.lastSlam < 0.3 || distance < 1) return;
    const step = Math.min(1, (dt * (age >= 12 ? 460 : 275)) / distance);
    h.x += (goal.x - h.x) * step;
    h.y += (goal.y - h.y) * step;
  }
}

export function drawIzakayaEvent(
  c: CanvasRenderingContext2D,
  s: Shift,
  hoodie: HTMLImageElement,
  reduce: boolean,
) {
  const event = s.spotlight.izakaya;
  const helper = event.helper;
  if (helper) {
    const elapsed = s.time - event.lastSlam;
    const frame =
      elapsed < 0.3 ? 15 : reduce ? 5 : 5 + (Math.floor(s.time * 10) % 2);
    c.save();
    c.translate(helper.x, helper.y);
    c.scale(event.facing, 1);
    c.fillStyle = "#1af5e24d";
    c.beginPath();
    c.ellipse(0, 22, 26, 6, 0, 0, Math.PI * 2);
    c.fill();
    c.drawImage(
      hoodie,
      (frame % 4) * 96,
      Math.floor(frame / 4) * 96,
      96,
      96,
      -36,
      -36,
      72,
      72,
    );
    c.fillStyle = "#64ffeb";
    c.beginPath();
    c.moveTo(-6, -41);
    c.lineTo(6, -41);
    c.lineTo(0, -34);
    c.fill();
    c.restore();
  }
  for (const b of event.balls) {
    c.save();
    c.translate(b.x, b.y);
    if (!reduce) {
      c.rotate(Math.atan2(b.target.y - b.y, b.target.x - b.x));
      c.fillStyle = "#6dccffbd";
      c.fillRect(-32, -2, 30, 4);
      c.rotate((s.time - b.born) * 16);
    }
    c.fillStyle = "#fff";
    c.strokeStyle = "#102958";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, 9, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = "#d42c41";
    for (const sign of [-1, 1])
      for (let i = -2; i <= 2; i++)
        c.fillRect(sign * (3 + Math.abs(i)) - 1, i * 3 - 1, 2, 2);
    c.restore();
  }
}

export function drawVenueCutIn(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  vw: number,
  vh: number,
  en: boolean,
  reduce: boolean,
  text: (t: string, x: number, y: number, color: string, size: number) => void,
) {
  const karaoke = s.floor.club ? s.spotlight.karaoke : undefined;
  const event = karaoke ?? s.spotlight.izakaya;
  if (
    event.id < 0 ||
    s.spotlight.cue !== -1 ||
    s.time >= s.spotlight.cutUntil ||
    s.intro ||
    s.encore.finish
  )
    return;
  const labels = karaoke?.labels ?? houseEvents[event.id];
  const w = Math.min(420, vw * 0.9, vh * 0.85),
    h = w / 4;
  const duel = s.tomoDuel?.tomo.view(s.time);
  const y = duel ? Math.max(vh * 0.17, s.finale ? 140 : 104) : vh * 0.17;
  c.save();
  if (!reduce)
    c.translate(Math.max(0, 1 - (s.time - event.started) * 6) * vw, 0);
  c.fillStyle = "#101e38";
  c.fillRect((vw - w) / 2 - 2, y - 2, w + 4, h + 55);
  c.drawImage(sheet, 0, (karaoke?.row ?? event.id) * 200 + 2, 800, 196, (vw - w) / 2, y, w, h);
  text(labels[+en], vw / 2, y + h + 19, "#ffde7f", Math.min(18, w / 14));
  text(
    labels[2 + Number(en)],
    vw / 2,
    y + h + 40,
    "#effaff",
    Math.min(14, w / 18),
  );
  c.restore();
}
