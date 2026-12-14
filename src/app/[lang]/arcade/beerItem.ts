import { pixelItem } from "./itemArt";
// Hand-pixelled mug. The handle is hollow so the floor shows through.
const palette: Record<string, string> = {
  k: "#29152f",
  b: "#794334",
  s: "#ac7880",
  g: "#e9adb0",
  l: "#ffe3b2",
  w: "#fffdf5",
  f: "#fff3ce",
  c: "#f5c686",
  d: "#a44212",
  o: "#ee740b",
  a: "#ffad0a",
  y: "#ffda35",
  h: "#fff281",
};

const mug = [
  "......kkkkk",
  "....kkwwwwwkk.kkk",
  "...kwwwwwwwwkkwwwk",
  ".kkwwwwffwwwwwwwwkk",
  "kwwwffwwwffwwfffffwk",
  "kwwwwwwwwwwffffccffk",
  "kffwwfffccffcccaackk",
  ".kccwffcyacffyaodgkkkkkk",
  ".klhwfyyyacffyaodgklwwwwkk",
  ".kwywcyayaofcyaodgksgggglwk",
  ".kwyhayaayoaayaodgkkkkkkgwk",
  ".kwyayhyyyyyayaoogk....kslk",
  ".klayyyyyayaaahoogk....kslk",
  ".kwawyyayhyyaaaoogk....kslk",
  ".kwawyyaayyayaooogk....kslk",
  ".klahyyayyyahaaoogk....kslk",
  ".klaayyyyyaaaaoodgk....kslk",
  ".kwawyyayaaahooodgk....kslk",
  ".kwahyaayaaaaoaodgk...kkslk",
  ".klaaayahaaaooaodgkkkkgglwk",
  ".klaayaaoaaooooddgksggglwk",
  ".kwhaaaaooooodddbgkllllkk",
  ".kloooooooddddbbbskkkkk",
  ".kgddddbbbbbbbbbsgk",
  ".klgglllllggggggglk",
  ".kwwwwlgwwwwlggllwk",
  "..kgggggssssssssgk",
  "...kkkkkkkkkkkkkk",
];

const drawMug = pixelItem(mug, palette);

export function drawBeerItem(
  c: CanvasRenderingContext2D,
  time: number,
  reduce: boolean,
) {
  c.fillStyle = "#25162f55";
  c.fillRect(-13, 12, 24, 3);
  c.fillRect(-10, 15, 17, 1);
  drawMug(c, 0, 0);
  if (reduce) return;
  // The glass stays fixed as the bubbles rise.
  for (let i = 0; i < 3; i++) {
    const step = Math.floor((time * 9 + i * 5) % 14);
    c.fillStyle = step > 10 ? "#fffbe4" : "#ffec72";
    c.fillRect(-7 + i * 3, 7 - step, 1, 1);
  }
  const glint = Math.floor(time * 12) % 32;
  if (glint < 5) {
    const r = 3 - Math.abs(2 - glint);
    c.fillStyle = palette.w;
    c.fillRect(-11 - r, -8, 2 * r + 1, 1);
    c.fillRect(-11, -8 - r, 1, 2 * r + 1);
  }
}
