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
  changing = false,
  lifting = false,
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
  if (drink > 0) {
    c.translate(0, -2 * Math.sin(drink * Math.PI));
    c.rotate(-0.12 * Math.sin(drink * Math.PI));
  }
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
  if (hurt || (drink > 0.25 && drink < 0.75)) {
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
  if (changing) {
    if (!lifting) for (const d of [-1, 1]) oval(d * 10, -3, 3, 3, skin, true);
  } else if (greeting) {
    for (const d of [-1, 1]) {
      oval(d * 5, 2, 4, 4, shirt, true);
      oval(d * 1.7, -2, 1.8, 6, skin, true);
    }
  } else {
    oval(-10, 0, 3.5, 4, body, true);
    oval(-11, 2, 2.8, 2.6, skin, true);
    const sip = drink > 0 ? Math.sin(Math.PI * drink) : 0;
    const x = throwing ? 15 : 11 - 6.8 * sip,
      y = throwing ? -6 : -2 - 9 * sip;
    oval(9, -2, 4, 4, body, true);
    if (!throwing) {
      c.save();
      c.translate(x + 1, y - 2);
      c.rotate(-sip * 2.14);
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

// Close-up in native arena pixels. The match clock is stopped for this shot.
export function lastOrders(c: Pen, t: number, still: boolean, en: boolean) {
  c.save();
  c.resetTransform();
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string | CanvasGradient,
  ) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function metal(x: number, y: number, w: number, h: number, vertical = false) {
    const g = c.createLinearGradient(
      x,
      y,
      vertical ? x + w : x,
      vertical ? y : y + h,
    );
    ["#8896a4", "#dfe6eb", "#abbcc7", "#f9ffff", "#9aaab6", "#67798b"].forEach(
      (v, i) => g.addColorStop(i / 5, v),
    );
    rect(x, y, w, h, g);
  }
  function oval(x: number, y: number, w: number, h: number, color: string) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function text(
    label: string,
    x: number,
    y: number,
    size: number,
    color: string,
  ) {
    c.textAlign = "center";
    c.font = "bold " + size + "px monospace";
    c.fillStyle = color;
    c.fillText(label, x, y);
  }
  rect(0, 0, 440, 264, "#cac8c0");
  for (let row = 0; row < 14; row++)
    for (let x = -22 * (row % 2); x < 440; x += 44) {
      rect(x, row * 12, 43, 11, (x + row) % 3 ? "#f1efe9" : "#faf9f5");
      rect(x, row * 12, 43, 1, "#fff");
      rect(x, row * 12 + 10, 43, 1, "#e4ded6");
    }
  function shelf(x: number, y: number, n: number) {
    rect(x - 3, y + 2, n * 14 + 6, 8, "#65514338");
    rect(x - 5, y, n * 14 + 10, 5, "#fff");
    rect(x - 5, y + 4, n * 14 + 10, 2, "#a49e99");
    for (let j = 0; j < n; j++) {
      const bx = x + 14 * j,
        h = 13 + ((j * 17) % 11),
        col = ["#5c2819", "#244b44", "#2c2830", "#a14d20", "#36544b"][j % 5];
      rect(bx + 4, y - h - 9, 5, 10, col);
      rect(bx + 3, y - h - 10, 7, 3, j % 3 ? "#c89244" : "#a32f26");
      rect(bx + 2, y - h, 9, 4, col);
      rect(bx + 1, y - h + 2, 11, h - 2, col);
      rect(bx + 2, y - h + 3, 1, h - 5, "#ffffff88");
      rect(bx + 2, y - 11, 9, 8, j % 3 ? "#fae8c9" : "#ba3f30");
      rect(bx + 4, y - 8, 5, 2, j % 3 ? "#5e3229" : "#ffda8f");
    }
  }
  shelf(74, 37, 24);
  shelf(77, 99, 6);
  rect(7, 23, 55, 132, "#586573");
  rect(10, 25, 49, 130, "#d7fbff");
  rect(13, 28, 43, 125, "#33799b");
  for (let j = 0; j < 4; j++) shelf(14, 56 + 30 * j, 3);
  rect(12, 26, 45, 126, "#46deff45");
  rect(15, 27, 3, 123, "#caffff");
  c.save();
  c.translate(350, 92);
  c.rotate(-0.055);
  c.strokeStyle = "#625144";
  c.beginPath();
  c.moveTo(-47, -30);
  c.lineTo(0, -48);
  c.lineTo(47, -30);
  c.stroke();
  rect(-60, -31, 120, 65, "#544137");
  rect(-57, -28, 114, 59, "#28282a");
  text("✧ LAST CALL ✧", 0, -12, 12, cream);
  for (let i = 0; i < 3; i++) {
    text(
      ["JÄGER   ···  500", "SNOW    ···  000", "SHIRT   ···  OFF"][i],
      0,
      1 + 11 * i,
      9,
      i === 2 ? "#ffb587" : "#ecede6",
    );
  }
  c.restore();
  for (const x of [68, 277, 423]) {
    rect(x, 0, 2, 51, ink);
    rect(x - 4, 49, 10, 7, ink);
    const glow = c.createRadialGradient(x, 60, 3, x, 60, 44);
    glow.addColorStop(0, "#ffce60cc");
    glow.addColorStop(1, "#ffcb5200");
    rect(x - 44, 16, 88, 88, glow);
    oval(x + 1, 60, 5, 7, "#fffbd5");
  }
  rect(0, 186, 440, 78, "#faf8f2");
  for (let x = 13; x < 440; x += 54) {
    rect(x, 190, 1, 55, "#c9c6bf");
    rect(x + 14, 196, 26, 4, "#9c9c9b");
  }
  metal(0, 151, 440, 37);
  rect(0, 187, 440, 2, "#fff");
  rect(0, 189, 440, 4, "#637382");
  for (let j = 0; j < 170; j++)
    rect(
      (j * 73) % 440,
      152 + ((j * 17) % 34),
      5 + ((j * 19) % 42),
      1,
      j % 2 ? "#ffffff50" : "#39465928",
    );
  for (let i = 0; i < 4; i++)
    metal(364 + i * 15, 137 + (i % 2) * 4, 13, 21, true);
  oval(89, 166, 25, 4, "#30232e50");
  rect(84, 126, 9, 26, "#432a1e");
  rect(77, 142, 23, 24, "#453024");
  rect(79, 149, 19, 11, "#eab978");
  for (const dx of [-9, 0, 9]) {
    rect(87 + dx / 2, 119, 3, 13, "#475234");
    oval(88 + dx, 118 + Math.abs(dx), 10, 6, "#a81438");
    oval(85 + dx, 115 + Math.abs(dx), 7, 4, "#ea334a");
  }
  const ramp = (start: number, length: number) =>
    Math.min(1, Math.max(0, (t - start) / length));
  const jump = still ? 1 : ramp(0, 0.86),
    hop = still ? 0 : ramp(3.73, 0.47);
  const x = 220 - 116 * (1 - jump) + 104 * hop,
    y =
      139 +
      96 * (1 - jump) -
      76 * Math.sin(Math.PI * jump) +
      140 * hop -
      71 * Math.sin(Math.PI * hop);
  const lift = ramp(1.12, 0.43),
    toss = ramp(1.55, 0.55),
    sip = ramp(2.05, 1.48);
  oval(x, 171, 41, 6, "#2c263254");
  c.save();
  c.translate(x, y);
  const squash = still ? 0 : Math.sin(Math.PI * ramp(0.86, 0.26));
  c.scale(3.22 + squash * 0.3, 3.22 - squash * 0.4);
  bartender(
    c,
    0,
    false,
    false,
    still ? (sip > 0 && sip < 1 ? 0.5 : 0) : sip,
    t >= 1.2,
    false,
    t < 1.92,
    !still && t >= 1.12 && t < 1.55,
  );
  c.restore();
  if (!still && t >= 1.12 && t < 2.1) {
    c.save();
    c.translate(x - 180 * toss, y - 105 * lift + 170 * toss * toss - 50 * toss);
    c.rotate(-toss * 5);
    c.scale(1 - 0.55 * toss, 1 - 0.55 * toss);
    const fabric = new Path2D(
      "M-17 -25 Q0 -5 17 -25 L47 -10 36 11 26 6 27 25 -27 25 -26 6 -36 11 -47 -10Z",
    );
    c.fillStyle = shirt;
    c.fill(fabric);
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.stroke(fabric);
    c.fillStyle = shine;
    c.fill(new Path2D("M-17 -25 L0 -9 17 -25 12 -6 0 1 -12 -6Z"));
    for (let j = 0; j < 3; j++) rect(-2, 3 + j * 7, 4, 4, cream);
    if (t < 1.55)
      for (const d of [-1, 1]) {
        oval(d * 34, 0, 11, 11, ink);
        oval(d * 34, 0, 9, 9, skin);
      }
    c.restore();
  }
  if (t > 2.25 && t < 3.75)
    for (let j = 0; j < 9; j++) {
      const angle = (j * Math.PI) / 8;
      const radius = still ? 77 : 78 + 6 * Math.sin(t * 10 + j);
      text(
        "✦",
        220 + radius * Math.cos(angle),
        118 - radius * Math.sin(angle),
        j % 2 ? 16 : 23,
        j % 2 ? "#ed8522" : "#ffb226",
      );
    }
  rect(0, 223, 440, 41, ink);
  rect(0, 223, 440, 2, "#f6bd68");
  const part = t < 1.12 ? 0 : t < 2.05 ? 1 : t < 3.53 ? 2 : 3;
  text(
    (en
      ? [
          "Hey! That's the counter!",
          "We'll take your shirt.",
          "JÄGER TIME!",
          "LAST ORDER!",
        ]
      : [
          "店長、そこはカウンターです。",
          "シャツ、お預かりします。",
          "JÄGER TIME!",
          "ラストオーダー！",
        ])[part],
    220,
    250,
    part === 2 ? 20 : 15,
    part < 2 ? cream : "#ffcc6c",
  );
  c.restore();
}
