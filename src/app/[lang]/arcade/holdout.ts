import type { Shift } from "./game";

export type Call = "cross" | "diagonal" | "row" | "column";
export const calls = {
  cross: ["十字マイク　斜めに逃げろ！", "CROSS / Move diagonally!"],
  diagonal: ["クロス熱唱　縦か横へ！", "X / Move up or sideways!"],
  row: ["横一列　上下に逃げろ！", "ROW / Move up or down!"],
  column: ["縦一列　左右に逃げろ！", "COLUMN / Move sideways!"],
};
export class Holdout {
  second = false;
  private turn = 0;
  call: Call = "cross";
  change(g: Shift, reduce: boolean) {
    const boss = g.finale;
    if (!boss || boss.hp <= 0 || this.second || boss.hp > boss.max / 2)
      return false;
    this.second = true;
    g.intro = reduce ? 0.85 : 1.45;
    g.nextMic = g.time + 0.55;
    g.hazards = g.hazards.filter((h) => !h.call);
    g.sound("boss");
    return true;
  }
  volley() {
    const order = ["diagonal", "row", "diagonal", "column"] as const;
    this.call = this.second ? order[this.turn++ % 4] : "cross";
    if (this.call === "diagonal")
      return [
        [0, 0],
        [-78, -78],
        [-78, 78],
        [78, -78],
        [78, 78],
      ];
    if (this.call === "cross")
      return [
        [0, 0],
        [-110, 0],
        [110, 0],
        [0, -110],
        [0, 110],
      ];
    return [-3, -2, -1, 0, 1, 2, 3].map((i) =>
      this.call === "row" ? [i * 86, 0] : [0, i * 86],
    );
  }
}

const scenes = [
  [
    "FINAL BOSS",
    "帰らない幹事",
    "The Holdout",
    "一曲だけ！ 一曲だけだから！",
    "Just one song, I swear!",
  ],
  [
    "SIDE B",
    "幹事、熱唱中",
    "Power Ballad",
    "サビからもう一回！",
    "From the chorus, one more time!",
  ],
  [
    "K.O.!",
    "マイク回収！",
    "Mic reclaimed!",
    "……お会計、お願いします。",
    "…Check, please.",
  ],
];
export function drawHoldout(
  c: CanvasRenderingContext2D,
  art: HTMLImageElement,
  row: number,
  remaining: number,
  vw: number,
  vh: number,
  en: boolean,
  reduce: boolean,
  text: (t: string, x: number, y: number, col: string, size: number) => void,
) {
  const [tag, ja, eng, line, english] = scenes[row];
  const color = ["#ffd462", "#ff62c2", "#5dffe1"][row];
  const mid = vw / 2,
    y = vh / 2,
    w = Math.min(570, vw * 0.94, vh * 1.7),
    h = w / 3;
  const scale = Math.min(1, vw / 380, vh / 300);
  const slide = reduce ? 0 : Math.max(0, remaining - [1.87, 1.24, 1.04][row]);
  c.save();
  c.fillStyle = "#0d071de0";
  c.fillRect(0, 0, vw, vh);
  c.translate(Math.round(slide * vw * 3) * (row === 1 ? -1 : 1), 0);
  c.fillStyle = color;
  c.fillRect(mid - w / 2 - 2, y - h / 2 - 3, w + 4, h + 6);
  c.drawImage(art, 0, row * 192 + 2, 576, 188, mid - w / 2, y - h / 2, w, h);
  if (row === 2 && !reduce) {
    for (let i = 0; i < 36; i++) {
      const t = 1.25 - remaining;
      c.fillStyle = ["#ffe17e", "#ff4783", "#55ffe5"][i % 3];
      c.fillRect((i * 83 + t * 27) % vw, (i * 59 + t * 176) % vh, 4, 7);
    }
  }
  text(tag, mid, y - h / 2 - 12 * scale, color, 26 * scale);
  text(en ? eng : ja, mid, y + h / 2 - 6 * scale, "#fff7de", 26 * scale);
  text(en ? english : line, mid, y + h / 2 + 31 * scale, color, 17 * scale);
  c.restore();
}
