import type { Shift } from "./game";
import { Reels } from "./reels";

// Only the playable hero can challenge Megu. A stage-three boss never rolls.
export class TomoDuel {
  static forHero(id: string) {
    return id === "tomo" ? new TomoDuel() : undefined;
  }

  readonly tomo = new Reels();
  readonly megu = new Reels();
  private next = 12;
  private boostedUntil = 0;
  private pending = false;

  tick(s: Shift) {
    const t = s.time;
    if (t >= this.next && !this.pending) {
      this.next = t + 24;
      this.pending = true;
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
    if (!this.pending || t < this.tomo.stop) return;
    this.pending = false;
    if (this.tomo.wins) {
      this.boostedUntil = t + 10;
      s.sound("cheers");
      s.fx(s.p, 64, "#ffdb57", "ATK +30%", 1);
    }
  }

  power(t: number) {
    return t < this.boostedUntil ? 1.3 : 1;
  }
}
