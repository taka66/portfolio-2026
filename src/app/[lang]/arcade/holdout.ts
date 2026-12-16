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

const scenes = {
  tomo: [
    ["FINAL BOSS", "Tomo", "Tomo", "てか飲もー！", "Let's drink!"],
    ["LAST SONG", "Tomo・ラストソング", "Tomo / Last song", "この曲、サビだけ聴いて。", "Just wait for the chorus."],
    ["K.O.!", "本日のお会計", "The bill", "……え、俺のおごり？", "Wait, I'm paying?"],
  ],
  owner: [
    ["FINAL BOSS", "オーナー", "Owner", "最後に一曲、聴いていけよ。", "One last song before you go."],
    ["ELECTRIC", "オーナー・エレキ全開", "Owner / Electric", "アンプ、もうちょい上げて。", "Turn that amp up."],
    ["K.O.!", "本日閉店", "Closed for tonight", "……替えのモヒカン、切らした。", "…Out of spare mohawks."],
  ],
  kai: [
    ["FINAL BOSS","Kai・立ち飲み店員","Kai / Izakaya","イカ、お待ち。","Squid, coming up."],
    ["AFTER HOURS","Kai・人形使い","Kai / Puppeteer","上がります。あとは、よろしく。","Clocking out. Take it from here."],
    ["K.O.!","本日閉店","Closed for tonight","……みんな、ケースに戻って。","Back in the case, everyone."],
  ],
  queen: [
    [
      "FINAL BOSS",
      "終電を止める女王",
      "Midnight Queen",
      "終電？ 私が止めとく！",
      "I'll stop the last train!",
    ],
    [
      "EXPRESS",
      "まさかの通過",
      "Nonstop Express",
      "ちょっと！ 止まりなさいよ！",
      "Hey! Hit the brakes!",
    ],
    [
      "K.O.!",
      "終電終了",
      "Last train gone",
      "……始発まで、もう一軒。",
      "…One more bar till dawn.",
    ],
  ],
  "tai-boss": [
    [
      "FINAL BOSS",
      "泥酔DJ・Tai",
      "DJ Tai",
      "朝までいけるっしょ！",
      "We can go all night!",
    ],
    [
      "REMIX",
      "もう一曲だけ！",
      "One more track!",
      "負けた分、ここで取り返す！",
      "Time to win it all back!",
    ],
    [
      "K.O.!",
      "本日の音止め",
      "Set over",
      "……俺、水で。",
      "…Just water for me.",
    ],
  ],
  holdout: [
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
  ],
};
export function drawBossScene(
  c: CanvasRenderingContext2D,
  art: HTMLImageElement,
  venue: Shift["bossArt"] | "queen",
  row: number,
  remaining: number,
  vw: number,
  vh: number,
  en: boolean,
  reduce: boolean,
  text: (t: string, x: number, y: number, col: string, size: number) => void,
) {
  const [tag, ja, eng, line, english] = scenes[venue][row];
  const color = (
    venue === "queen"
      ? ["#ffdb44", "#ff635e", "#78bfff"]
      : venue === "tai-boss"
        ? ["#55eaff", "#ff64c1", "#86eaff"]
        : ["#ffd462", "#ff62c2", "#5dffe1"]
  )[row];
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
  if (venue === "tai-boss" && row !== 2) {
    for (let i = 0; i < 12; i++) {
      const height =
        (3 +
          Math.round(
            8 * Math.abs(Math.sin(i * 1.9 + (reduce ? 0 : remaining * 12))),
          )) *
        scale;
      for (const side of [-1, 1])
        c.fillRect(
          mid + side * (86 + i * 5) * scale - 1,
          y - h / 2 - 8 * scale - height,
          3 * scale,
          height,
        );
    }
  }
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
