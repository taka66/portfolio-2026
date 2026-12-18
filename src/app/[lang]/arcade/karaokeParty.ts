import { W, H } from "./field";

// Hip positions in karaoke.webp pixels. The last two guests face each other.
const seats = [
  [626, 545, 0, 1], [699, 545, 1, -1],
  [578, 563, 2, 1], [580, 635, 3, 1],
  [928, 318, 4, 1], [1100, 318, 5, -1],
  [928, 402, 7, 1], [1100, 402, 6, -1],
] as const;

// Each entry lasts half a beat. Toast on the high note, then take a sip.
const poses = [
  [0, 0, 1, 1, 3, 1, 1, 2, 2, 2, 1, 1, 3, 3, 1, 0],
  [0, 1, 0, 1, 0, 1, 0, 2, 2, 3, 3, 0, 1, 0, 1, 0],
  [0, 0, 2, 2, 0, 0, 1, 1, 1, 0, 2, 3, 3, 2, 0, 0],
  [2, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 2, 3, 3, 2],
];

export function drawKaraokeParty(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  time: number,
  reduce: boolean,
  micHog = false,
) {
  c.save();
  c.translate(-150, -173);
  c.scale((W + 300) / 1516, (H + 246) / 1037);
  for (const [x, y, row, direction] of seats) {
    const beat = row < 4 ? time * 4 : time * 3.6 + 6;
    const role = row % 4;
    const frame = micHog && role === 0 ? (row ? 0 : reduce ? 1 : 1 + Math.floor(beat) % 2) : poses[role][reduce ? 1 : Math.floor(beat) % 16];
    const bob = reduce ? 0 : Math.round(2 * Math.sin(beat * Math.PI + role));
    c.save();
    // Keep knees and shoes behind the tabletop without clipping raised glasses.
    if (row >= 4) {
      c.beginPath();
      c.rect(x - 80, y - 85, 160, 120);
      const top = Math.max(296, y - 8);
      c.rect(954, top, 120, 423 - top);
      c.clip("evenodd");
    }
    c.translate(x, y);
    // A seated adult is about three quarters of Tomo's standing height.
    const scale = 68 / 98;
    c.scale(direction * scale, scale);
    c.fillStyle = "rgba(47,18,25,.28)";
    c.beginPath();
    c.ellipse(5, 3, 20, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(30, 25, 17, 4, 0, 0, Math.PI * 2);
    c.fill();
    c.drawImage(sheet, frame * 144, row * 144, 144, 144,
      -33, -72 + bob, 98, 98 - bob);
    if (!reduce && role === 0 && frame !== 0) {
      const rise = (beat % 3) / 3;
      c.translate(33 + Math.round(11 * rise), -56 - Math.round(22 * rise));
      c.globalAlpha = Math.min(1, 4 * (1 - rise));
      for (const border of [1, 0]) {
        c.fillStyle = border ? "#4c2130" : row ? "#ffdc56" : "#ff90cc";
        c.fillRect(-border, -border, 7 + border * 2, 5 + border * 2);
        c.fillRect(5 - border, -10 - border, 3 + border * 2, 13 + border * 2);
        c.fillRect(8 - border, -10 - border, 5 + border * 2, 4 + border * 2);
      }
    }
    c.restore();
  }
  c.restore();
}
