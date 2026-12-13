import type { Character } from "@/lib/santa/avatars";
const edge = "#241d39",
  white = "#fffcf2",
  red = "#e63444",
  sun = "#ffb632",
  rose = "#ff8c89",
  fur = "#bc6633",
  cream = "#ffde9b",
  dark = "#39334f";
// Coordinates are relative to the character's centre. Feet, arms and body
// have separate poses so the player can throw in the middle of a stride.
export function runner(
  c: CanvasRenderingContext2D,
  id: Character,
  phase: number,
  moving: boolean,
  throwing: boolean,
  ready: boolean,
) {
  function r(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }
  function round(x: number, y: number, w: number, h: number, color: string) {
    r(x + 2, y, w - 4, h, edge);
    r(x, y + 2, w, h - 4, edge);
    r(x + 1, y + 1, w - 2, h - 2, edge);
    r(x + 2, y + 1, w - 4, h - 2, color);
    r(x + 1, y + 2, w - 2, h - 4, color);
  }
  function eyes(y: number, gap = 4) {
    for (const x of [1 - gap, 1 + gap]) {
      r(x, y, 2, 3, edge);
      r(x - 1, y + 3, 3, 1, rose);
    }
  }
  function shades(y: number) {
    r(-7, y, 16, 2, edge);
    for (const x of [-6, 3]) {
      r(x, y, 6, 4, edge);
      r(x + 1, y + 4, 4, 1, edge);
      r(x + 1, y + 1, 2, 1, "#97d5ff");
    }
  }
  function tie(y: number) {
    r(-1, y, 4, 3, red);
    r(0, y + 3, 3, 4, red);
    r(1, y + 3, 1, 3, rose);
  }
  const gait = moving ? Math.round(Math.sin(phase) * 3) : 0;
  const foot =
    id === "pigeon" || id === "penguin" ? sun : id === "radish" ? white : edge;
  for (const d of [-1, 1]) {
    const x = d * 4 + d * gait,
      y = gait * d > 1 ? 5 : 7;
    r(d * 4 - 1, 2, 3, y - 1, edge);
    r(x - 2, y - 1, 6, 3, edge);
    r(x - 1, y, 4, 1, foot);
  }
  c.save();
  c.translate(0, moving && Math.abs(gait) < 2 ? -1 : 0);
  const wing =
    id === "pigeon"
      ? "#7a7998"
      : id === "penguin"
        ? dark
        : id === "bear" || id === "rabbit" || id === "snow"
          ? white
          : id === "alien"
            ? "#6ceab6"
            : id === "santa"
              ? red
              : sun;
  round(-12, -3 + Math.sign(gait), 6, 7, wing);
  switch (id) {
    case "santa":
      round(-8, -9, 17, 15, red);
      r(-7, 1, 15, 3, edge);
      r(-1, 1, 4, 3, sun);
      round(-9, -17, 19, 17, white);
      r(-6, -13, 14, 8, "#f9ae7e");
      eyes(-11);
      r(-2, -7, 7, 3, white);
      round(-8, -23, 16, 9, red);
      r(-10, -18, 20, 4, white);
      round(-12, -21, 6, 6, white);
      break;
    case "deer":
      round(-7, -7, 14, 13, fur);
      round(-10, -16, 21, 15, "#d58b45");
      for (const d of [-1, 1]) {
        r(6 * d - 1, -23, 3, 9, "#69324a");
        r(8 * d - 2, -21, 5, 3, "#69324a");
        r(d * 10 - 1, -24, 2, 5, "#69324a");
        r(d * 10 - 2, -15, 5, 4, fur);
      }
      eyes(-12);
      r(-3, -8, 10, 6, cream);
      round(0, -8, 7, 6, red);
      r(2, -7, 2, 1, white);
      r(-6, -1, 14, 3, "#198377");
      r(0, 0, 3, 3, sun);
      break;
    case "snow":
      round(-10, -8, 21, 15, white);
      round(-8, -18, 17, 14, white);
      eyes(-14);
      r(2, -11, 10, 2, "#e57430");
      r(2, -10, 6, 2, sun);
      r(-8, -5, 17, 3, red);
      r(-7, -4, 3, 8, red);
      r(-9, -19, 18, 3, edge);
      r(-6, -24, 11, 6, edge);
      r(-6, -21, 11, 2, red);
      r(1, 0, 2, 2, edge);
      r(1, 3, 2, 2, edge);
      break;
    case "penguin":
      round(-9, -18, 19, 24, "#203461");
      round(-6, -10, 15, 16, white);
      r(-5, -13, 6, 8, white);
      r(3, -13, 5, 8, white);
      eyes(-12);
      r(0, -9, 6, 3, sun);
      r(-8, -5, 17, 3, "#13ac94");
      round(-11, -14, 6, 9, red);
      r(-8, -18, 14, 2, red);
      break;
    case "fox":
    case "cat": {
      const cat = id === "cat",
        col = cat ? dark : "#f1782e";
      round(-15, -8, 9, 12, col);
      r(-14, -9, 6, 4, cat ? dark : white);
      round(-7, -7, 15, 13, col);
      round(-10, -16, 21, 15, col);
      for (const d of [-1, 1]) {
        r(d * 7 - 3, -21, 6, 7, edge);
        r(d * 7 - 2, -19, 4, 6, col);
        r(d * 7 - 1, -18, 2, 3, rose);
        r(d * 4, -11, 3, 3, cat ? "#ffeb72" : edge);
        r(d * 4 + 1, -11, 1, 3, edge);
      }
      if (!cat) {
        r(-7, -8, 16, 5, white);
        r(-4, -4, 10, 7, white);
      }
      r(0, -8, 3, 2, cat ? rose : edge);
      r(-6, -1, 14, 2, red);
      if (cat) {
        r(2, 0, 10, 2, sun);
        r(10, -3, 4, 8, sun);
        r(12, -3, 2, 8, "#b9731e");
      }
      break;
    }
    case "rabbit":
    case "bear": {
      const bunny = id === "rabbit";
      for (const x of [-7, 3]) {
        const top = bunny ? -25 : -19;
        round(x, top, 6, -11 - top, white);
        r(x + 2, top + 2, 2, bunny ? 9 : 3, rose);
      }
      round(-8, -7, 16, 13, bunny ? "#eb5577" : white);
      round(-10, -15, 21, 15, white);
      eyes(-11);
      r(0, -7, 3, 2, bunny ? rose : edge);
      r(-8, -1, 16, 3, bunny ? red : "#3394ba");
      if (bunny) {
        r(-10, -17, 9, 4, red);
        r(-7, -18, 3, 6, "#ff8383");
      }
      break;
    }
    case "pigeon":
      round(-9, -10, 17, 16, "#9d9ab0");
      r(-7, -10, 14, 5, "#39828c");
      round(-6, -18, 16, 13, "#aba8c0");
      r(6, -12, 8, 3, sun);
      r(2, -13, 5, 1, edge);
      r(5, -12, 2, 1, edge);
      r(-7, -17, 16, 3, white);
      r(-9, -17, 4, 6, red);
      r(-9, -14, 2, 6, white);
      r(-8, -4, 6, 6, "#69637e");
      tie(-3);
      break;
    case "toast":
      round(-8, -15, 17, 20, "#aa572b");
      round(-11, -19, 23, 11, "#da812e");
      r(-6, -14, 13, 17, cream);
      r(-8, -16, 17, 6, cream);
      shades(-11);
      r(0, -3, 4, 1, edge);
      break;
    case "capy":
      round(-10, -13, 20, 19, "#b87143");
      round(-6, -16, 17, 13, "#d18c50");
      r(-5, -17, 4, 4, fur);
      r(2, -10, 4, 1, edge);
      round(5, -10, 8, 7, "#9d5837");
      r(9, -9, 2, 2, edge);
      round(-4, -22, 10, 8, "#ff9425");
      r(1, -23, 5, 2, "#419857");
      r(-7, -2, 14, 3, red);
      break;
    case "sushi":
      round(-9, -8, 19, 13, white);
      round(-12, -15, 25, 10, "#ee415c");
      for (let j = -8; j <= 8; j += 5) {
        r(j, -13, 2, 3, "#ffaaa0");
        r(j + 2, -10, 2, 3, "#ffaaa0");
      }
      r(-5, -3, 4, 1, edge);
      r(4, -3, 4, 1, edge);
      r(0, 0, 3, 1, edge);
      r(-2, -17, 6, 2, "#5ca052");
      break;
    case "alien":
      round(-6, -6, 13, 12, "#8172e7");
      r(-3, 0, 7, 2, "#83fcff");
      round(-11, -19, 23, 17, "#74e1b1");
      for (const x of [-7, 4]) {
        round(x, -14, 6, 8, edge);
        r(x + 1, -13, 2, 2, white);
      }
      r(-1, -6, 4, 1, edge);
      r(0, -23, 2, 5, edge);
      r(-1, -24, 4, 3, "#ff63ac");
      break;
    case "radish":
      round(-7, -15, 15, 17, white);
      r(-3, 0, 7, 4, white);
      eyes(-10, 3);
      for (let d = -1; d <= 1; d++) {
        r(d * 4 - 1, -21, 4, 7, "#17815c");
        r(d * 7 - 2, -23 + Math.abs(d) * 3, 6, 5, "#66c651");
      }
      r(-8, 7, 7, 2, red);
      r(2, 7, 7, 2, red);
      break;
    case "pudding":
      round(-8, -13, 17, 17, "#ffbe43");
      round(-11, -7, 23, 12, "#ffda6e");
      r(-7, -11, 15, 8, "#ffda6e");
      r(-8, -14, 17, 5, "#a53d31");
      r(-6, -10, 3, 4, "#a53d31");
      eyes(-6);
      round(-2, -19, 7, 6, red);
      r(2, -21, 4, 2, "#278855");
      break;
    case "shrimp":
      round(-8, -7, 17, 13, edge);
      r(-3, -5, 7, 9, white);
      tie(-3);
      round(-8, -18, 18, 15, "#ffaf28");
      r(-6, -16, 5, 2, cream);
      r(-9, -13, 2, 4, sun);
      r(5, -8, 5, 3, "#df7926");
      for (const x of [-5, 2]) {
        round(x, -24, 6, 7, red);
        r(x + 2, -23, 2, 3, rose);
      }
      shades(-12);
      break;
  }
  const hand = throwing ? 13 : 9;
  round(hand - 2, throwing ? -6 : -3, 6, 6, wing);
  if (ready) round(8, -8, 7, 7, white);
  c.restore();
}
