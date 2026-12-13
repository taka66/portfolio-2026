import { it, expect } from "vitest";
import { cast, moves, frames, paint } from "./pixelCast";
import { moves as skills } from "./skills";

it("covers every playable character exactly once", () => {
  expect([...cast].sort()).toEqual(Object.keys(skills).sort());
});
it.each(cast)(
  "keeps %s frames within the padded sprite and balances transforms",
  (id) => {
    let x = 4,
      y = 6,
      count = 0;
    const stack: number[][] = [];
    const ctx = {
      fillStyle: "",
      save() {
        stack.push([x, y]);
      },
      restore() {
        [x, y] = stack.pop()!;
      },
      translate(dx: number, dy: number) {
        x += dx;
        y += dy;
      },
      rotate(angle: number) {
        if (!Number.isFinite(angle)) throw Error("Invalid angle");
      },
      fillRect(a: number, b: number, w: number, h: number) {
        if (
          !ctx.fillStyle ||
          ![a, b, w, h].every(Number.isInteger) ||
          a + x < 0 ||
          b + y < 0 ||
          a + x + w > 56 ||
          b + y + h > 56
        )
          throw Error(JSON.stringify({ x, y, a, b, w, h }));
        count++;
      },
    } as unknown as CanvasRenderingContext2D;
    moves.forEach((move, i) => {
      for (let f = 0; f < frames[i]; f++) {
        count = 0;
        paint(ctx, id, move, f);
        expect(count).toBeGreaterThan(50);
        expect([x, y, stack.length]).toEqual([4, 6, 0]);
      }
    });
  },
);
