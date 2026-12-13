import { expect, it } from "vitest";
import { placement } from "./placement";

it("fits every ornament in the tree without overlapping neighbors or the star", () => {
  for (let count = 1; count <= 30; count++) {
    const positions = Array.from({ length: count }, (_, i) =>
      placement(i, count),
    );
    for (const [i, p] of positions.entries()) {
      expect(Math.abs(p.x - 50) + p.size / 2).toBeLessThan(48);
      expect(p.y - p.size / 2).toBeGreaterThan(19);
      expect(p.y + p.size / 2).toBeLessThan(86);
      for (const other of positions.slice(0, i)) {
        expect(
          Math.hypot(p.x - other.x, ((p.y - other.y) * 602) / 610),
        ).toBeGreaterThan((p.size + other.size) / 2);
      }
    }
  }
});
