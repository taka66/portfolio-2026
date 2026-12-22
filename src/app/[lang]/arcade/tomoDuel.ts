import type { Shift } from "./game";
import { Reels } from "./reels";
import { stumbler } from "./chi";

// Append to the roster without renumbering previously discovered skills.
export const last500 = stumbler + 1;
export const last500Card = [
  "ラスト500円",
  "Last ¥500",
  "Meguに負けたら最後の一回転で必ず777！ 周囲を攻撃し、10秒間攻撃力＋30%。強化で範囲と威力アップ",
  "Lose to Megu and spin once more for a guaranteed 777! Hit nearby guests and gain +30% power for 10s. Upgrades widen and strengthen the blast.",
] as const;
export const jackpotRadius = (level: number) => 145 + 20 * level;

// Only the playable hero can challenge Megu. A stage-three boss never rolls.
export class TomoDuel {
  static forHero(id: string) {
    return id === "tomo" ? new TomoDuel() : undefined;
  }

  readonly tomo = new Reels();
  readonly megu = new Reels();
  private next = 12;
  private boostedUntil = 0;
  private phase: "idle" | "duel" | "miss" | "retry" = "idle";
  private retryAt = -Infinity;

  lastSpin(t: number) {
    return this.tomo.start === this.retryAt && Number.isFinite(this.retryAt)
      ? this.tomo.view(t)
      : undefined;
  }

  tick(s: Shift) {
    const t = s.time;
    if (t >= this.next && this.phase === "idle") {
      this.next = t + 24;
      this.phase = "duel";
      const winner = s.random() < 0.5 ? this.tomo : this.megu;
      for (const reels of [this.tomo, this.megu]) {
        reels.spin(t, true);
        if (reels === winner) reels.hit(t, 0);
        else reels.finish(t);
      }
      // Reveal both middle reels on the same beat.
      this.tomo.stop = this.megu.stop = t + 1.2;
      s.sound("bell");
    }
    if (this.phase === "idle" || t < this.tomo.stop) return;
    const level = s.upgrades[last500];
    if (this.phase === "duel" && !this.tomo.wins) {
      this.phase = level ? "miss" : "idle";
      return;
    }
    if (this.phase === "miss") {
      // Hold 787 briefly so the second spin reads as a comeback.
      if (t < this.tomo.stop + 0.6) return;
      this.phase = "retry";
      this.retryAt = t;
      this.tomo.spin(t, true);
      this.tomo.hit(t, 0);
      this.tomo.stop = t + 1.55;
      s.cast(s.last500Source);
      s.sound("bell");
      return;
    }
    const comeback = this.phase === "retry";
    this.phase = "idle";
    if (this.tomo.wins) {
      if (comeback)
        s.floor.burst(s, s.p, jackpotRadius(level), 3 + level, "777", "#ffce43", s.last500Source);
      this.boostedUntil = t + 10;
      s.sound("cheers");
      s.fx(s.p, 64, "#ffdb57", "ATK +30%", 1);
    }
  }

  power(t: number) {
    return t < this.boostedUntil ? 1.3 : 1;
  }
}
