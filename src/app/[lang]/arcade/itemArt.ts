// Maps are compiled lazily, so importing the simulation on the server never touches the DOM.
type Palette = Record<string, string>;
const ink = "#29152f";
export function pixelItem(rows: string[], palette: Palette) {
  let tile: HTMLCanvasElement | undefined;
  return (c: CanvasRenderingContext2D, x: number, y: number) => {
    if (!tile) {
      tile = document.createElement("canvas");
      tile.width = Math.max(...rows.map((row) => row.length));
      tile.height = rows.length;
      const pen = tile.getContext("2d")!;
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          pen.fillStyle = palette[row[i]];
          pen.fillRect(i, j, 1, 1);
        }
      });
    }
    c.drawImage(
      tile,
      Math.round(x) - Math.floor(tile.width / 2),
      Math.round(y) - Math.floor(tile.height / 2),
    );
  };
}

const mint = {
  k: ink,
  w: "#ffffff",
  h: "#a2fff6",
  a: "#36ffce",
  b: "#00c2bf",
  d: "#22569a",
};
const gold = {
  k: ink,
  w: "#ffffee",
  h: "#fff6a5",
  a: "#ffcf34",
  b: "#fc8712",
  d: "#a23a23",
};
export const gem = pixelItem(
  [
    "....k",
    "...kwk",
    "..kwhak",
    ".kwhhabk",
    "kwhhaabdk",
    ".kaabbdk",
    "..kabdk",
    "...kdk",
    "....k",
  ],
  mint,
);
export const bigGem = pixelItem(
  [
    "......k",
    ".....khk",
    "....kwhak",
    "...kwwhaak",
    "..kwhhhhabk",
    ".kwhwhaaaabk",
    "kwhhhwwhhhabk",
    ".kbaahhhaabk",
    "..kbaaahadk",
    "...kbaabdk",
    "....kbadk",
    ".....kdk",
    "......k",
  ],
  gold,
);

export const magnet = pixelItem(
  [
    ".kkkkkkkk.....kkkkkkkk",
    ".kwwwwwsk.....kwwwwwsk",
    ".kwggggsk.....kwggggsk",
    ".kggssssk.....kggssssk",
    ".kkkkkkkk.....kkkkkkkk",
    ".kwhhbbdk.....kwhhbbdk",
    ".khhaabdk.....khhaabdk",
    ".khaabbdk.....khaabbdk",
    ".khaabbdk.....khaabbdk",
    ".khaabbdk.....khaabbdk",
    ".khaabbdk.....khaabbdk",
    ".khaabbdkk...kkhaabbdk",
    ".khaabbbdkkkkkhaabbdkk",
    ".kkhaabbbddddhaabbbdk",
    "..kwhhaaaaaaaaabbbdkk",
    "..kkhhaaaaaaaabbbddk",
    "...kkhhbbbbbbbbbddkk",
    "....kkabbbbbbbdddkk",
    ".....kkkdddddddkkk",
    ".......kkkkkkkkk",
  ],
  { ...mint, g: "#accef5", s: "#6073b4" },
);

export const heart = pixelItem(
  [
    "..kkkk...kkkk",
    ".kwhhhk.kwhhhk",
    "kwwhaaakahhaaak",
    "kwhhaaaaaaaabdk",
    "khaaaaaaaaaabdk",
    "kaaaaaaaaabbbdk",
    ".kaaaaaaabbbdk",
    "..kaaaaabbbdk",
    "...kaaabbbdk",
    "....kabbddk",
    ".....kbddk",
    "......kdk",
    ".......k",
  ],
  { ...mint, h: "#ffacba", a: "#ff486a", b: "#bb225a", d: "#831843" },
);

export const bolt = pixelItem(
  [
    ".........kkkkkk",
    "........kwwwhk",
    ".......kwwhak",
    "......kwwhak",
    ".....kwwhak",
    "....kwwhaak",
    "...kwwhaakkkkkkk",
    "..kwwhaaaaaaabk",
    ".kwhhhhhhaaabk",
    "khhhhhhaaabbk",
    "kkkkkkhaaabk",
    ".....khaabk",
    "....khaabk",
    "...khaabk",
    "..khaabk",
    ".khabkk",
    ".kabk",
    "kak",
    "kk",
  ],
  mint,
);

function mirror(rows: string[]) {
  return rows.map((row) => row + row.slice(0, -1).split("").reverse().join(""));
}
export const crown = pixelItem(
  mirror([
    "...........kk",
    "..........kww",
    ".kkk......kha",
    "kwhak.....kba",
    "khbbk....kkah",
    ".kkakk...khha",
    ".kwhakk.kkhaa",
    ".kwhhakkkhaab",
    "..khhaaaaabba",
    "..kahhhaaabrp",
    "..kbaaaaaabrw",
    "...kbbbbbbbrp",
    "...kwwhhhhhhh",
    "...khaaraaaaa",
    "...kbbbpbbbbb",
    "...kkkkkkkkkk",
  ]),
  { ...gold, r: "#ff4483", p: "#ab196c" },
);

const chest = mirror([
  "...kkkkkkkkkkkkk",
  "..kwwhhhhhhhhhhh",
  ".kwhabbbaaaaaaaa",
  ".khakkkkkkkkkkkk",
  "kwaakwwakhhhhhhh",
  "khbakhaakfffffff",
  "khbakabakrffffff",
  "khbakabakrnnnnnn",
  "khbakabakrnnnnnn",
  "kbbakabakkknkkkk",
  "kkkkkkkkkkkwwhhh",
  "khhakwhakkkhaaaa",
  "kbbakabakkhaaaak",
  "knnrkabakrkhaakk",
  "krnrkabakrkhaabk",
  "krnnkwhakrkbaaaa",
  "krnnkabaknrkbbbb",
  "krnnkabaknrnkkkk",
  "krrrkbbakrrrrrrr",
  "khhhhhhhhhhhhhhh",
  "kababbbbbbbbbbbb",
  ".kkkkkkkkkkkkkkk",
]);
export const cashBox = pixelItem(chest, {
  ...gold,
  f: "#ff8140",
  r: "#761336",
  n: "#d53141",
});
export const royalBox = pixelItem(chest, {
  ...mint,
  f: "#ff8ae7",
  r: "#401563",
  n: "#983ac8",
});

// Build reflections on a curved surface, with a shaded seam around each mirror.
export const disco = pixelItem(
  Array.from({ length: 35 }, (_, j) => {
    const y = j - 17;
    const radius = Math.sqrt(17 ** 2 - y * y);
    return Array.from({ length: 35 }, (_, i) => {
      const x = i - 17;
      const d = Math.hypot(x, y);
      if (d > 17) return ".";
      if (d > 16) return "k";
      const u = Math.round(Math.asin(x / radius) * 16);
      const v = Math.round(Math.asin(y / 17) * 16);
      const light = Math.hypot(x + 6, y + 7);
      if (u % 4 === 0 || v % 4 === 0) return light < 8 ? "s" : "d";
      const shade = Math.floor(u / 4) + Math.floor(v / 4) * 3;
      if (light < 5) return "w";
      if (d > 14) return y > 0 ? "b" : "a";
      return (light < 14 ? "wwhahs" : "abppsd")[Math.abs(shade) % 6];
    }).join("");
  }),
  {
    k: ink,
    w: "#fffcee",
    h: "#a0fcff",
    a: "#48d6fc",
    s: "#987bff",
    p: "#f5a4ff",
    b: "#5353af",
    d: "#352a72",
  },
);

export const keg = pixelItem(
  Array.from({ length: 29 }, (_, j) => {
    const y = j - 14;
    const curve = Math.round(Math.sqrt(1 - (y / 14) ** 2) * 6);
    return Array.from({ length: 45 }, (_, i) => {
      const x = i - 22;
      if (Math.abs(x) > 16 + curve) return ".";
      if (Math.abs(y) === 14 || Math.abs(x) === 16 + curve) return "k";
      if (x <= -16 + curve) {
        const r = Math.hypot((x + 16) * 2.3, y);
        if (r >= 11) return r >= 13 ? "k" : y < 0 ? "w" : "s";
        return r < 8 ? "l" : "g";
      }
      const u = x - curve;
      if ([-11, 0, 11, 15].includes(u)) return "k";
      if ([-12, -1, 10, 14].includes(u)) return y < 5 ? "w" : "g";
      if ([-10, 1, 12].includes(u)) return "s";
      if (y === -11 || y === 8) return "g";
      if (y < -8 || y > 9) return "s";
      if (y < -5) return "w";
      if (y > 4 || y === 0) return "g";
      return "l";
    }).join("");
  }),
  { k: ink, l: "#f9e6d4", s: "#967d99", w: "#fffef5", g: "#d1b9bf" },
);
