// The badge and the player share the same drawing, in 32-unit sprite coordinates.
type Pen = CanvasRenderingContext2D;
const ink = "#241b2a",
  hair = "#2b2230",
  shine = "#504154",
  shirt = "#1b2847",
  skin = "#ffc08f",
  shade = "#d9785c",
  cream = "#fff5d5";
export function jaeger(c: Pen) {
  c.fillStyle = "#102738";
  c.fillRect(-2, -7, 4, 6);
  c.fillRect(-4, -3, 8, 10);
  c.fillStyle = "#11644c";
  c.fillRect(-3, -2, 6, 8);
  c.fillRect(-1, -6, 2, 4);
  c.fillStyle = "#8de6ae";
  c.fillRect(-2, -2, 1, 7);
  c.fillStyle = "#ff7636";
  c.fillRect(-2, -7, 4, 2);
  c.fillRect(-3, 0, 6, 5);
  c.fillStyle = cream;
  c.fillRect(-2, 1, 4, 3);
  c.fillStyle = "#78411f";
  c.fillRect(-1, 1, 2, 2);
}
export function bartender(
  c: Pen,
  phase: number,
  throwing: boolean,
  hurt: boolean,
  drink: number,
  raging: boolean,
  greeting = false,
) {
  c.save();
  c.lineWidth = 1.1;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.strokeStyle = ink;
  function path(d: string, color: string, outline = true) {
    const shape = new Path2D(d);
    c.fillStyle = color;
    c.fill(shape);
    if (outline) c.stroke(shape);
  }
  function oval(
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string,
    outline = false,
  ) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    if (outline) c.stroke();
  }
  const stride = Math.sin(phase);
  for (const d of [-1, 1]) {
    const x = Math.round(d * (4 + stride * 3));
    oval(x, 7 - Math.max(0, d * stride * 3), 4, 2.5, shirt, true);
  }
  c.translate(0, -Math.round(Math.abs(stride)));
  const body = raging ? skin : shirt;
  path("M-8 5 Q-11 -7 -6 -9 L6 -9 Q11 -6 8 5 L5 7 H-5Z", body);
  if (raging) {
    path("M-7 -2 Q-4 1 0 -1 Q4 1 7 -2 L6 1 Q2 3 0 1 Q-3 3 -6 1Z", shade, false);
    oval(0, 4, 1, 0.8, shade);
  } else {
    path("M-7 -6 L0 0 L7 -6 L5 -1 L1 2 L0 0 L-5 -1Z", "#526283", false);
    path("M-4 -6 L0 0 L4 -6Z", skin, false);
    oval(0, 4, 0.8, 0.8, "#ffcc71");
  }
  c.save();
  if (drink > 0) c.translate(0, -2);
  if (raging) c.rotate(stride * 0.09);
  path(
    "M-11 -7 Q-16 -7 -13 -13 Q-17 -16 -13 -21 Q-15 -26 -8 -27 Q-6 -32 0 -29 Q5 -32 9 -28 Q16 -27 13 -22 Q17 -20 14 -15 Q16 -10 11 -9 L12 -6 L6 -7 L-8 -6Z",
    hair,
  );
  path(
    "M-10 -18 C-10 -30 10 -28 11 -16 L10 -10 Q9 -4 1 -4 Q-9 -4 -10 -11Z",
    raging ? "#ffa177" : skin,
  );
  for (const d of [-1, 1]) {
    oval(d * 7, -11, 2.4, 1.4, raging ? "#fc5250" : "#ff9079");
    oval(d * 4.5, -14, 1.35, 1.75, ink);
    oval(d * 4.5 + 0.4, -14.6, 0.46, 0.46, cream);
  }
  if (hurt) {
    for (const d of [-1, 1]) {
      oval(d * 4.5, -14, 3, 2.2, skin);
      c.beginPath();
      c.moveTo(d * 6, -16);
      c.lineTo(d * 3, -14);
      c.lineTo(d * 6, -12);
      c.stroke();
    }
  }
  path(
    "M-8 -17 L-3 -16 L-2 -17 L-8 -19Z M2 -17 L3 -16 L8 -17 L8 -19Z",
    ink,
    false,
  );
  path("M-4 -8 Q0 -12 4 -8 L0 -9Z M-3 -5 L0 -6 L3 -5 Q0 -2 -3 -5", hair, false);
  if (raging) {
    oval(0, -7, 2.6, 1.7, ink);
    oval(0, -6.5, 1.6, 0.7, "#ff7361");
  }
  path(
    "M-12 -10 Q-12 -23 -5 -24 C0 -18 9 -22 5 -12 Q10 -14 8 -21 Q13 -18 10 -9 Q17 -16 12 -24 Q6 -31 -5 -27 Q-14 -26 -12 -10",
    hair,
    false,
  );
  path(
    "M-5 -26 Q4 -29 9 -23 Q5 -25 3 -25 L5 -23Z M-12 -20 Q-11 -26 -7 -25Z",
    shine,
    false,
  );
  c.restore();
  if (greeting) {
    for (const d of [-1, 1]) {
      oval(d * 5, 2, 4, 4, shirt, true);
      oval(d * 1.7, -2, 1.8, 6, skin, true);
    }
  } else {
    oval(-10, 0, 3.5, 4, body, true);
    oval(-11, 2, 2.8, 2.6, skin, true);
    const sip = drink > 0 ? Math.sin(Math.PI * drink) : 0;
    const x = throwing ? 15 : 11 - 6 * sip,
      y = throwing ? -6 : -2 - 7 * sip;
    oval(9, -2, 4, 4, body, true);
    if (!throwing) {
      c.save();
      c.translate(x + 1, y - 2);
      c.rotate(-sip * 1.9);
      jaeger(c);
      c.restore();
    }
    oval(x, y, 3, 2.8, skin, true);
  }
  c.restore();
}
export function badge(el: HTMLCanvasElement | null) {
  const c = el?.getContext("2d");
  if (!c) return;
  c.save();
  c.translate(48, 48);
  c.beginPath();
  c.arc(0, 0, 48, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = "#3f6f72";
  c.fillRect(-48, -48, 96, 96);
  c.translate(0, 29);
  c.scale(2.42, 2.42);
  bartender(c, 0, false, false, 0, false, true);
  c.restore();
}
