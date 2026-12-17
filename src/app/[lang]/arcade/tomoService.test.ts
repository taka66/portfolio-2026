import { expect, it, vi } from "vitest";
import { Shift } from "./game";
import { drawTomoService, servicePose } from "./tomoService";
import { Tomo } from "./tomo";

function setup() {
  const s = new Shift();
  s.floor.club = true;
  const c = {
    scale() {},
    save() {},
    restore() {},
    fillStyle: "",
    drawImage: vi.fn(),
    fillRect: vi.fn(),
  };
  const draw = () =>
    drawTomoService(
      c as unknown as CanvasRenderingContext2D,
      s,
      {} as HTMLImageElement,
      false,
    );
  return { s, c, draw };
}
it("serves the five stools and draws a single mole whenever Tomo faces the room", () => {
  const { s, c, draw } = setup();
  const poses = new Set(),
    served = new Set();
  for (let i = 0; i < 84 * 30; i++) {
    s.time = i / 30;
    const { frame, counter, served: placed } = servicePose(s.time, false);
    if (placed && counter !== null) served.add(counter);
    if (poses.has(frame)) continue;
    poses.add(frame);
    c.fillRect.mockClear();
    c.drawImage.mockClear();
    draw();
    const marks = c.fillRect.mock.calls.filter(
      ([, , w, h]) => w === 1 && h === 1,
    );
    expect(marks, "pose " + frame).toHaveLength(
      (frame >= 4 && frame <= 7) || frame >= 44 ? 0 : 1,
    );
    if (marks.length) {
      const [, , , , , left, top, width, height] = c.drawImage.mock.calls[0];
      expect([width, height]).toEqual([74, 74]);
      const cheek = frame < 4 || (frame >= 32 && frame < 40) ? [45, 18]
        : frame >= 40 ? [43, 17] : [
        [50, 17], [50, 17], [49, 17], [49, 17],
        null, null, null, null,
        [50, 17], [50, 17], [50, 17], [50, 17],
        [49, 17], [52, 19], [55, 21], [58, 24],
      ][frame < 16 ? frame : frame < 24 ? 8 : frame < 28 ? frame - 24 : frame - 16];
      expect([marks[0][0] - left, marks[0][1] - top]).toEqual(cheek!.map(v => Math.round(v * 74 / 96)));
    }
  }
  expect(poses.size).toBe(46);
  expect(served.size).toBe(5);
});
it("keeps one Tomo and stops service before the boss intro", () => {
  const { s, c, draw } = setup();
  s.floor.club = false;
  draw();
  s.floor.club = true;
  s.tomo = new Tomo();
  draw();
  s.tomo = undefined;
  s.add(4);
  s.finale = s.guests[0];
  draw();
  expect(c.drawImage).not.toHaveBeenCalled();
  expect(servicePose(19, true).frame).toBe(8);
});

it("cooks, skirts the bar, serves the low table and walks back", () => {
  const poses = Array.from({ length: 721 }, (_, i) => servicePose(12 + i / 30, false));
  expect(poses.some(p => p.x === -78 && p.flip && p.frame >= 16)).toBe(true);
  expect(poses.some(p => p.x === 353 && p.y === 318 && p.served)).toBe(true);
  for (const [i, p] of poses.entries()) {
    expect(p.x < 2 || p.x > 76 || p.y >= 437).toBe(true);
    if (i) expect(Math.hypot(p.x - poses[i-1].x, p.y - poses[i-1].y)).toBeLessThan(6);
  }
});

it("faces the direction of travel with and without the plate", () => {
  const seen = new Set<number>();
  for (let i = 1; i < 24 * 60; i++) {
    const time = 12 + i / 60;
    const prev = servicePose(time - 1 / 60, false);
    const p = servicePose(time, false);
    const dx = p.x - prev.x, dy = p.y - prev.y;
    if (!dx && !dy) continue;
    const mid = servicePose(time - 1 / 120, false);
    const row = mid.frame - mid.frame % 4;
    seen.add(row);
    if (dx) {
      expect(dy).toBe(0);
      expect(row).toBe(dx > 0 ? 24 : 40);
    } else {
      expect(dy > 0 ? [32, 36] : [4, 44]).toContain(row);
    }
    expect(mid.flip).toBe(false);
  }
  expect(seen.size).toBe(6);
});
