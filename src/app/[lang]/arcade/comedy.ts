import { W } from "./field";
import type { Shift } from "./game";
import { toastMura } from "./kaiPlays";

export const bandComedy = toastMura + 1, coupleComedy = bandComedy + 1, soloComedy = coupleComedy + 1;
const effect = "大ウケで広範囲攻撃＋回復、ウケで周囲を攻撃、スベリでボス以外を足止め";
const english = "Big laughs hit wide and heal, laughs hit nearby, and awkward silence stalls non-bosses.";
export const comedyMenu = [
  ["AsaとKawaの音楽漫才", "Asa & Kawa on the mic", effect, english],
  ["AsaとPingの夫婦漫才", "Asa & Ping's double act",
    "大ウケで通常攻撃が6秒間2倍速＋2秒無敵。ウケで5秒間1.5倍速、スベリで1秒無敵",
    "Big laughs double basic fire rate for 6s and grant 2s of invincibility. Laughs give 1.5× fire rate for 5s. A flop grants 1s of invincibility."],
  ["Muneのひとり漫談", "Mune's stand-up", effect, english],
] as const;
export const comedyDelay = (level: number) => 14 - (level - 1) * 1.5;
const jokes = [
  ["新曲、４分間ずっと休符", "全部休みやん！", "Four minutes of rests.", "That's a break!"],
  ["嫁のハートを射抜いたで", "撃ったの私やで！", "I took my shot!", "I'm the hunter!"],
  ["うちの店、年中無休です", "休めないのは僕だけ。", "We're open every day.", "Only I work every day."],
];
const reactions = [
  ["大ウケ！", "ROARING!", "#ffdc66"],
  ["ウケ！", "LAUGHS!", "#60ffde"],
  ["スベリ…", "CRICKETS...", "#ace0ff"],
] as const;
const punchline = 1.1, verdict = 2.1;
type Act = { index: number; start: number; result?: number };

export class Comedy {
  act?: Act;
  private ready = comedyMenu.map(() => 0);
  private rapidUntil = 0;
  private rapidRate = 1;

  fireRate(time: number) {
    return time < this.rapidUntil ? this.rapidRate : 1;
  }

  tick(s: Shift, base: number) {
    const t = s.time;
    if (!this.act) {
      const index = this.ready.findIndex((at, i) => t >= at && s.upgrades[bandComedy + i]);
      if (index < 0 || s.encore.cut || s.spotlight.active || t < s.spotlight.cutUntil ||
          s.mune.stage || s.mune.car.riding || s.drinks.show || s.spotlight.superMove.live(t) ||
          s.kawa.remaining || t < s.asa.duetEnd || s.kawa.sleepyDuet.live(t) ||
          t - s.kawa.reconciliation.started < 6.8 ||
          s.mune.levitation.active(t) || s.mune.transformFrame(t, false) !== undefined ||
          !s.guests.some(g => g.hp > 0 && Math.hypot(g.x - s.p.x, g.y - s.p.y) <= 150 + g.r)) return;
      this.act = { index, start: t };
      this.ready[index] = t + comedyDelay(s.upgrades[bandComedy + index]);
      if (index !== 2) s.report.teams++;
      s.cast(base + index);
      return;
    }
    const a = this.act, age = t - a.start;
    if (age >= verdict && a.result === undefined) {
      const roll = s.random();
      const result = roll < 0.3 ? 0 : roll < 0.85 ? 1 : 2;
      a.result = result;
      const level = s.upgrades[bandComedy + a.index];
      s.sound(result === 0 ? "cheers" : result === 1 ? "pop" : "glass");
      if (bandComedy + a.index === coupleComedy) {
        if (result !== 2) {
          this.rapidRate = result === 0 ? 2 : 1.5;
          this.rapidUntil = t + (result === 0 ? 6 : 5);
        }
        if (result !== 1) s.hurt = Math.max(s.hurt, result === 0 ? 2 : 1);
        s.fx(s.p, 58, reactions[result][2], ["RAPID x2 + GUARD", "RAPID x1.5", "GUARD"][result], 0.7);
      } else {
        this.hitAudience(s, base + a.index, level, result);
      }
    }
    if (age >= verdict + 1) this.act = undefined;
  }

  private hitAudience(s: Shift, source: number, level: number, result: number) {
    const radius = [230, 150, 190][result];
    const power = s.power * (2.5 + level * 0.9) * [1.8, 1, 0][result];
    if (result === 0) s.hp = Math.min(s.maxHp, s.hp + 5 + level);
    s.fx(s.p, radius, reactions[result][2], "", 0.5);
    for (const g of s.guests) {
      if (g.hp <= 0 || Math.hypot(g.x - s.p.x, g.y - s.p.y) > radius + g.r) continue;
      if (g.kind !== 4) g.dazed = Math.max(g.dazed, [1, 0.45, 2.6][result]);
      if (power) s.damage(g, power, source);
    }
  }

  // Keep the player over their hitbox and turn the pair inward by the wall.
  private mirrored(s: Shift) {
    return s.isKawa ? s.p.x < 65 : s.p.x > W - 65;
  }

  private offset(s: Shift) {
    if (this.act?.index === 2) return 0;
    return s.isKawa !== this.mirrored(s) ? -18 : 18;
  }

  draw(c: CanvasRenderingContext2D, s: Shift, sheet: HTMLImageElement, reduce: boolean, plum: boolean) {
    const a = this.act!;
    const age = s.time - a.start;
    // Six cells per pair, then four per solo outfit. The stand stays planted.
    let cell: number;
    if (a.index === 2) {
      const pose = a.result === undefined ? Number(age >= punchline) : a.result === 2 ? 3 : 2;
      cell = (plum ? 16 : 12) + pose;
    } else {
      const pose = a.result !== undefined ? 3 + a.result :
        age >= punchline ? 2 : age >= 0.45 && !reduce ? 1 : 0;
      cell = a.index * 6 + pose;
    }
    c.save();
    c.translate(Math.round(s.p.x + this.offset(s)), Math.round(s.p.y));
    if (this.mirrored(s)) c.scale(-1, 1);
    c.drawImage(sheet, cell % 4 * 224, Math.floor(cell / 4) * 224, 224, 224, -45, -53, 90, 90);
    c.restore();
  }

  caption(s: Shift, x: number, y: number, width: number, en: boolean,
    text: (line: string, x: number, y: number, color: string, size: number, maxWidth: number) => void) {
    const a = this.act!;
    const response = s.time - a.start >= punchline;
    const outcome = a.result === undefined ? undefined : reactions[a.result];
    const line = outcome ? outcome[Number(en)] : jokes[a.index][Number(response) + (en ? 2 : 0)];
    const center = x + this.offset(s);
    const margin = Math.min(width / 2, 88);
    text(line, Math.max(margin, Math.min(width - margin, center)), y < 80 ? y + 49 : y - 55,
      outcome?.[2] ?? (response ? "#ffe497" : "#fff8ee"), outcome ? 18 : 13, margin * 2 - 6);
  }
}
