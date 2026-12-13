import { useEffect, useRef } from "react";
import { runner } from "./skaters";
import { bartender } from "./bartender";
import type { Fighter } from "./skills";

// A five-column bitmap alphabet keeps the marquee sharp at the arena resolution.
const font: Record<string, number[]> = {
  S: [15, 16, 16, 14, 1, 1, 30],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  W: [17, 17, 17, 21, 21, 21, 10],
  B: [30, 17, 17, 30, 17, 17, 30],
  A: [14, 17, 17, 31, 17, 17, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  C: [15, 16, 16, 16, 16, 16, 15],
  U: [17, 17, 17, 17, 17, 17, 14],
};
function poster(c: CanvasRenderingContext2D) {
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  const sky = c.createLinearGradient(0, 0, 0, 210);
  ["#100d3a", "#233b91", "#6366ca", "#fa9fa2", "#ffd995"].forEach((v, i) =>
    sky.addColorStop(i / 4, v),
  );
  c.fillStyle = sky;
  c.fillRect(0, 0, 440, 246);
  for (let i = 1; i < 92; i++) {
    const x = (i * 157) % 440,
      y = (i * i * 29) % 122;
    r(x, y, 2, 2, "#c9faff");
    if (i % 11 === 0) {
      r(x - 3, y, 8, 2, "white");
      r(x, y - 3, 2, 8, "white");
    }
  }
  for (let i = -24; i <= 24; i += 2) {
    const w = Math.round(Math.sqrt(576 - i * i));
    r(391 - w, 38 + i, w * 2, 2, "#fff4bc");
  }
  for (let i = 0; i < 220; i++) {
    const x = i * 2;
    const ridge =
      133 +
      Math.round(
        20 * Math.sin(i * 0.071) +
          11 * Math.cos(i * 0.174) +
          3 * Math.sin(i * 0.67),
      );
    r(x, ridge, 2, 100, "#585797");
    r(x, ridge, 2, 7 + ((i * 11) % 13), "#d2eaff");
    const hill = 163 + Math.round(11 * Math.cos(i * 0.114));
    r(x, hill, 2, 80, "#343974");
  }
  for (let i = 0; i < 22; i++) {
    const x = i * 21,
      y = 170 + ((i * 17) % 22);
    r(x, y, 19, 25, "#312654");
    for (let j = 0; j < 6; j++)
      r(x - 2 + j * 2, y - 2 * j, 23 - j * 4, 3, "#fff2ec");
    for (let k = 0; k < 3; k++)
      r(x + 2 + k * 6, y + 4, 3, 6, k === i % 3 ? "#ed7c58" : "#ffdc76");
  }
  for (let i = 0; i < 440; i += 2) {
    const y = 192 + Math.round(6 * Math.sin(i * 0.025));
    r(i, y, 2, 64, "#eefaff");
    r(i, y + 9, 2, 60, "#afd6ff");
    r(i, 224 + Math.sin(i * 0.03) * 7, 2, 36, "#7794e2");
  }
  for (const [x, h] of [
    [9, 95],
    [34, 54],
    [405, 56],
    [435, 107],
    [140, 41],
    [310, 40],
  ]) {
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < h * 0.44; k += 2) {
        const w = Math.round(k * 0.54),
          y = 204 - h + j * h * 0.28 + k;
        r(
          x - w,
          y,
          w * 2 + 1,
          3,
          k < h * 0.19 ? "#d0efff" : k < h * 0.27 ? "#5e9cd4" : "#163762",
        );
      }
  }
  function logo(word: string, top: number, size: number, gold: boolean) {
    const width = (6 * word.length - 1) * size;
    for (const [dy, pad, color] of [
      [8, 5, "#101337"],
      [4, 4, gold ? "#b83241" : "#2751a4"],
      [0, 3, "#101337"],
      [0, 0, ""],
    ] as const) {
      for (let j = 0; j < word.length; j++) {
        font[word[j]].forEach((row, y) => {
          for (let i = 0; i < 5; i++)
            if (row & (16 >> i)) {
              const x = 220 - width / 2 + (6 * j + i) * size + 3 - y;
              r(
                x - pad,
                top + y * size + dy - pad,
                size + 2 * pad + 1,
                size + 2 * pad,
                color ||
                  (gold
                    ? ["#fffbc7", "#ffde50", "#ffa137"]
                    : ["#ffffff", "#c9faff", "#68cbff"])[
                    y < 2 ? 0 : y < 5 ? 1 : 2
                  ],
              );
            }
        });
      }
    }
  }
  for (const d of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const w = 57 - i * 12;
      r(220 + d * (96 + w / 2) - w / 2, 99 + i * 9, w, 7, "#9e234b");
      r(220 + d * (96 + w / 2) - w / 2, 99 + i * 9, w, 4, "#ff6361");
    }
  logo("SNOWBALL", 20, 8, false);
  logo("CLUB", 89, 7, true);
}
export default function Arcade({
  hero,
  rival,
}: {
  hero: Fighter;
  rival: Fighter;
}) {
  const screen = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = screen.current?.getContext("2d");
    if (!c) return;
    const bg = document.createElement("canvas");
    bg.width = 440;
    bg.height = 246;
    poster(bg.getContext("2d")!);
    const sheet = new Image(),
      quiet = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = -100;
    function paint(now: number) {
      if (!c) return;
      const t = quiet.matches ? 0 : now / 1000;
      c.drawImage(bg, 0, 0);
      const progress = (t * 0.64 + 0.24) % 1;
      for (let i = 0; i < 2; i++) {
        const x = i ? 347 : 93;
        c.fillStyle = "#5664ac88";
        c.beginPath();
        c.ellipse(x, 219, 44, 7, 0, 0, Math.PI * 2);
        c.fill();
        c.save();
        c.translate(x, 197 + Math.round(2 * Math.sin(t * 4 + i * 3)));
        c.scale(i ? -2 : 2, 2);
        const id = i ? rival : hero,
          throwing = (progress + i * 0.5) % 1 < 0.08;
        if (id === "bar") bartender(c, 0, throwing, false, 0, false);
        else runner(c, sheet, id, 0, false, throwing, !throwing, false);
        c.restore();
      }
      for (let j = 3; j >= 0; j--) {
        const p = Math.max(0, progress - j * 0.018),
          x = 220 - 96 * Math.cos(2 * Math.PI * p),
          y = 193 - 32 * Math.abs(Math.sin(p * 2 * Math.PI));
        c.fillStyle = j ? "#ffffff88" : "#5398d6";
        c.beginPath();
        c.arc(x, y, 9 - j * 2, 0, 7);
        c.fill();
        if (!j) {
          c.fillStyle = "#fff";
          c.beginPath();
          c.arc(x, y - 2, 7, 0, 7);
          c.fill();
        }
      }
      for (let i = 1; i <= 58; i++) {
        c.fillStyle = i % 3 ? "#ffffffa0" : "white";
        c.fillRect(
          Math.round((i * 73 + 12 * Math.sin(i + t) + 440) % 440),
          Math.round((i * i * 17 + t * (15 + (i % 5) * 9)) % 246),
          (i % 3) + 1,
          (i % 3) + 1,
        );
      }
      c.fillStyle = "#141e4a";
      c.fillRect(151, 205, 138, 23);
      c.fillStyle = "#ffde78";
      c.font = "bold 15px monospace";
      c.textAlign = "center";
      c.fillText("PRESS START", 220, 222);
    }
    function loop(now: number) {
      if (now - last >= 40) {
        last = now;
        paint(now);
      }
      if (!quiet.matches) frame = requestAnimationFrame(loop);
    }
    function reset() {
      cancelAnimationFrame(frame);
      last = -100;
      loop(performance.now());
    }
    sheet.onload = reset;
    sheet.src = "/secret-santa/runners.png";
    quiet.addEventListener("change", reset);
    reset();
    return () => {
      cancelAnimationFrame(frame);
      sheet.onload = null;
      quiet.removeEventListener("change", reset);
    };
  }, [hero, rival]);
  return <canvas aria-hidden="true" width={440} height={246} ref={screen} />;
}
