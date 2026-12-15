import type { Point } from "./game";

type Pen = CanvasRenderingContext2D;
const turn = Math.PI * 2;
const gold = "#ffce76";
const pearl = "#fff2d4";

function ring(c: Pen, radius: number, color: string, width = 1) {
  c.beginPath();
  c.arc(0, 0, radius, 0, turn);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}

function star(c: Pen, x: number, y: number, r: number, color: string) {
  c.beginPath();
  for (let j = 0; j < 8; j++) {
    const a = (turn * j) / 8;
    const d = j % 2 ? r * 0.32 : r;
    c.lineTo(x + d * Math.cos(a), y + d * Math.sin(a) * 1.35);
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

// A hinged fan with alternating paper folds and exposed bamboo ribs.
function fan(c: Pen, spread: number, pale: boolean) {
  const start = -Math.PI / 2 - spread;
  const step = spread / 4;
  const paper = pale ? ["#ffdbb6", "#fff5de"] : ["#c84973", "#ff94aa"];
  for (let j = 0; j < 8; j++) {
    const a = start + step * j;
    const b = a + step;
    c.beginPath();
    c.arc(0, 0, 21, a, b);
    c.arc(0, 0, 9, b, a, true);
    c.closePath();
    c.fillStyle = paper[j % 2];
    c.fill();
  }
  c.beginPath();
  for (let j = 0; j <= 8; j++) {
    const a = start + step * j;
    const r = j === 0 || j === 8 ? 22 : 10;
    c.moveTo(0, 0);
    c.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  c.moveTo(21 * Math.cos(start), 21 * Math.sin(start));
  c.arc(0, 0, 21, start, start + spread * 2);
  c.strokeStyle = gold;
  c.lineWidth = 1.2;
  c.stroke();
  star(c, 0, -15, 3, pale ? "#d84872" : pearl);
  star(c, 0, 0, 2.6, pearl);
}

export function fanCircle(c: Pen, center: Point, age: number, reduce: boolean) {
  const t = reduce ? 0 : age;
  const wave = reduce ? 0 : (t * 2) % 1;
  c.save();
  c.translate(center.x, center.y);
  ring(c, 72, "#b72c653d", 32);
  ring(c, 90, gold, 1.5);
  ring(c, 86, "#ffa8bb");
  ring(c, 51, "#ffb1c8", 1.5);
  if (!reduce) {
    c.save();
    c.globalAlpha *= 0.7 * (1 - wave);
    ring(c, 51 + 39 * wave, pearl, 2);
    c.restore();
  }
  c.rotate((t * Math.PI) / 8);
  for (let j = 0; j < 8; j++) {
    c.save();
    c.translate(0, -60);
    fan(c, 0.93 + 0.19 * Math.cos(turn * wave), j % 2 === 0);
    c.restore();
    c.rotate(turn / 16);
    star(c, 0, -86, 4, pearl);
    star(c, 0, -51, 3, gold);
    c.rotate(turn / 16);
  }
  // Petals drift against the fans, leaving the dancer's silhouette clear.
  c.rotate(-t * 1.2);
  for (let i = 0; i < 12; i++) {
    c.rotate(turn / 12);
    c.save();
    c.translate(0, -41 - 5 * Math.sin(t * 4 + i));
    c.rotate(t * 3 + i);
    c.fillStyle = i % 2 ? "#ff96ba" : "#ffe1dd";
    c.beginPath();
    c.moveTo(0, 4);
    c.quadraticCurveTo(-5, -1, -1.5, -4);
    c.lineTo(0, -2);
    c.lineTo(1.5, -4);
    c.quadraticCurveTo(5, -1, 0, 4);
    c.fill();
    c.restore();
  }
  c.restore();
}

export function tunaCircle(
  c: Pen,
  center: Point,
  age: number,
  reduce: boolean,
  overlap: boolean,
  bowl: (x: number, y: number) => void,
) {
  const t = reduce ? 0 : age;
  const wave = reduce ? 0 : (t * 2) % 1;
  const spin = reduce ? 0 : (t * turn) / 10;
  c.save();
  c.translate(center.x, center.y);
  ring(c, 142, "#62133366", 47);
  ring(c, 166, "#ff807e", 2);
  ring(c, 161, gold);
  ring(c, 118, "#ff828e", 1.5);
  ring(c, 113, gold);
  if (!reduce) {
    c.save();
    c.globalAlpha *= (1 - wave) * 0.8;
    ring(c, 36 + wave * 130, "#ffac99", 3);
    c.restore();
  }
  c.save();
  c.rotate(-spin);
  c.beginPath();
  for (let i = 0; i < 56; i++) {
    const a = (i * turn) / 56;
    const r = i % 4 ? 155 : 150;
    c.moveTo(159 * Math.cos(a), 159 * Math.sin(a));
    c.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  c.strokeStyle = gold;
  c.lineWidth = 1.5;
  c.stroke();
  c.restore();
  c.save();
  c.rotate(spin);
  if (overlap) c.globalAlpha *= 0.35;
  c.beginPath();
  for (let j = 0; j < 7; j++) {
    const a = (j * turn * 3) / 7;
    c.lineTo(142 * Math.sin(a), -142 * Math.cos(a));
  }
  c.closePath();
  c.strokeStyle = "#ff395464";
  c.lineWidth = 5;
  c.stroke();
  c.strokeStyle = "#ffcf93";
  c.lineWidth = 1.4;
  c.stroke();
  for (let j = 0; j < 7; j++) {
    c.rotate(turn / 14);
    star(c, 0, -139, 7 + 2 * (1 - wave), "#78ffda");
    star(c, 0, -139, 3, pearl);
    star(c, 0, -70, 4, gold);
    c.rotate(turn / 14);
  }
  c.restore();
  // Keep the lacquer bowls upright while their settings orbit the player.
  for (let j = 0; j < 7; j++) {
    const a = spin + (j * turn) / 7;
    const x = 142 * Math.sin(a);
    const y = -142 * Math.cos(a);
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.arc(0, 0, 22, 0, turn);
    c.fillStyle = "#39142c";
    c.fill();
    ring(c, 22, gold, 1.5);
    ring(c, 19, "#f56776");
    c.restore();
    bowl(x, y);
  }
  c.restore();
}
