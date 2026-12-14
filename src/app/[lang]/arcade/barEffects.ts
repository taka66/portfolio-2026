type Pen = CanvasRenderingContext2D;

// Stepped circles keep the foam on the same pixel grid as the liquid.
function bead(c: Pen, x: number, y: number, r: number, color: string) {
  x = Math.round(x);
  y = Math.round(y);
  c.fillStyle = color;
  c.fillRect(x - r, y - Math.ceil(r * 0.55), r * 2, Math.ceil(r * 0.55) * 2);
  c.fillRect(x - Math.ceil(r * 0.55), y - r, Math.ceil(r * 0.55) * 2, r * 2);
}

export function beerWave(c: Pen, x: number, y: number, dir: number, t: number) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(dir, 1);
  // Keep the bright head inside the 88 x 84 collision box. Only spray trails behind.
  const phase = t * Math.PI * 2;
  for (let j = -20; j <= 20; j++) {
    const yy = j * 2,
      edge = 1 - (j * j) / 420;
    const crest = Math.round(
      26 + 11 * edge + 3 * Math.sin(j * 0.45 - phase * 2),
    );
    const tail = Math.round(
      -34 -
        edge *
          (92 +
            18 * Math.sin(phase + j * 0.57) +
            10 * Math.sin(j * 0.96 - phase * 2)),
    );
    c.fillStyle = "#ce60134d";
    c.fillRect(tail, yy, crest - tail, 2);
    const streak = Math.round(tail * 0.72);
    c.fillStyle = "#ffb9009c";
    c.fillRect(streak, yy, crest - streak, 2);
    c.fillStyle = j > 10 ? "#cf5413" : j > 0 ? "#ee7e08" : "#ffb710";
    c.fillRect(-36, yy, crest + 36, 2);
    c.fillStyle = "#ffe87b";
    c.fillRect(crest - 12, yy, 12, 2);
    if (j % 4 === 0) {
      c.fillStyle = "#fff8c6cc";
      c.fillRect(tail + 5, yy, Math.round((crest - tail) * 0.46), 2);
    }
  }
  for (let i = 0; i < 28; i++) {
    const u = (t * (1.4 + (i % 4) * 0.2) + i * 0.618) % 1;
    const yy =
      (i % 2 ? 1 : -1) * (9 + ((i * 11) % 27) + 13 * Math.sin(u * Math.PI));
    const xx = 31 - u * 175;
    const r = 1 + Math.round(2 * Math.sin(Math.PI * u));
    bead(c, xx, yy, r, i % 3 ? "#fffce5" : "#ffb515");
    if (i % 3 === 0) bead(c, xx + 1, yy - 1, 1, "#fff");
  }
  for (let i = -6; i <= 6; i++) {
    const xx = 34 - 10 * (i / 6) ** 2 + 2 * Math.sin(phase * 2 + i);
    const yy = i * 6 + 1.5 * Math.sin(phase + i);
    const r = 6 + Math.round(1.5 * Math.cos(phase * 2 + i * 2));
    bead(c, xx - 2, yy, r + 1, "#ffc563");
    bead(c, xx, yy - 1, r, "#fff1c1");
    bead(c, xx + 1, yy - 3, r - 2, "#fff");
    const u = (t * 1.8 + (i + 6) * 0.38) % 1;
    bead(
      c,
      xx + 6 + 18 * u,
      yy - 9 * Math.sin(u * Math.PI),
      Math.ceil(3 * (1 - u)),
      "#fffcec",
    );
  }
  c.translate(0, Math.round(2 * Math.sin(phase * 2)));
  c.rotate(0.2 + 0.08 * Math.sin(phase));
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
  for (let i = 0; i < 6; i++) {
    box(
      -7 + ((i * 7) % 15),
      12 - Math.floor(((t * 1.2 + i * 0.39) % 1) * 21),
      2,
      2,
      "#fff6a9",
    );
  }
  // Paint one continuous collar of foam, then its moving highlights.
  for (const rim of [true, false]) {
    for (let i = 0; i < 5; i++) {
      const top =
        -16 -
        (i === 1 ? 5 : i === 3 ? 3 : 0) +
        Math.round(Math.sin(phase * 1.5 + i));
      bead(c, -14 + i * 7, top, rim ? 9 : 7, rim ? ink : "#ffedb9");
      if (!rim) bead(c, -14 + i * 7, top - 2, 5, "#fffef5");
    }
  }
  box(-16, -16, 32, 6, "#fff6dc");
  const drip = Math.round(3 + 2 * Math.sin(phase));
  box(6, -12, 5, 10 + drip, "#fff6dc");
  bead(c, 8, -2 + drip, 2, "#fff6dc");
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
