// Compile the playable character at the owner's native 64px grid.
// Preserve the original art for wardrobe thumbnails and skill icons.
import sharp from "sharp";
const root = "public/arcade/";
const clamp = (v, max) => Math.max(0, Math.min(max, v));
const centers = [
  75, 75, 72, 69, 60, 62, 66, 54, 62, 60, 66, 56, 53, 62, 69, 52,
];

function project(frame, revive, x, y) {
  const pose = frame % 4;
  const ride = !revive && frame >= 12;
  const seated = revive && pose === 2;
  const headX = revive ? [61, 76, 65, 55][pose] : centers[frame];
  const headY = ride
    ? [29, 35, 44, 28][pose]
    : revive
      ? [28, 35, 70, 26][pose]
      : 27;
  // Warp around each collar, keeping shoes planted and wheels circular.
  const scale = ride ? 0.5 : 0.6;
  const pivot = 32 + (headX - 64) * scale;
  const centerY = ride ? headY / 2 : seated ? 35 : 11 + (headY - 27) * 0.55;
  const dy = y - centerY;
  const weight = clamp((22 - Math.abs(dy)) / 14, 1);
  const faceScale = ride ? 0.62 : frame < 4 && !revive ? 0.66 : 0.75;
  const sx = scale + (faceScale - scale) * weight;
  const dx = x - pivot;
  const reach = dx > 0 ? 128 - headX : headX;
  const outer = Math.min(ride ? 9 : 18, reach * sx * 0.74);
  const edge = dx > 0 ? 64 - pivot : pivot;
  const distance = Math.abs(dx);
  const offset =
    distance < outer
      ? distance / sx
      : outer / sx +
        ((distance - outer) * (reach - outer / sx)) / (edge - outer);
  const sy =
    dy < 0
      ? headY + dy / Math.min(faceScale, (centerY - 1) / (headY - 12))
      : dy < 8
        ? headY + dy / faceScale
        : headY +
          8 / faceScale +
          ((dy - 8) * (120 - headY - 8 / faceScale)) /
            ((ride ? 60 : 61) - centerY - 8);
  return [headX + Math.sign(dx) * offset, sy];
}
for (const look of ["floor", "cap", "denim", "revive"]) {
  const revive = look === "revive";
  const { data, info } = await sharp(root + "staff-" + look + ".webp")
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const width = 256,
    height = info.height / 2;
  const pixels = Buffer.alloc(width * height * 4);
  for (let frame = 0; frame < (height / 64) * 4; frame++) {
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        const [u, v] = project(frame, revive, x + 0.5, y + 0.5);
        if (u < 0 || u >= 128 || v < 0 || v >= 128) continue;
        const src =
          4 *
          ((Math.floor(frame / 4) * 128 + Math.floor(v)) * 512 +
            (frame % 4) * 128 +
            Math.floor(u));
        const dst =
          4 * ((Math.floor(frame / 4) * 64 + y) * width + (frame % 4) * 64 + x);
        if (data[src + 3] < 100) continue;
        for (let k = 0; k < 3; k++)
          pixels[dst + k] = clamp(
            Math.round((data[src + k] - 4) / 12) * 12,
            255,
          );
        pixels[dst + 3] = 255;
      }
  }
  // Ink exposed edges so the silhouette reads against the pale bar floor.
  const ink = Buffer.from(pixels);
  for (let y = 1; y < height - 1; y++)
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;
      if (
        pixels[i + 3] ||
        x % 64 === 0 ||
        x % 64 === 63 ||
        y % 64 === 0 ||
        y % 64 === 63
      )
        continue;
      if (
        pixels[i - 1] ||
        pixels[i - 4 * width + 3] ||
        pixels[i + 7] ||
        pixels[i + 4 * width + 3]
      ) {
        ink.set([36, 19, 40, 255], i);
      }
    }
  await sharp(ink, { raw: { width, height, channels: 4 } })
    .webp({ lossless: true })
    .toFile(root + "megu-" + look + ".webp");
}
