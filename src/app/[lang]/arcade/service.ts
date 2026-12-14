// Match Tai's 48-second service trip. Leave the decks before he returns.
export function servicePose(
  time: number,
  taiPlaying: boolean,
  reduce: boolean,
) {
  const t = reduce ? 0 : time % 48;
  const home = taiPlaying ? 628 : 442;
  const mix = {
    action: "mix",
    x: home,
    frame: Math.floor(t * 5) % 4,
    y: -33,
    flip: false,
  };
  if (t < 3 || t >= 37) return mix;
  if (t < 8.4 || t >= 30)
    return { ...mix, action: "bass", frame: Math.floor(t * 6) % 4 };
  if (t < 18.2) {
    const f = Math.min(1, (t - 8.4) / 2.5, (18.2 - t) / 2.5);
    const x = Math.round(home + (760 - home) * f);
    if (f < 1)
      return {
        ...mix,
        action: "walk",
        x,
        frame: 1 + (Math.floor((x - home) / 11) % 2),
        flip: t > 14,
      };
    return {
      ...mix,
      action: "decks",
      x,
      frame: 4 + [0, 1, 2, 1, 0, 2, 3, 3][Math.floor(t * 5) % 8],
    };
  }
  if (t < 21) return mix;
  if (t < 22 || t >= 29) {
    const f = Math.min(t - 21, 30 - t);
    return {
      ...mix,
      action: "jump",
      y: -33 - 20 * f - 18 * Math.sin(f * Math.PI),
      frame: 8,
    };
  }
  if (t < 25)
    return {
      ...mix,
      action: "shot",
      y: -53,
      frame: 8 + Math.min(3, Math.floor((t - 22) * 1.5)),
    };
  return {
    ...mix,
    action: "party",
    y: -53,
    frame: 12 + (Math.floor((t - 25) * 4) % 4),
  };
}
export function drawServiceMune(
  c: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  time: number,
  taiPlaying: boolean,
  reduce: boolean,
) {
  const { action, x, y, frame, flip } = servicePose(time, taiPlaying, reduce);
  const atlas = images[images.length - (taiPlaying ? 4 : 7)];
  const bass = action === "bass",
    walking = action === "walk",
    cell = walking ? 64 : 96;
  c.save();
  c.translate(x, Math.round(y));
  if (flip) c.scale(-1, 1);
  if (y > -53) {
    c.beginPath();
    c.rect(-50, -120, 100, 120 - 53 - y);
    c.clip();
  }
  c.drawImage(
    walking
      ? images[1]
      : bass
        ? images[images.length - (taiPlaying ? 2 : 5)]
        : atlas,
    (frame % 4) * cell,
    Math.floor(frame / 4) * cell,
    cell,
    cell,
    -36,
    -72,
    72,
    72,
  );
  if (action === "party") {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + time * 2;
      c.fillStyle = i % 2 ? "#ffcc50" : "#f8ffea";
      c.fillRect(
        Math.round(38 * Math.cos(a)),
        -41 + Math.round(32 * Math.sin(a)),
        3,
        3,
      );
    }
  }
  c.restore();
}
