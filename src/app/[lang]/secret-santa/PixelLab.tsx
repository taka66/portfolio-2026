"use client";
import { useEffect, useRef, useState } from "react";
import { runner } from "./skaters";
import { bartender, jaeger } from "./bartender";
import { cast, moves, frames, paint, type Actor } from "./pixelCast";
import s from "./pixelLab.module.css";

import { portraits } from "@/lib/santa/avatars";
const names = cast.map((id) =>
  id === "bar"
    ? "とあるbarの店長"
    : id === "royal"
      ? "皇帝ペンギン"
      : portraits[id][0],
);
const poses = [
  "待機",
  "走る",
  "投げる",
  "溜める",
  "ダッシュ",
  "被弾",
  "勝利",
  "敗北",
];
function preview(
  actor: Actor,
  action: number,
  f: number,
  sheet: HTMLImageElement,
  modern: boolean,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 56;
  const c = canvas.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  if (modern) {
    c.translate(4, 6);
    paint(c, actor, moves[action], f);
  } else {
    c.translate(27, 41);
    const run = action === 1 || action === 4,
      shot = action === 2 && (f === 3 || f === 4);
    const phase = run ? (f * Math.PI) / 4 : 0;
    if (actor === "bar") bartender(c, phase, shot, action === 5, 0, false);
    else runner(c, sheet, actor, phase, run, shot, !shot, action === 5);
  }
  return canvas;
}
export default function PixelLab({ close }: { close: () => void }) {
  const [index, select] = useState(3),
    [action, pose] = useState(0),
    [playing, play] = useState(true),
    [f, frame] = useState(0),
    [night, change] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null),
    small = useRef<HTMLCanvasElement>(null),
    icons = useRef<HTMLDivElement>(null);
  const [sheet, load] = useState<HTMLImageElement>();
  useEffect(() => {
    const im = new Image();
    im.onload = () => load(im);
    im.src = "/secret-santa/runners.png";
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = requestAnimationFrame(() => {
      if (reduced) play(false);
    });
    return () => {
      cancelAnimationFrame(id);
      im.onload = null;
    };
  }, []);
  useEffect(() => {
    if (!sheet) return;
    icons.current?.querySelectorAll("canvas").forEach((el, i) => {
      const c = el.getContext("2d")!;
      c.clearRect(0, 0, 56, 56);
      c.drawImage(preview(cast[i], 0, 0, sheet, true), 0, 0);
    });
  }, [sheet]);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(
      () => frame((v) => (v + 1) % frames[action]),
      [280, 100, 130, 150, 100, 180, 165, 260][action],
    );
    return () => clearInterval(id);
  }, [action, playing]);
  useEffect(() => {
    if (!sheet) return;
    const a = ref.current!.getContext("2d")!,
      b = small.current!.getContext("2d")!;
    a.clearRect(0, 0, 144, 65);
    b.clearRect(0, 0, 440, 72);
    for (const [i, newArt] of [false, true].entries()) {
      const art = preview(cast[index], action, f, sheet, newArt);
      for (const [ctx, x, y] of [
        [a, 36 + i * 72, 3],
        [b, 110 + i * 220, 7],
      ] as const) {
        ctx.fillStyle = night ? "#050c24a1" : "#40528c4a";
        ctx.fillRect(x - 14, y + 50, 28, 3);
        ctx.fillRect(x - 10, y + 49, 20, 5);
        ctx.drawImage(art, x - 28, y);
        if (action === 2 && f >= 3) {
          const dx = x + 23 + (f - 3) * 4,
            dy = y + [24, 21, 20][f - 3];
          ctx.save();
          ctx.translate(dx, dy);
          if (cast[index] === "bar") {
            ctx.rotate(((f - 3) * Math.PI) / 2);
            jaeger(ctx);
          } else {
            for (const [j, w] of [1, 2, 3, 3, 3, 2, 1].entries()) {
              ctx.fillStyle = "#201831";
              ctx.fillRect(-w, j - 3, w * 2 + 1, 1);
              if (j > 0 && j < 6) {
                ctx.fillStyle =
                  j === 5 ? "#5372a5" : j === 4 ? "#91bfe7" : "#d4efff";
                ctx.fillRect(1 - w, j - 3, w * 2 - 1, 1);
              }
            }
            ctx.fillStyle = "#fffced";
            ctx.fillRect(-1, -2, 2, 2);
          }
          ctx.restore();
        }
      }
    }
  }, [sheet, index, action, f, night]);
  return (
    <div className={s.lab}>
      <section>
        <header>
          <div>
            <small>SNOWBALL / ART TEST 01</small>
            <h1>ドット絵の比較</h1>
          </div>
          <button onClick={close}>閉じる ×</button>
        </header>
        <div className={s.cast} ref={icons}>
          {cast.map((id, i) => (
            <button
              key={id}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              <canvas width={56} height={56} />
              {names[i]}
            </button>
          ))}
        </div>
        <div className={s.stage} data-light={!night}>
          <div className={s.labels}>
            <span>旧版</span>
            <span>新版　48 × 48</span>
          </div>
          <canvas ref={ref} width={144} height={65} />
          <div className={s.strip}>対戦時のサイズ</div>
          <canvas ref={small} width={440} height={72} />
        </div>
        <div className={s.moves}>
          {poses.map((p, i) => (
            <button
              key={p}
              aria-pressed={action === i}
              onClick={() => {
                pose(i);
                frame(0);
              }}
            >
              {p}
            </button>
          ))}
        </div>
        <footer>
          <button onClick={() => play(!playing)}>
            {playing ? "Ⅱ 停止" : "▶ 再生"}
          </button>
          <button
            onClick={() => {
              play(false);
              frame((f + 1) % frames[action]);
            }}
          >
            コマ送り
          </button>
          <span>
            {f + 1} / {frames[action]}
          </span>
          <button onClick={() => change(!night)}>
            {night ? "雪原で見る" : "夜に戻す"}
          </button>
        </footer>
        <p>旧版に専用の動きがない場合は、通常の姿勢で表示します。</p>
      </section>
    </div>
  );
}
