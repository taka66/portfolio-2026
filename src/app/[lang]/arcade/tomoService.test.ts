import sharp from "sharp";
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
it("serves five stools and keeps the mole on Tomo’s right cheek", async () => {
  const { s, c, draw } = setup();
  const {data, info} = await sharp("public/arcade/tomo-service.webp")
    .ensureAlpha().raw().toBuffer({resolveWithObject: true});
  const poses = new Set<number>(), served = new Set<number>();
  for (let i = 0; i < 84 * 60; i++) {
    s.time = i / 60;
    const { frame, counter, flip, served: placed } = servicePose(s.time, false);
    if (placed && counter !== null) served.add(counter);
    if (poses.has(frame)) continue;
    poses.add(frame);
    c.drawImage.mockClear();
    draw();
    const [, x, y, w, h, , , width, height] = c.drawImage.mock.calls[0];
    expect([w, h, width, height]).toEqual([74, 74, 74, 74]);
    let marks = 0;
    for (let v = y; v < y + 28; v++) {
      for (let u = x; u < x + w; u++) {
        if (data.readUInt32BE((v * info.width + u) * 4) === 0x351824ff) {
          marks++;
          if (frame < 16 || (frame >= 44 && frame < 48)) {
            expect([u - x, v - y]).toEqual([33, 14]);
          }
        }
      }
    }
    const back = frame < 16 && frame % 8 >= 4;
    expect(marks, "pose " + frame).toBe(back || flip ? 0 : 1);
  }
  expect(poses.size).toBe(57);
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
  expect(servicePose(19, true).frame).toBe(16);
});

it("cooks, skirts the bar, serves the low table and walks back", () => {
  const poses = Array.from({ length: 721 }, (_, i) => servicePose(12 + i / 30, false));
  expect(poses.some(p => p.x === -78 && p.flip && p.frame >= 24 && p.frame < 32)).toBe(true);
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
    const count = dx ? 8 : 4;
    const row = mid.frame - mid.frame % count;
    seen.add(row);
    if (dx) {
      expect(dy).toBe(0);
      expect(row).toBe(dx > 0 ? 32 : 48);
    } else {
      expect(dy > 0 ? [8, 44] : [4, 12]).toContain(row);
    }
    expect(mid.flip).toBe(dx < 0);
  }
  expect(seen.size).toBe(6);
});
