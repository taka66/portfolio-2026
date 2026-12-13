import type { Fight } from "./fight";
import { guestSeats } from "./events";

type Pen = CanvasRenderingContext2D;
const ink = "#251a28",
  hair = "#261f2a",
  skin = "#ffb18a",
  light = "#fffaf0";
export function drawProp(
  c: Pen,
  prop: NonNullable<Fight["guestBall"]>["prop"],
  x: number,
  y: number,
  angle: number,
  scale = 1,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  c.strokeStyle = ink;
  c.lineWidth = 1.4;
  c.lineJoin = "round";
  function disc(cx: number, cy: number, r: number, col: string) {
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
    c.stroke();
  }
  if (prop === "mic") {
    c.fillStyle = "#343349";
    c.fillRect(-2.7, -4, 5.4, 15);
    c.strokeRect(-2.7, -4, 5.4, 15);
    c.fillStyle = "#99acd1";
    c.fillRect(-1.8, 0, 1, 9);
    c.fillStyle = "#ff5065";
    c.fillRect(-2.5, -2, 5, 2);
    disc(0, -7, 5.6, "#a3bfd3");
    c.lineWidth = 0.85;
    c.strokeStyle = "#475476";
    c.stroke(
      new Path2D(
        "M-5 -7H5 M-4 -10H4 M-4 -4H4 M0 -12V-2 M-3 -11Q-4 -7 -3 -3 M3 -11Q4 -7 3 -3",
      ),
    );
    c.fillStyle = light;
    c.fillRect(-3.5, -10.8, 3, 2);
  } else {
    disc(0, 0, 8.5, "#e55521");
    c.fillStyle = "#ff9634";
    c.beginPath();
    c.arc(-1, -1.2, 6.7, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 1.1;
    c.stroke(new Path2D("M0 -8V8 M-8 0H8 M-5 -6Q0 0 -5 6 M5 -6Q0 0 5 6"));
    c.fillStyle = "#ffe499";
    c.fillRect(-5, -4, 2, 1.5);
  }
  c.restore();
}
function regular(
  c: Pen,
  dance: boolean,
  t: number,
  aim: boolean,
  toss: boolean,
  intro: boolean,
) {
  c.save();
  c.lineWidth = 1.25;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.strokeStyle = ink;
  const beat = Math.sin(t * 8),
    sway = Math.sin(t * 4);
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    col: string,
    edge = false,
  ) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
    if (edge) c.stroke();
  }
  function path(d: string, col?: string, edge = true) {
    const shape = new Path2D(d);
    if (col) {
      c.fillStyle = col;
      c.fill(shape);
    }
    if (edge) c.stroke(shape);
  }
  const shirt = dance ? light : "#72798b";
  for (const dir of [-1, 1]) {
    const foot = dance ? Math.max(0, dir * beat) : 0;
    oval(dir * (5 + foot * 4), 6 - foot * 3, 3, 4, "#31324a", true);
    oval(
      dir * (6 + foot * 4),
      9 - foot * 3,
      4,
      2,
      dance ? "#f3cc97" : "#373548",
      true,
    );
  }
  c.translate(
    dance ? 3 * sway : 0,
    dance ? -Math.abs(beat) * 2 : Math.max(0, beat) * 1.8,
  );
  c.rotate(dance ? 0.22 * sway : aim ? 0.15 : 0.06 * beat);
  if (!dance)
    path(
      "M-13 -19 Q-16 -12 -18 -5 Q-22 1 -16 3 L-17 5 Q-11 6 -6 1 H8 Q18 6 18 0 L16 -2 Q20 -3 16 -9 L12 -22Z",
      hair,
    );
  path("M-8 6 L-9 -3 Q-8 -8 0 -7 Q9 -8 9 -3 L8 6 Q0 8 -8 6Z", shirt);
  if (!dance) path("M-5 -5 L-2 6 H3 L6 -5Z", light);
  else path("M-5 -5 Q0 2 5 -5", skin);
  for (const dir of [-1, 1]) {
    const up =
      dir === 1 && toss
        ? 0
        : aim && dir === 1
          ? 13
          : dance
            ? 5 + 5 * dir * beat
            : 4 + Math.max(0, dir * beat) * 4;
    const reach =
      dir === 1 && (aim || intro)
        ? 19
        : dir * (toss && dir === 1 ? 18 : dance ? 13 : 10);
    c.beginPath();
    c.moveTo(dir * 7, -2);
    c.lineTo(reach, 2 - up);
    c.lineWidth = 6;
    c.stroke();
    c.strokeStyle = shirt;
    c.lineWidth = 4;
    c.stroke();
    c.strokeStyle = ink;
    c.lineWidth = 1.25;
    oval(reach, 1 - up, 3, 3, skin, true);
    if ((aim || intro) && dir === 1)
      drawProp(
        c,
        dance ? "basketball" : "mic",
        reach + 3,
        dance ? -6 - up : -2 - up,
        dance ? t * 3 : 0.42,
        0.92,
      );
  }
  c.save();
  c.translate(0, dance ? 0 : aim ? 2 : 0);
  path(
    "M-12 -16 Q-13 -28 1 -28 Q14 -28 12 -15 L11 -10 Q10 -4 0 -4 Q-10 -4 -11 -10Z",
    skin,
  );
  if (dance) {
    path(
      "M-11 -10 Q-20 -22 -10 -27 Q-10 -35 0 -36 Q9 -36 10 -29 Q18 -23 11 -11 Q12 -19 6 -24 Q-8 -26 -11 -10Z",
      hair,
    );
    path("M-8 -26 Q-6 -35 4 -33 Q-4 -32 -8 -26", "#514357", false);
  } else {
    path(
      "M-12 -6 Q-17 -16 -13 -24 Q-9 -32 0 -30 Q9 -31 13 -22 Q15 -17 14 -9 L11 -7 Q12 -23 0 -27 Q-10 -25 -11 -13Z",
      hair,
    );
    path("M-13 -13 Q-15 -27 -4 -27 Q-12 -24 -13 -13", "#544051", false);
  }
  for (const d of [-1, 1]) {
    oval(7 * d, -11, 2.9, 1.6, dance ? "#f45a64" : "#ef7459");
    if (dance) {
      path("M" + (d * 5 - 2) + " -14 q2 -3 4 0");
    } else {
      oval(5 * d, -14, 1.4, 1.6, ink);
      oval(5 * d + 0.4, -14.6, 0.45, 0.45, light);
      c.lineWidth = 2;
      path("M" + d * 2 + " -16 L" + d * 9 + " -19");
      c.lineWidth = 1.25;
    }
  }
  if (dance) {
    path("M-4 -10 Q0 -8 4 -10 Q1 -3 -4 -10Z", "#a63243");
    oval(0, -8, 1.7, 0.7, "#ff8180");
  } else {
    path("M-7 -8 Q-2 -13 0 -10 Q4 -12 7 -8 Q1 -10 -7 -8Z", hair);
    path("M-3 -7 Q0 -9 3 -7");
    path("M-6 -5 Q0 -3 6 -5 L4 -2 L2 -3 L0 -1 L-4 -2Z", hair);
    c.strokeStyle = "#ff3a37";
    c.lineWidth = 1.8;
    path("M-14 -29 v3 h-3 M-11 -29 v3 h3 M-14 -20 v-3 h-3 M-11 -20 v-3 h3");
  }
  c.restore();
  c.restore();
}
export function patrons(c: Pen, s: Fight, quiet: boolean, en: boolean) {
  const intro = s.time < -3.6;
  if (!intro && (s.time < 0 || s.sudden)) return;
  c.save();
  const t = quiet ? 0 : s.time;
  if (intro) {
    c.fillStyle = "#17142ac9";
    c.fillRect(-20, -12, 440, 264);
    c.textAlign = "center";
    c.fillStyle = "#ffdf83";
    c.font = "bold 16px monospace";
    c.fillText(en ? "★ UNINVITED GUESTS ★" : "★ 常連客が乱入！ ★", 200, 27);
  }
  for (const [i, seat] of guestSeats.entries()) {
    const next = s.rounds % 2 === i,
      until = s.nextRound - s.time;
    const aim = !intro && next && until < 1;
    const toss =
      !intro && !next && s.guestBall !== null && s.time - s.guestBall.at < 0.35;
    const x = intro ? (i ? 294 : 106) : seat.x,
      y = intro ? 134 : seat.y + 8;
    c.save();
    c.translate(x, y);
    const k = intro ? 2.6 : 1;
    c.scale(i ? -k : k, k);
    regular(c, !!i, t, aim, toss, intro);
    c.restore();
    if (intro || aim) {
      c.fillStyle = "#fff3dc";
      c.fillRect(
        x - (intro ? 86 : 47),
        intro ? 172 : 80,
        intro ? 172 : 94,
        intro ? 24 : 15,
      );
      c.fillStyle = ink;
      c.textAlign = "center";
      c.font = intro ? "bold 12px sans-serif" : "bold 10px sans-serif";
      c.fillText(
        i
          ? en
            ? "One, two, whoops!"
            : "ワン、ツー、あれ？"
          : en
            ? "Who threw that?!"
            : "今の誰だよ！",
        x,
        intro ? 188 : 91,
        intro ? 163 : 91,
      );
    }
  }
  if (intro) {
    c.fillStyle = light;
    c.font = "bold 13px sans-serif";
    c.fillText(
      en
        ? "Dodge the orange circles. Either side can get hit!"
        : "オレンジの円を避けろ！ 店長にも当たるぞ",
      200,
      223,
      390,
    );
  }
  c.restore();
}
