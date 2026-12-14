// Coordinates follow the back edge of the aluminium counter in room.webp.
export function drawBarCrew(
  c: CanvasRenderingContext2D,
  atlas: HTMLImageElement,
  beats: number,
  party: boolean,
  reduce: boolean,
  away: boolean,
) {
  const step = reduce ? 0 : Math.floor(beats * 4);
  const bar = step % 16;
  const dip = [2, 1, 0, 1][step % 4];
  const bartender = reduce
    ? 1
    : (party ? [2, 1, 2, 1, 0, 1, 2, 3] : [0, 1, 0, 1, 3, 3, 1, 1])[
        Math.floor(bar / 2)
      ];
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
  c.rect(340, -170, 80, 115);
  c.clip();
  pose(12 + bartender, 380, -46, 62, dip);
  c.restore();
  if (!away) pose(8 + dj, 760, -54, 61, dip);
  if (reduce) return;
  for (let column = 0; column < 4; column++) {
    const level = 1 + ((step + column * 3) % (party ? 5 : 3));
    for (let i = 0; i < level; i++) {
      c.fillStyle = i > 2 ? "#ff4c57" : "#54ffdc";
      c.fillRect(754 + column * 4, -43 - i * 2, 2, 1.5);
    }
  }
}
