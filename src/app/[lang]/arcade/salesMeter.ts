import type { Shift } from "./game";

// Keep presentation state out of the shift and its saved/ranked score.
export class SalesMeter {
  private from = 0;
  private target = 0;
  private changed = -Infinity;
  private burst = -Infinity;
  private gain = 0;

  sample(total: number, now: number, reduce: boolean) {
    const elapsed = now - this.changed;
    const remaining = Math.max(0, 1 - elapsed / 0.32);
    const value = this.target - (this.target - this.from) * remaining ** 3;
    if (reduce || total < this.target) {
      this.from = this.target = total;
      this.changed = this.burst = -Infinity;
      this.gain = 0;
      return { value: total, gain: 0, age: Infinity };
    }
    if (total > this.target) {
      // Batch rapid KOs, but start a fresh subtotal during a long streak.
      if (now - this.burst > 0.6 || elapsed > 0.4) {
        this.gain = 0;
        this.burst = now;
      }
      this.gain += total - this.target;
      this.from = value;
      this.target = total;
      this.changed = now;
    }
    return { value: Math.round(value), gain: this.gain, age: now - this.changed };
  }
}

const meters = new WeakMap<Shift, SalesMeter>();
const yen = new Intl.NumberFormat("ja-JP");

export function drawSales(
  c: CanvasRenderingContext2D,
  s: Shift,
  y: number,
  reduce: boolean,
  font: string,
) {
  let meter = meters.get(s);
  if (!meter) {
    meter = new SalesMeter();
    meters.set(s, meter);
  }
  const { value, gain, age } = meter.sample(s.revenue, s.time, reduce);
  const pulse = Math.max(0, 1 - age / 0.24);
  c.save();
  c.translate(9, y);
  c.fillStyle = "#100d23ed";
  c.fillRect(0, 0, 119, 41);
  c.fillStyle = "#ffcf56";
  c.fillRect(0, 0, 3, 41);
  c.font = "14px " + font;
  c.textAlign = "left";
  c.fillText("SALES", 9, 13, 42);
  if (age < 0.75) {
    c.globalAlpha = Math.min(1, (0.75 - age) * 5);
    c.fillStyle = "#65ffcf";
    c.textAlign = "right";
    c.fillText("+" + yen.format(gain), 112, 13 + pulse, 59);
    c.globalAlpha = 1;
  }
  c.fillStyle = pulse ? "#ffdf76" : "#ffffff";
  c.font = (22 + 2 * pulse) + "px " + font;
  c.textAlign = "right";
  c.fillText("¥" + yen.format(value), 112, 37, 103);
  c.restore();
}
