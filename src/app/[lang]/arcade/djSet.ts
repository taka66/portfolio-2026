export function danceFrame(beat: number, reduce: boolean) {
  return 16 + (reduce ? 0 : Math.round(Math.max(0, beat) * 2) % 8);
}
export function drawFloorDj(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  frame: number,
  x: number,
  y: number,
  size: number,
  facing = 1,
  flash = false,
  airborne = false,
) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  // Dance poses face the audience, independent of the player’s position.
  if (frame < 16) c.scale(facing, 1);
  if (!airborne) {
    c.fillStyle = "#10082488";
    c.beginPath();
    c.ellipse(0, size * 0.414, size * 0.29, size * 0.064, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (flash) c.filter = "brightness(1.8)";
  c.drawImage(
    sheet,
    (frame % 4) * 128,
    Math.floor(frame / 4) * 128,
    128,
    128,
    -size / 2,
    -size * 0.53,
    size,
    size,
  );
  c.restore();
}
