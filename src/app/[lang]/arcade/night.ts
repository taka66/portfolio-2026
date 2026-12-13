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
  nextWave = 0;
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
  tick(s: Shift) {
    const { time: t, p } = s;
    const wave = waves[this.nextWave];
    if (wave && t >= wave.time) {
      this.nextWave++;
      this.announce(s, wave.title);
      for (let i = 0; i < 12 && s.guests.length < 160; i++)
        s.add(wave.kind, (i * Math.PI) / 6);
      s.sound("bell");
    }
    if (t >= this.djReady && Math.hypot(p.x - booth.x, p.y - booth.y) <= 52) {
      this.djReady = t + (s.owned & 4 ? 30 : 45);
      this.beats = 8;
      this.nextBeat = Math.ceil(t * 2) / 2;
      this.announce(s, ["DJタイム", "DJ TIME"]);
    }
    if (this.beats && t >= this.nextBeat) {
      this.beats--;
      this.nextBeat += 0.5;
      s.fx(p, 370, this.beats % 2 ? "#36ffda" : "#ff48bb", "", 0.49);
      s.sound("bass");
      for (const g of s.guests) s.damage(g, s.power * 0.62);
    }
    if (t >= 300 && s.upgrades[18] >= 3 && t >= this.nextRush) {
      this.rushUntil = t + 6;
      this.nextRush = t + 36;
      s.sound("fever");
      this.announce(s, ["泥酔覚醒", "OVERDRIVE"]);
    }
  }
}
