import { House } from "./house";
import { Happenings } from "./happenings";
import { equipment } from "./ledger";
import type { Shift } from "./game";
export const booth = { x: 755, y: 32 };
export const regulars = [
  ["マイク独占部長", "Mic hog"],
  ["終電ダッシュ先輩", "Last train"],
  ["コールの女王", "Chant queen"],
  ["ハシゴ酒の達人", "Bar hopper"],
  ["帰らない幹事", "The holdout"],
] as const;
export const waves = [
  { time: 60, title: ["二次会の団体", "AFTERPARTY"], kind: 0 },
  { time: 170, title: ["終電逃し", "LAST TRAIN"], kind: 1 },
  { time: 270, title: ["貸切パーティー", "PRIVATE PARTY"], kind: 2 },
  { time: 420, title: ["二次会の団体", "AFTERPARTY"], kind: 0 },
  { time: 520, title: ["終電逃し", "LAST TRAIN"], kind: 1 },
];
export class Night {
  house = new House();
  events = new Happenings();
  nextVip = 45;
  nextWave = 0;
  waveRemaining = 0;
  waveKind = 0;
  nextCohort = 0;
  djReady = 20;
  beats = 0;
  nextBeat = 0;
  rushUntil = 0;
  nextRush = 0;
  banner = ["", ""];
  until = 0;
  announce(s: Shift, title: readonly string[]) {
    this.banner = [...title];
    this.until = s.time + 2.4;
  }
  tick(s: Shift, dt: number) {
    const { time: t, p } = s;
    if (
      s.hasTables &&
      !s.daily &&
      !s.endless &&
      s.owned & equipment.vip &&
      t >= this.nextVip
    ) {
      this.nextVip = (Math.floor((t - 45) / 60) + 1) * 60 + 45;
      const angle = s.random() * 2 * Math.PI;
      for (let i = 0; i < 3; i++) {
        s.add(2, angle + (i * 2 * Math.PI) / 3);
        const a = s.guests[s.guests.length - 1];
        a.vip = true;
        a.hp = a.max = Math.round(a.max * 1.6);
        a.speed *= 1.25;
      }
      this.announce(s, ["VIP 3名様！", "VIP PARTY ×3"]);
      s.sound("bell");
    }
    const wave = waves[this.nextWave];
    const arriving = wave && t >= wave.time;
    if (arriving) {
      this.nextWave++;
      this.announce(s, wave.title);
      this.waveKind = wave.kind;
      this.waveRemaining = 24 + this.nextWave * 12;
      this.nextCohort = t;
      s.sound("bell");
    }
    if (this.waveRemaining && t >= this.nextCohort) {
      const count = Math.min(12, this.waveRemaining);
      for (let i = 0; i < count && s.guests.length < 156; i++) {
        s.add(this.waveKind, (i * Math.PI * 2) / count + this.waveRemaining);
        s.guests[s.guests.length - 1].rush = true;
      }
      this.waveRemaining -= count;
      this.nextCohort = t + 1.6;
    }
    if (arriving && wave.kind !== 1 && t - wave.time < 1) this.events.start(s);
    this.events.tick(s);
    this.house.tick(s, dt);
    if (t - dt < 510 && s.lastRound) {
      this.announce(s, ["ラストオーダー", "LAST ORDERS"]);
      s.sound("boss");
    }
    if (
      s.hasDjBooth && t >= this.djReady &&
      Math.hypot(p.x - booth.x, p.y - booth.y) <= s.djRadius
    ) {
      this.djReady = t + (s.owned & 4 ? 30 : 45);
      this.beats = 8;
      this.nextBeat = t + 60 / (s.finale && s.finale.hp > 0 ? 156 : 144);
      this.announce(s, ["DJタイム", "DJ TIME"]);
    }
    if (!s.hasDjBooth) this.beats = 0;
    if (this.beats && t >= this.nextBeat) {
      this.beats--;
      if (!this.beats && this.house.enabled(s)) {
        s.floor.burst(s, booth, 320, 5, "OVERLOAD!", "#5cfff3");
        s.sound("smash");
      }
      this.nextBeat += 60 / (s.finale && s.finale.hp > 0 ? 156 : 144);
      s.fx(p, 370, this.beats % 2 ? "#36ffda" : "#ff48bb", "", 0.49);
      s.sound("bass");
      for (const g of s.guests)
        s.damage(g, s.power * (this.beats === 0 ? 2 : 0.62), 20);
    }
    if (t >= 300 && s.upgrades[18] >= 3 && t >= this.nextRush) {
      this.rushUntil = t + 6;
      this.nextRush = t + 36;
      s.sound("fever");
      this.announce(s, ["泥酔覚醒", "OVERDRIVE"]);
    }
  }
}
