import { expect, it, vi } from "vitest";
import { Shift } from "./game";
import { drawTomoService, servicePose } from "./tomoService";
import { Tomo } from "./tomo";

function setup() {
  const s = new Shift();
  s.floor.club = true;
  const c = {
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
it("serves the three stools and draws a single mole whenever Tomo faces the room", () => {
  const { s, c, draw } = setup();
  const poses = new Set(),
    served = new Set();
  for (let i = 0; i < 36 * 30; i++) {
    s.time = i / 30;
    const { frame, counter, served: placed } = servicePose(s.time, false);
    if (placed) served.add(counter);
    if (poses.has(frame)) continue;
    poses.add(frame);
    c.fillRect.mockClear();
    c.drawImage.mockClear();
    draw();
    const marks = c.fillRect.mock.calls.filter(
      ([, , w, h]) => w === 2 && h === 2,
    );
    expect(marks, "pose " + frame).toHaveLength(
      frame >= 4 && frame <= 7 ? 0 : 1,
    );
    if (marks.length) {
      const [, , , , , left, top, width, height] = c.drawImage.mock.calls[0];
      expect([width, height]).toEqual([96, 62]);
      const cheek = [
        [50, 17], [50, 17], [49, 17], [49, 17],
        null, null, null, null,
        [50, 17], [50, 17], [50, 17], [50, 17],
        [49, 17], [52, 19], [55, 21], [58, 24],
      ][frame];
      expect([marks[0][0] - left, marks[0][1] - top]).toEqual(cheek);
    }
  }
  expect(poses.size).toBe(16);
  expect(served.size).toBe(3);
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
