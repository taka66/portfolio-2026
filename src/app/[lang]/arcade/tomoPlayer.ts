import type { Guest, Point, Shift } from "./game";
import { dollCase } from "./kaiPlayer";
import { drawTomoProp } from "./tomoPixels";

export const quickSake = dollCase + 1;
export const guitar = quickSake + 1;
export const striker = quickSake + 2;
export const sakeTalk = quickSake + 3;
export const bikeRush = quickSake + 4;
export const rethink = quickSake + 5;
export const tomoMenu = [
  ["まず飲もー！", "First round!", "日本酒を速投。レベルごとに威力＋20%", "Quick sake toss. +20% power per level."],
  ["アコギで弾き語り", "Acoustic solo", "周囲を音波で攻撃。レベルで範囲と威力アップ", "Strum a growing wave of sound around you."],
  ["俺だったら決めてたなー", "I’d have scored that!", "遠くの客にシュート。着弾時に周囲にもダメージ", "Kick a ball at a distant guest for splash damage."],
  ["日本酒の蘊蓄", "Sake lecture", "近くの客を足止め。ボスには追加ダメージ", "Stun nearby guests. Deal extra damage to bosses."],
  ["泥酔・自転車にしがみつく", "Drunken bike grab!", "敵の近くで移動すると無敵で暴走。巻き込み、転倒時にも範囲攻撃", "Move near enemies to rush through them invincibly. Crash for area damage."],
  ["ちょっと考えさせて", "Lost in thought", "被弾を無効化して一時無敵。レベルごとに無敵時間が延長", "Block a hit and become invincible. Higher levels extend immunity."],
] as const;
export const tomoPaths = [
  {key:"live", id:guitar, name:["弾き語り","Live set"], effect:["音波の範囲と威力＋25%","Sound wave range and power +25%"], skills:[guitar,quickSake]},
  {key:"goal", id:striker, name:["ストライカー","Striker"], effect:["シュートの間隔を30%短縮","Shoot 30% sooner"], skills:[striker,quickSake]},
  {key:"sake", id:sakeTalk, name:["利き酒師","Sake expert"], effect:["蘊蓄が3人以上かボスに届くとHP＋4","Heal 4 HP for lecturing 3 guests or a boss"], skills:[sakeTalk,guitar]},
] as const;

export class TomoPlayer {
  path?: (typeof tomoPaths)[number];
  private nextChord = 0;
  private nextKick = 0;
  private nextTalk = 0;
  private strum = -Infinity;
  private lecture = -Infinity;
  private ball?: {from: Point; to: Point; start: number};
  private radius = 0;

  private bikeStart = -Infinity;
  private nextBike = 0;
  private crashed = false;
  private struck = new Set<Guest>();
  private thoughtStart = -Infinity;
  private thoughtEnd = -Infinity;

  // Use movement input for steering. Releasing it brakes without forcing a direction.
  ride(g: Shift, moving: boolean) {
    const level = g.upgrades[bikeRush], t = g.time;
    if (level && moving && t >= this.nextBike && !g.hurt && !g.spotlight.active &&
        !this.ball && t - Math.max(this.strum, this.lecture) >= 0.65 &&
        g.guests.some(a => a.hp > 0 && Math.hypot(a.x - g.p.x, a.y - g.p.y) < 120)) {
      this.bikeStart = t;
      this.nextBike = t + 15 - level;
      this.struck.clear();
      this.crashed = false;
      g.hurt = 1.6;
      g.fx(g.p, 40, "#86ffee", "GO!", 0.4);
    }
    const age = t - this.bikeStart;
    return moving && age >= 0.2 && age < 1.2 ? 2.25 : 1;
  }

  guard(g: Shift) {
    const t = g.time, level = g.upgrades[rethink];
    if (t < this.thoughtEnd || t - this.bikeStart < 1.6) return true;
    if (!level || t - this.thoughtStart < 18) return false;
    this.thoughtStart = t;
    const duration = 1.2 + 0.4 * level;
    this.thoughtEnd = t + duration;
    g.hurt = Math.max(g.hurt, duration);
    g.fx(g.p, 48, "#9eeaff", "…", 0.6);
    g.night.announce(g, ["ちょっと考えさせて… 無敵", "Thinking… INVINCIBLE"]);
    return true;
  }

  private chordRadius(g: Shift) {
    return (108 + 14 * g.upgrades[guitar]) * (this.path?.key === "live" ? 1.25 : 1);
  }

  play(g: Shift, source: number, power: number) {
    this.strum = g.time;
    const scale = this.path?.key === "live" ? 1.25 : 1;
    this.radius = this.chordRadius(g);
    g.sound("strum");
    g.floor.burst(g, g.p, this.radius, power * scale, "♪", "#ffbf67", source);
  }

  tick(g: Shift, source: number) {
    const t = g.time, u = g.upgrades;
    if (this.ball && t - this.ball.start >= 0.5) {
      g.floor.burst(g, this.ball.to, 68, 2 + u[striker], "GOAL!", "#86ffee", source + 2);
      this.ball = undefined;
    }
    const age = t - this.bikeStart;
    if (age >= 0.2 && !this.crashed && Number.isFinite(this.bikeStart)) {
      if (age < 1.2) {
        for (const a of g.guests) {
          if (a.hp <= 0 || this.struck.has(a) || Math.hypot(a.x-g.p.x, a.y-g.p.y) > 29 + a.r) continue;
          this.struck.add(a);
          if (a.kind !== 4) a.dazed = Math.max(a.dazed, 0.5);
          g.damage(a, g.power * (2 + u[bikeRush]), source + 4);
        }
      } else {
        this.crashed = true;
        this.struck.clear();
        g.sound("smash");
        g.floor.burst(g, g.p, 85, 2 + u[bikeRush], "!!", "#86ffee", source + 4);
      }
    }
    if (age < 1.6 || t < this.thoughtEnd) return;
    if (g.spotlight.active || this.ball || t - Math.max(this.strum, this.lecture) < 0.65) return;
    const near: Guest[] = [];
    let far: Guest | undefined, distance = 0, nearest = Infinity;
    for (const guest of g.guests) {
      if (guest.hp <= 0) continue;
      const d = Math.hypot(guest.x - g.p.x, guest.y - g.p.y);
      nearest = Math.min(nearest, d);
      if (d <= 155) near.push(guest);
      if (d <= 340 && d > distance) {
        distance = d;
        far = guest;
      }
    }
    if (u[guitar] && t >= this.nextChord && nearest < this.chordRadius(g)) {
      this.nextChord = t + 4 - 0.45 * u[guitar];
      this.play(g, source + 1, 1.6 + 0.6 * u[guitar]);
    } else if (u[striker] && far && t >= this.nextKick) {
      this.nextKick = t + (4.5 - 0.5 * u[striker]) * (this.path?.key === "goal" ? 0.7 : 1);
      this.ball = {from: {...g.p}, to: {x: far.x, y: far.y}, start: t};
      g.sound("throw");
    } else if (u[sakeTalk] && near.length && t >= this.nextTalk) {
      this.nextTalk = t + 6 - 0.5 * u[sakeTalk];
      this.lecture = t;
      const boss = near.some(a => a.kind === 4);
      g.fx(g.p, 155, "#83ebff", "…", 0.55);
      for (const a of near) {
        if (a.kind !== 4) a.dazed = Math.max(a.dazed, 0.65 + 0.25 * u[sakeTalk]);
        g.damage(a, g.power * (a.kind === 4 ? 3 : 1) * u[sakeTalk], source + 3);
      }
      if (this.path?.key === "sake" && (boss || near.length >= 3))
        g.hp = Math.min(g.maxHp, g.hp + 4);
    }
  }

  draw(c: CanvasRenderingContext2D, g: Shift, sheet: HTMLImageElement, reduce: boolean) {
    const t = g.time, chord = t - this.strum, talk = t - this.lecture;
    const kick = this.ball ? t - this.ball.start : 0;
    const bike = t - this.bikeStart, riding = bike < 1.6;
    const thinking = t < this.thoughtEnd;
    const frame = riding
      ? bike < 0.2 ? 44 + Math.floor(bike * 10)
        : bike < 1.2 ? 46 + (reduce ? 0 : Math.floor((bike-0.2)*9)%2)
        : 50 + Math.min(3, Math.floor((bike-1.2)*10))
      : thinking ? 36 + Math.min(3, Math.floor((t-this.thoughtStart)*3))
      : this.ball ? (kick < 0.1 ? 5 : kick < 0.2 ? 6 : 7)
      : chord < 0.65 ? 72 + (reduce ? 1 : Math.floor(chord * 8) % 4)
      : talk < 0.65 ? 16 + Math.floor(talk * 6)
      : g.throwing > 0 ? (g.throwing > 0.08 ? 78 : 79)
      : g.moving && !reduce ? 54 + Math.floor(Math.abs(g.stride) * 4) % 8 : 76;
    c.save();
    c.translate(Math.round(g.p.x), Math.round(g.p.y));
    c.scale(this.ball ? (this.ball.to.x < this.ball.from.x ? -1 : 1) : g.face, 1);
    if (thinking) {
      c.strokeStyle = "#9eeaff";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, -15, 34, -Math.PI/2, -Math.PI/2 + 2*Math.PI*(this.thoughtEnd-t)/(this.thoughtEnd-this.thoughtStart));
      c.stroke();
    }
    const size = riding ? 96 : 74;
    c.drawImage(sheet, frame % 8 * 192, 576 + Math.floor(frame / 8) * 192, 192, 192, -size/2, riding ? -44 : -47, size, size);
    c.restore();
    if (this.ball) {
      const k = Math.max(0, (kick - 0.2) / 0.3);
      const { from, to } = this.ball;
      drawTomoProp(c, "kick", from.x + (to.x-from.x)*k, from.y + (to.y-from.y)*k - (reduce ? 0 : Math.sin(Math.PI*k)*32), 1, k);
    } else if (chord < 0.55) {
      const r = this.radius * (reduce ? 0.85 : chord / 0.55);
      for (let i = 0; i < 10; i++)
        drawTomoProp(c, "note", g.p.x + Math.cos(i*Math.PI/5)*r, g.p.y + Math.sin(i*Math.PI/5)*r);
    } else if (talk < 0.65) drawTomoProp(c, "talk", g.p.x + 18, g.p.y - 48);
  }
}
