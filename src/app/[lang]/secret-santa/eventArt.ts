import type { Fight } from "./fight";
import { eventClock, gates, pools, holes, train, warning } from "./events";
import { theme } from "./field";
import { patrons, drawProp } from "./barGuests";
type Pen = CanvasRenderingContext2D;
const ink = "#211d41",
  gold = "#ffda5d",
  snow = "#fffef6";
export function sceneryEvents(c: Pen, s: Fight, quiet: boolean, en: boolean) {
  if (s.sudden || s.time < 0) return;
  c.save();
  const time = s.time,
    t = quiet ? 0 : time,
    map = theme(s.map);
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function ring(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    fill: string,
  ) {
    c.fillStyle = fill;
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  function tag(x: number, y: number, msg: string) {
    c.font = "bold 11px sans-serif";
    c.textAlign = "center";
    c.fillStyle = ink;
    const w = c.measureText(msg).width + 10;
    c.fillRect(x - w / 2, y - 11, w, 14);
    c.fillStyle = gold;
    c.fillText(msg, x, y);
  }
  if (s.boss) {
    if (s.raging) {
      r(-20, -12, 440, 264, "#19113565");
      for (let i = 0; i < 28; i++) {
        const a = i * 2.4 + t * 0.68;
        const x = 200 + (55 + (i % 5) * 42) * Math.cos(a),
          y = 138 + 84 * Math.sin(a);
        r(x, y, 7, 3, ["#f677c991", "#6efaff99", "#fff5a888"][i % 3]);
      }
      r(199, -12, 2, 45, ink);
      ring(200, 43, 12, 12, ink, "#9778cb");
      for (let j = -8; j <= 8; j += 4)
        for (let i = -8; i <= 8; i += 4)
          if (i * i + j * j < 88)
            r(
              199 + i,
              42 + j,
              3,
              3,
              (i + j + Math.floor(t * 5)) % 3 ? snow : "#48c2dc",
            );
    }
    if (s.guests) patrons(c, s, quiet, en);
  } else if (map === 1) {
    const { start, age } = eventClock(time);
    for (const { x, y } of holes) {
      if (start >= 0 && age < 3.5) {
        ring(x, y, 23, 22, snow, "#216bb0");
        ring(x, y, 20, 17, "#469cdc", "#173668");
        r(x - 12, y - 3, 10, 2, "#4686db");
        r(x + 1, y + 5, 11, 2, "#4686db");
      } else if (warning(time)) {
        ring(x, y, 23, 22, "#ea4553", "#fbe9ec88");
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 10 * Math.sin(i * 1.26), y + 10 * Math.cos(i * 1.26));
          c.lineTo(
            x + 21 * Math.sin(i * 1.26 + 0.4),
            y + 21 * Math.cos(i * 1.26 + 0.4),
          );
          c.strokeStyle = ink;
          c.stroke();
        }
      }
    }
  } else if (map === 2) {
    for (const f of s.falls) {
      const left = Math.max(0, f.at - time);
      ring(f.x, f.y, 23, 23, "#cc3e4f", "#f9944f44");
      ring(
        f.x,
        f.y,
        Math.max(1, 15 * left),
        Math.max(1, 15 * left),
        snow,
        "#ffffff30",
      );
      const y = f.y - 75 * Math.min(1, left * 1.8);
      for (const d of [-1, 0, 1])
        ring(f.x + 8 * d, y + Math.abs(d) * 5, 8, 7, "#5689b9", snow);
    }
  } else if (map === 3) {
    for (const [i, p] of gates.entries()) {
      const col = i ? "#ff92ee" : "#63ffe9";
      ring(p.x, p.y, 16, 11, col, "#282653");
      ring(p.x, p.y, 10, 7, col, "#7154b7");
      for (let j = 0; j < 7; j++) {
        const a = t * 4 + j * 0.9;
        r(p.x + 14 * Math.cos(a) - 1, p.y + 9 * Math.sin(a) - 2, 3, 3, snow);
      }
    }
  } else if (map === 4) {
    for (const { x, y } of pools) {
      ring(x, y, 21, 20, snow, "#30a9bf");
      ring(x, y, 16, 15, "#8ef6ec", "#5ecac8");
      for (let j = 0; j < 6; j++)
        ring(
          x + 12 * Math.cos(j * 4),
          y - 24 * ((j * 0.21 + t * 0.57) % 1),
          2,
          2,
          "#dfffffc9",
          "#ffffff47",
        );
      tag(x, y + 6, "♨ +");
    }
  } else if (map === 5) {
    if (warning(time)) {
      for (const y of [129, 164])
        for (let i = 0; i < 440; i += 12)
          r(i - 20, y, 10, 4, (i / 12 + Math.floor(t * 4)) % 2 ? gold : ink);
      tag(200, 150, en ? "TRAIN APPROACHING!" : "列車が来るぞ！");
    }
    const car = train(time);
    if (car) {
      for (let j = 0; j < 3; j++) {
        const x = car.left + 65 * j;
        r(x, 128, 64, 34, ink);
        r(x + 1, 129, 62, 28, "#3765a3");
        r(x + 2, 126, 60, 4, snow);
        r(x + 1, 149, 62, 5, "#f34d47");
        for (let k = 0; k < 5; k++) {
          r(x + 4 + k * 12, 132, 10, 14, ink);
          r(x + 5 + k * 12, 133, 8, 11, gold);
          r(x + 6 + k * 12, 134, 2, 7, snow);
        }
        for (const u of [12, 51]) ring(x + u, 161, 5, 5, ink, "#89add2");
      }
      r(car.right - 4, 145, 6, 6, snow);
    }
  } else if (map === 6 && s.charm) {
    const { x, y } = s.charm;
    ring(x, y, 15, 8, gold, "#ffa24455");
    r(x - 7, y - 18, 14, 23, ink);
    r(x - 6, y - 17, 12, 21, snow);
    r(x - 5, y - 16, 10, 4, "#ff3548");
    c.fillStyle = "#a12939";
    c.font = "bold 10px sans-serif";
    c.textAlign = "center";
    c.fillText(en ? "?" : "吉", x, y);
  }
  if (time >= 50 && time < 60) {
    r(-20, -12, 440, 3, gold);
    r(-20, 249, 440, 3, gold);
    for (const x of [-19, 416])
      for (let i = 0; i < 10; i++)
        r(x, 246 - i * 26, 3, 22, i < 60 - time ? gold : "#3a345c");
  }
  c.restore();
}

export function guestShot(c: Pen, s: Fight, quiet: boolean) {
  const b = s.guestBall;
  if (!b) return;
  c.save();
  const f = Math.min(1, (s.time - b.at) / 1.25);
  c.lineWidth = 2;
  c.strokeStyle = "#ff7528";
  c.fillStyle = "#ff782c55";
  c.beginPath();
  c.arc(b.x, b.y, 18, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(b.x, b.y, 18 * (1 - f), 0, Math.PI * 2);
  c.strokeStyle = snow;
  c.stroke();
  const x = b.fromX + (b.x - b.fromX) * f,
    y = b.fromY + (b.y - b.fromY) * f - 150 * f * (1 - f);
  drawProp(
    c,
    b.prop,
    x,
    y,
    0.45 + (quiet ? 0 : f * Math.PI * (b.prop === "mic" ? 4 : -3)),
    1 + 0.24 * Math.sin(f * Math.PI),
  );
  c.restore();
}
