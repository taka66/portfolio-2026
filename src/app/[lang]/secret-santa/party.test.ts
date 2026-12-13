import { it, expect, vi } from "vitest";
import { partyScene } from "./party";
import { avatars, type AvatarId } from "@/lib/santa/avatars";

it("places each guest once, including repeated and real avatars, on each take", () => {
  const sheet = { width: 1254, height: 1254 } as HTMLImageElement;
  const room = {} as HTMLImageElement;
  const drawImage = vi.fn();
  const gradient = { addColorStop() {} };
  const context = new Proxy(
    {
      drawImage,
      createRadialGradient: () => gradient,
      createLinearGradient: () => gradient,
    },
    { get: (obj, k) => Reflect.get(obj, k) ?? (() => {}) },
  );
  const canvas = {
    width: 1500,
    getContext: () => context,
  } as unknown as HTMLCanvasElement;
  for (let n = 3; n <= 30; n++) {
    const cast = Array.from({ length: n }, (_, i): AvatarId =>
      i % 2 ? `real-${avatars[i % 16]}` : avatars[i % 16],
    );
    for (const take of [0, 1, 2]) {
      drawImage.mockClear();
      partyScene(canvas, [room, sheet], cast, take, "");
      const sprites = drawImage.mock.calls.filter((args) => args[0] === sheet);
      const front = Math.floor(n / (n <= 3 ? 1 : n <= 8 ? 2 : n <= 16 ? 3 : 4));
      // Foreground figures have a second, faint mirrored image under their feet.
      expect(sprites).toHaveLength(n + front);
      const indices = sprites
        .filter((_, i) => i < n - front || (i - (n - front)) % 2 === 1)
        .map((a) => Math.floor(a[1] / 314) + 4 * Math.floor(a[2] / 314));
      expect(indices.sort()).toEqual(cast.map((_, i) => i % 16).sort());
    }
  }
});
