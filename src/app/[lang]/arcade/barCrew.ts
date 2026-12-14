// Atlas rows 3–8: shaker, glassware, beer, shot, walking, towel and greeting.
export function counterPose(
  time: number,
  step: number,
  party: boolean,
  preview: boolean,
) {
  const t = preview ? (time - 6 + 15) % 15 : time % 30;
  const pose = (frame: number, x = 380, bob = 0, flip = false) => ({
    frame,
    x: Math.round(x),
    bob,
    flip,
  });
  const beer = (s: number) =>
    pose(
      s < 0.55 ? 20 : s < 0.93 ? 21 : s < 1.95 ? 22 : 23,
      380,
      s > 1.95 ? 1 : 0,
    );
  const shot = (s: number) =>
    pose(
      s < 0.85 ? 24 : s < 1.3 ? 25 : s < 1.8 ? 26 : 27,
      380,
      s >= 1.8 && s < 2.25 ? Math.round(2 * Math.sin(s * 32)) : 0,
    );
  if (preview && t < 2.8) return beer(t);
  if (preview && t >= 12.2) return shot(t - 12.2);
  if (t < 1) return pose(35, 380 + Math.sin(t * 8) * 2);
  if (t < 3.9)
    return pose(
      t < 3 ? 16 : 17,
      380,
      t < 3 ? Math.round(Math.sin(t * 14) * 2) : 0,
    );
  if (t < 5.8 || (t >= 9.8 && t < 11.7)) {
    const flip = t >= 9.8;
    const k = (t - (flip ? 9.8 : 3.9)) / 1.9;
    const progress = k * k * (3 - 2 * k);
    const distance = Math.round(158 * (flip ? 1 - progress : progress));
    const phase = Math.floor(distance / 11) % 4;
    return pose(28 + phase, 380 + distance, (phase % 2) * 2, flip);
  }
  if (t < 8)
    return pose(t < 7.2 ? 12 + [0, 1, 2, 1][step % 4] : 15, 538, step % 2);
  if (t < 9.8) return pose(19, 538 + 5 * Math.sin(((t - 8) * Math.PI) / 1.8));
  if (t < 12.5) return pose(35);
  if (t >= 16 && t < 18.8)
    return Math.floor(time / 30) % 2 === 0 ? beer(t - 16) : shot(t - 16);
  if (t >= 20 && t < 24) {
    const wipe = Math.floor((t - 20) * 4) % 4;
    return pose(
      [32, 33, 32, 34][wipe],
      380 + 6 * Math.sin((t - 20) * Math.PI * 2),
      4,
    );
  }
  if (t >= 24 && t < 26) return pose(t < 25 ? 16 : 17);
  return pose(
    12 +
      (party ? [2, 1, 2, 1, 0, 1, 2, 3] : [0, 1, 0, 1, 3, 3, 1, 1])[
        Math.floor(step / 2) % 8
      ],
    380,
    step % 2,
  );
}

// Coordinates follow the back edge of the aluminium counter in room.webp.
export function drawBarCrew(
  c: CanvasRenderingContext2D,
  atlas: HTMLImageElement,
  beats: number,
  party: boolean,
  reduce: boolean,
  away: boolean,
  time: number,
  preview: boolean,
) {
  const step = reduce ? 0 : Math.floor(beats * 4);
  const bar = step % 16;
  const dip = [2, 1, 0, 1][step % 4];
  const staff = reduce
    ? { frame: 13, x: 380, bob: 0, flip: false }
    : counterPose(time, step, party, preview);
  const dj = reduce
    ? 0
    : party && bar < 6
      ? 3
      : bar % 4 < 2
        ? 1
        : bar >= 10
          ? 2
          : 0;
  const cell = atlas.width / 4;
  function pose(
    frame: number,
    x: number,
    base: number,
    size: number,
    bob: number,
  ) {
    c.drawImage(
      atlas,
      (frame % 4) * cell,
      Math.floor(frame / 4) * cell,
      cell,
      cell,
      x - size / 2,
      base - size + (reduce ? 0 : bob),
      size,
      size,
    );
  }
  // Clip the waists against the counter and keep the hands over the decks.
  c.save();
  c.beginPath();
  c.rect(325, -170, 270, staff.frame >= 32 && staff.frame <= 34 ? 121 : 115);
  c.clip();
  c.translate(staff.x, 0);
  if (staff.flip) c.scale(-1, 1);
  pose(staff.frame, 0, -46, 62, staff.bob);
  c.restore();
  if (!away) pose(8 + dj, 760, -54, 64, dip);
  if (reduce) return;
  for (let column = 0; column < 4; column++) {
    const level = 1 + ((step + column * 3) % (party ? 5 : 3));
    for (let i = 0; i < level; i++) {
      c.fillStyle = i > 2 ? "#ff4c57" : "#54ffdc";
      c.fillRect(754 + column * 4, -43 - i * 2, 2, 1.5);
    }
  }
}
