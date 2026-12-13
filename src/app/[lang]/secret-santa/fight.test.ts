import { it, expect } from "vitest";
import { avatars } from "@/lib/santa/avatars";
import { initial, step, over, cpu, snapshot } from "./fight";
it("all 16 fighters can play to a score or timeout within their half", () => {
  for (const [i, id] of avatars.entries()) {
    const s = initial();
    for (let n = 0; n < 2900 && !over(s); n++) {
      step(s, [16 | 2 | (n % 100 < 50 ? 4 : 8), cpu(s)], 1 / 60, [
        id,
        avatars[15 - i],
      ]);
      if (n % 60 === 0) expect(snapshot(s)).toBe(true);
    }
    expect(over(s)).toBe(true);
    expect(s.players[0].x).toBeLessThanOrEqual(144);
    expect(s.players[1].x).toBeGreaterThanOrEqual(176);
    expect(snapshot(s)).toBe(true);
  }
});
it("handles spread, single hits, protection and invalid snapshots", () => {
  const s = initial();
  s.time = 0;
  s.players[0].x = 144;
  s.players[1].x = 176;
  step(s, [16, 0], 1 / 60, ["shrimp", "snow"]);
  expect(s.balls).toHaveLength(3);
  for (let n = 0; n < 17; n++) step(s, [0, 0], 1 / 60, ["shrimp", "snow"]);
  expect(s.players[0].score).toBe(1);
  expect(s.players[1].hit).toBeGreaterThan(1);
  expect(snapshot({ ...s, time: Infinity })).toBe(false);
});
