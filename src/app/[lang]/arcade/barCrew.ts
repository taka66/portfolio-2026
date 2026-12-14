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

// A twelve-second duet between service trips, every second trip.
export function toastTime(time: number, reduce: boolean) {
  const t = (time - 30) % 96;
  return !reduce && t >= 0 && t < 12 ? t : null;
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
  en = false,
) {
  const step = reduce ? 0 : Math.floor(beats * 4);
  const bar = step % 16;
  const dip = [2, 1, 0, 1][step % 4];
  const toast = toastTime(time, reduce);
  const progress =
    toast === null ? 0 : Math.min(1, toast / 2.5, (12 - toast) / 2.5);
  const walk = progress * progress * (3 - 2 * progress);
  const staff =
    toast !== null
      ? {
          frame:
            progress < 1
              ? 28 + (Math.floor(walk * 14) % 4)
              : toast < 3.8
                ? 24
                : toast < 4.5
                  ? 19
                  : toast < 5
                    ? 25
                    : toast < 5.8
                      ? 26
                      : toast < 6.8
                        ? 27
                        : toast < 8.8
                          ? 35
                          : 24,
          x: Math.round(380 + walk * 140),
          bob: 0,
          flip: toast > 9.5,
        }
      : reduce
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
  if (toast !== null && !away) {
    const t = toast;
    const slump = Math.max(0, Math.min(1, (t - 5.7) / 0.65, (9.4 - t) / 0.75));
    c.save();
    c.beginPath();
    c.rect(480, -162, 320, 106);
    c.clip();
    c.translate(Math.round(760 - walk * 185), -54 + Math.round(17 * slump));
    if (t < 9.5) c.scale(-1, 1);
    c.rotate(0.36 * slump);
    if (progress < 1) pose(Math.floor(walk * 16) % 4, 0, 17, 76, 0);
    else pose(t < 4.5 ? 9 : t < 5.7 ? 11 : 10, 0, 0, 64, 0);
    if (t >= 3.5 && t < 5.7) {
      const lift = Math.min(1, Math.max(0, (t - 4.5) * 3));
      const x = 25 - 16 * lift,
        y = -27 - 13 * lift;
      c.translate(x, y);
      c.scale(0.68, 0.68);
      c.rotate(-lift * 1.1);
      c.fillStyle = "#25142a";
      c.fillRect(-5, -6, 10, 12);
      c.fillStyle = "#eefff6";
      c.fillRect(-4, -5, 8, 10);
      c.fillStyle = "#8e400e";
      c.fillRect(-3, -3, 6, 7);
      c.fillStyle = "#ffcb58";
      c.fillRect(-3, -3, 6, 2);
    }
    c.restore();
    if (t > 3.9 && t < 4.5) {
      c.fillStyle = "#fff398";
      c.fillRect(544, -92, 3, 12);
      c.fillRect(540, -88, 11, 3);
    }
    if (slump > 0.4) {
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + i * 2.094;
        c.fillStyle = "#ffcf42";
        const x = 580 + 16 * Math.cos(a),
          y = -104 + 4 * Math.sin(a);
        c.fillRect(x - 3, y, 7, 2);
        c.fillRect(x, y - 3, 2, 7);
      }
    }
    if (t > 6.7 && t < 8.95) {
      c.save();
      c.fillStyle = "#21132c";
      c.fillRect(432, -53, 174, 26);
      c.fillRect(510, -59, 10, 7);
      c.fillStyle = "#fff2c3";
      c.font = "bold 15px monospace";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(en ? "ONE MORE, DJ!" : "もっといけるだろ！", 519, -40);
      c.restore();
    }
  } else if (!away) pose(8 + dj, 760, -54, 64, dip);
  if (reduce) return;
  for (let column = 0; column < 4; column++) {
    const level = 1 + ((step + column * 3) % (party ? 5 : 3));
    for (let i = 0; i < level; i++) {
      c.fillStyle = i > 2 ? "#ff4c57" : "#54ffdc";
      c.fillRect(754 + column * 4, -43 - i * 2, 2, 1.5);
    }
  }
}
