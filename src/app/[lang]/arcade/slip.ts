type Slip = {
  who: string;
  time: number;
  guests: number;
  shots: number;
  kills: number;
  peak: number;
  awakenings: number;
  teams: number;
  revenue: number;
  overtime: boolean;
  anniversary: boolean;
};
export function saveSlip(s: Slip, en: boolean) {
  const paper = document.createElement("canvas");
  paper.width = 720;
  paper.height = 1024;
  const c = paper.getContext("2d");
  if (!c) return;
  const blue = "#211836",
    red = "#ad3935";
  c.fillStyle = "#ffeed2";
  c.fillRect(0, 0, 720, 1024);
  const print = (
    str: string,
    x: number,
    y: number,
    size = 30,
    color = blue,
    align: CanvasTextAlign = "center",
  ) => {
    c.fillStyle = color;
    c.textAlign = align;
    c.font = "bold " + size + "px monospace";
    c.fillText(str, x, y, 615);
  };
  const line = (y: number) => {
    c.fillStyle = blue;
    for (let x = 55; x < 660; x += 20) c.fillRect(x, y, 11, 3);
  };
  print("★   LAST CALL   ★", 360, 105, 58);
  print(
    s.overtime
      ? "AFTER HOURS"
      : s.anniversary
        ? "ANNIVERSARY"
        : "MIDNIGHT ARCADE",
    360,
    161,
    28,
    red,
  );
  line(202);
  const rows = [
    [en ? "On duty" : "本日の担当", s.who],
    [
      en ? "Shift" : "営業時間",
      Math.floor(s.time / 60) + "m " + Math.floor(s.time % 60) + "s",
    ],
    [en ? "Visitors" : "来店客", s.guests],
    [en ? "Shots" : "ショット", s.shots],
    ["KO", s.kills],
    ["MAX COMBO", s.peak],
    [en ? "Awakenings" : "覚醒", s.awakenings],
    [en ? "Team attacks" : "連携", s.teams],
  ] as const;
  rows.forEach(([key, n], i) => {
    print(key, 58, 265 + i * 60, 30, blue, "left");
    print(String(n), 662, 265 + i * 60, 32, blue, "right");
  });
  line(742);
  print(
    s.overtime
      ? "SALES CLOSED"
      : "TOTAL   ¥" + s.revenue.toLocaleString("ja-JP"),
    360,
    830,
    50,
    red,
  );
  line(885);
  print("takahirofujii.dev/arcade", 360, 955, 25);
  const anchor = document.createElement("a");
  anchor.download = "LAST-CALL-" + s.who + "-" + s.kills + ".png";
  anchor.href = paper.toDataURL();
  anchor.click();
}
