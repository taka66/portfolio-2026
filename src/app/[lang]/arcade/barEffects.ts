type Pen = CanvasRenderingContext2D;

export function beerWave(c: Pen, x: number, y: number, dir: number, t: number) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(dir, 1);
  const frame = Math.floor(t * 14);
  // Long amber wake, short opaque crest at the collision front.
  for (let j = 0; j < 10; j++) {
    const yy = j * 8 - 40,
      nose = 32 + Math.round(5 * Math.sin(j * 3 + frame)),
      trail = 54 + ((j * 37 + frame * 7) % 88);
    c.fillStyle = "#ffaf1c55";
    c.fillRect(-trail, yy, trail, 8);
    c.fillStyle = j % 2 ? "#e78009" : "#ffad12";
    c.fillRect(-40, yy, nose + 40, 8);
    c.fillStyle = "#ffe46a";
    c.fillRect(-trail + 24, yy + 2, trail + nose - 27, 3);
    c.fillStyle = "#ffdb98";
    c.fillRect(nose - 10, yy, 15, 9);
    c.fillStyle = "#fffbea";
    c.fillRect(nose - 6, yy - 2, 12, 10);
    c.fillRect(nose + 10 + ((frame * 5 + j * 7) % 18), yy, 4, 4);
    c.fillRect(-trail + 10, yy, 5, 4);
  }
  // Foaming pint with handle and glass highlights.
  c.rotate(0.25);
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const ink = "#552439";
  box(-30, -12, 18, 26, ink);
  box(-26, -8, 10, 18, "#fff1bd");
  box(-23, -5, 6, 12, "#ae581b");
  box(-18, -20, 36, 44, ink);
  box(-15, -17, 30, 38, "#fff7ce");
  box(-12, -13, 24, 30, "#f68706");
  box(-9, -10, 17, 24, "#ffc919");
  box(-8, -7, 4, 17, "#fff3a4");
  box(3, 2, 3, 5, "#fffbc1");
  for (let i = 0; i < 4; i++) {
    const h = i === 1 ? 8 : i === 3 ? 4 : 0;
    box(-20 + i * 9, -22 - h, 13, 16 + h, ink);
    box(-18 + i * 9, -20 - h, 10, 13 + h, "#fffdef");
  }
  box(6, -9, 5, 9, "#fffdef");
  c.restore();
}

export function aroma(c: Pen, x: number, y: number, r: number, t: number) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fillStyle = "#65cf511c";
  c.fill();
  c.strokeStyle = "#24472da6";
  c.lineWidth = 3;
  c.stroke();
  c.setLineDash([9, 6]);
  c.strokeStyle = "#cdff87";
  c.lineWidth = 2;
  c.stroke();
  c.setLineDash([]);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + t * 0.14,
      phase = (t * 0.65 + i * 0.37) % 1;
    c.save();
    c.translate(
      Math.round(Math.cos(a) * (r - 6)),
      Math.round(Math.sin(a) * (r - 6)),
    );
    c.globalAlpha = 0.85 * Math.sin(phase * Math.PI);
    for (let k = 0; k < 7; k++) {
      c.fillStyle = k % 2 ? "#aeeb65" : "#f0ffb1";
      c.fillRect(
        Math.round(4 * Math.sin(k + phase * 5)),
        -9 - k * 3 - Math.round(phase * 14),
        4,
        4,
      );
    }
    c.globalAlpha = 1;
    c.rotate(a + 1);
    // Ridged cardamom pod with tapered ends.
    for (let k = -3; k <= 3; k++) {
      const h = [2, 4, 6, 7][3 - Math.abs(k)];
      c.fillStyle = "#244831";
      c.fillRect(k * 3, -h, 3, h * 2);
      c.fillStyle = "#85bd37";
      c.fillRect(k * 3, 1 - h, 3, h * 2 - 2);
      c.fillStyle = "#e0ff86";
      c.fillRect(k * 3, 1 - h, 3, 2);
      c.fillStyle = "#427322";
      c.fillRect(k * 3, 0, 3, 1);
    }
    c.restore();
  }
  c.restore();
}

export function slowMark(c: Pen, x: number, y: number) {
  for (const offset of [0, 6]) {
    c.fillStyle = "#123727";
    c.fillRect(x - 7, y + offset, 14, 4);
    c.fillRect(x - 4, y + offset + 3, 8, 3);
    c.fillStyle = "#cbff70";
    c.fillRect(x - 6, y + offset + 1, 12, 2);
    c.fillRect(x - 3, y + offset + 3, 6, 2);
  }
}
