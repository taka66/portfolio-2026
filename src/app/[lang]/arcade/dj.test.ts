import { counterPose, toastTime } from "./barCrew";
import { it, expect } from "vitest";
import { djTrip, onDrum } from "./dj";
import { tables, radius } from "./tables";

it("moves a single bottle from the drum to the DJ to the bar", () => {
  for (const time of [0, 7, 11.59, 11.61, 14, 15.11, 19.5, 45, 61]) {
    const pose = djTrip(time, false);
    expect(
      +onDrum(time, false) + Number(!!pose?.carrying) + Number(!!pose?.served),
    ).toBe(1);
  }
  expect(djTrip(12, false)?.carrying).toBe(true);
  expect(djTrip(16, false)?.served).toBe(true);
  expect(djTrip(20, false)).toBeNull();
  expect(djTrip(55, false)?.x).toBe(760);
});
it("keeps the DJ clear of all drums and at the decks with reduced motion", () => {
  for (let i = 0; i < 768; i++) {
    const t = 7 + i / 60;
    const p = djTrip(t, false)!;
    for (const d of tables)
      expect(Math.hypot(p.x - d.x, p.y - d.y)).toBeGreaterThan(radius + 9);
    expect(djTrip(t, true)).toBeNull();
    expect(onDrum(t, true)).toBe(true);
  }
});
it("alternates drinks during the shift and shows both in the preview", () => {
  const frames = (start: number, seconds: number, preview: boolean) =>
    new Set(
      Array.from(
        { length: seconds * 30 },
        (_, i) => counterPose(start + i / 30, i, false, preview).frame,
      ),
    );
  const first = frames(0, 30, false),
    second = frames(30, 30, false),
    demo = frames(6, 15, true);
  for (let i = 20; i <= 27; i++) {
    expect(first.has(i)).toBe(i < 24);
    expect(second.has(i)).toBe(i >= 24);
    expect(demo.has(i)).toBe(true);
  }
  for (let i = 28; i < 36; i++) expect(first.has(i)).toBe(true);
});
it("keeps joint shots between DJ service trips", () => {
  expect(toastTime(30, false)).toBe(0);
  expect(toastTime(42, false)).toBeNull();
  for (let t = 0; t < 600; t += 0.25) {
    expect(toastTime(t, true)).toBeNull();
    if (toastTime(t, false) !== null) expect(djTrip(t, false)).toBeNull();
  }
});
