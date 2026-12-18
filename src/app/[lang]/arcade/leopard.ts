import { bartender } from "./counter";
import { servicePose } from "./service";
import type { Guest, Shift } from "./game";

const greeting = 1.45;
const round = 1.05;

// Stay outside Shift.guests until the final toast so auto-aim and area attacks
// cannot interrupt the visit or award an early knockout.
export class BarVisit {
  x = 160;
  readonly y = 46;
  host?: string;
  private elapsed = 0;
  private distance = 0;
  private drinks = 0;
  constructor(readonly guest: Guest) {}

  tick(s: Shift, dt: number, reduce: boolean) {
    if (s.encore.cut) return false;
    if (!this.host) {
      const atBar = bartender(s, reduce);
      const mune = s.isStaff ? servicePose(s.time, false, reduce) : undefined;
      const host =
        atBar ??
        (mune && mune.action !== "walk" && mune.x < 700
          ? { name: "Mune", x: mune.x }
          : undefined);
      // Walk down the open aisle and wait for a bartender to return.
      const dx = (host?.x ?? 380) - 48 - this.x;
      const step = Math.min(Math.abs(dx), dt * 126);
      this.x += Math.sign(dx) * step;
      this.distance += step;
      if (host && Math.abs(dx) < 3) this.host = host.name;
      return false;
    }
    this.elapsed += dt;
    const t = this.elapsed - greeting;
    if (t >= 3 * round) return true;
    if (t >= this.drinks * round) {
      this.drinks++;
      s.sound("glass");
    }
    return false;
  }

  frame(reduce: boolean) {
    if (!this.host) return reduce ? 0 : Math.floor(this.distance / 16) % 4;
    if (!this.drinks) return 4;
    const phase = (this.elapsed - greeting) % round;
    return phase < 0.26 ? 5 : phase < 0.76 ? 6 : 7;
  }

  line(en: boolean) {
    if (!this.host) return "";
    if (this.drinks) return en ? "BEER " + this.drinks : this.drinks + "杯目";
    if (this.elapsed < 0.78)
      return this.host + (en ? "! Hey!" : "、おつかれ！");
    return this.host + (en ? ": Welcome!" : "「いらっしゃい！」");
  }
}
