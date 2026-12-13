import { arcadeFace } from "./arcadeFonts";
// Paint once at half resolution so the lit signs and paving cost one blit per frame.
let cached: HTMLCanvasElement | undefined;
export function loadSigns() {
  void document.fonts
    .load("12px " + arcadeFace, "立呑みやきとり夜市中華そばDJ45LAST CALL TRAIN")
    .then(() => {
      cached = undefined;
    })
    .catch(() => {});
}
export function street() {
  if (cached) return cached;
  const tile = document.createElement("canvas");
  tile.width = 580;
  tile.height = 398;
  const c = tile.getContext("2d")!;
  const box = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  box(0, 0, 580, 398, "#14162d");
  let seed = 42;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 80; y < 398; y += 9)
    for (let x = -12; x < 580; x += 24)
      box(
        x + (y % 2) * 12,
        y,
        23,
        8,
        ["#27283f", "#2d2c45", "#262940", "#292940"][Math.floor(rand() * 4)],
      );
  for (let j = 0; j < 6; j++) {
    const x = j * 98,
      color = [
        "#f55383",
        "#ffc875",
        "#6ad6ff",
        "#ff8056",
        "#a998ff",
        "#ff4880",
      ][j];
    box(x, 0, 95, 83, "#100f26");
    for (let k = 0; k < 7; k++) {
      box(x + 3 + k * 13, 3, 11, 14, k % 3 ? "#494062" : "#f2bb85");
      box(x + 5 + k * 13, 49, 11, 31, k === 4 ? "#392332" : "#aa5651");
      box(x + 6 + k * 13, 50, 9, 19, k === 4 ? "#210e26" : "#ffd791");
      box(x + 6 + k * 13, 56, 9, 2, "#c57c5e");
    }
    box(x + 2, 21, 91, 18, color);
    box(x + 3, 22, 89, 16, "#23122b");
    c.font = "12px " + arcadeFace;
    c.fillStyle = color;
    c.textAlign = "center";
    c.shadowColor = color;
    c.shadowBlur = 6;
    c.fillText(
      ["立 呑 み", "やきとり", "夜 市", "中華そば", "DJ  •  45", "LAST CALL"][
        j
      ],
      x + 48,
      34,
    );
    c.shadowBlur = 0;
    for (let k = 0; k < 12; k++)
      box(x + k * 8, 40, 8, 7, k % 2 ? color : "#452338");
    for (const dx of [3, 85]) {
      box(x + dx, 46, 8, 16, "#2a1527");
      box(x + dx - 1, 48, 10, 12, "#eb473e");
      box(x + dx, 49, 6, 10, "#ff9a49");
      box(x + dx + 1, 49, 2, 8, "#ffe5ab");
    }
    for (let k = 0; k < 125; k++)
      box(
        x + rand() * 90,
        84 + rand() ** 2 * 240,
        rand() * 10 + 1,
        1,
        color + "36",
      );
    const light = c.createRadialGradient(x + 48, 80, 0, x + 48, 80, 133);
    light.addColorStop(0, color + "55");
    light.addColorStop(1, color + "00");
    c.fillStyle = light;
    c.fillRect(x - 90, 75, 275, 145);
  }
  for (const x of [63, 516]) {
    box(x, 84, 2, 314, "#948c95");
    for (let y = 104; y < 390; y += 70) {
      box(x - 10, y, 20, 6, "#14112a");
      box(x - 6, y - 13, 12, 16, "#e95444");
      box(x - 5, y - 9, 10, 4, "#fff1c7");
    }
  }
  for (let x = 0; x < 580; x += 34) box(x, 378, 23, 4, "#e9ca87");
  c.save();
  c.translate(290, 236);
  c.rotate(-0.12);
  c.font = "32px " + arcadeFace;
  c.fillStyle = "#dfccff21";
  c.fillText("LAST  TRAIN", 0, 0);
  c.restore();
  cached = tile;
  return tile;
}
