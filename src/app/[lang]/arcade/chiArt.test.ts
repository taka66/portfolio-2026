import { expect, it } from "vitest";
import { Shift } from "./game";
import { drawChi } from "./chiArt";
import { ChiBoxer } from "./chiBoxer";
import { ChiStumbler } from "./chiStumbler";

it("draws both summons at Chi's normal size and foot height", () => {
  const s = new Shift(0, "chi");
  s.chi.ally = new ChiBoxer(s);
  s.chi.tallFriend = new ChiStumbler(s);
  const draws: number[][] = [];
  const stack: number[] = [];
  let y = 0;
  const context = {
    save() { stack.push(y); },
    restore() { y = stack.pop()!; },
    translate(_: number, dy: number) { y += dy; },
    scale() {},
    drawImage(_: unknown, ...args: number[]) {
      const [top, w, h] = args.slice(-3);
      draws.push([w, h, y + top + h]);
    },
  } as unknown as CanvasRenderingContext2D;
  const img = {} as HTMLImageElement;
  drawChi(context, s, img, Array(6).fill(img), img, false);
  expect(draws).toEqual([s.chi.ally, s.chi.tallFriend, s.p].map(
    (p) => [68, 68, Math.round(p.y) + 24],
  ));
});
