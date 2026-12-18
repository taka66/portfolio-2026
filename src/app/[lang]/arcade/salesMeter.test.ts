import { expect, it } from "vitest";
import { SalesMeter } from "./salesMeter";

it("counts up continuously through rapid gains and settles on actual sales", () => {
  const meter = new SalesMeter();
  expect(meter.sample(600, 1, false).value).toBe(0);
  const mid = meter.sample(600, 1.1, false).value;
  expect(mid).toBeGreaterThan(0);
  expect(mid).toBeLessThan(600);
  expect(meter.sample(1200, 1.1, false)).toMatchObject({ value: mid, gain: 1200 });
  expect(meter.sample(1200, 1.5, false).value).toBe(1200);
  expect(meter.sample(1700, 2, false).gain).toBe(500);
  expect(meter.sample(2200, 2.1, true)).toMatchObject({ value: 2200, gain: 0 });
});
