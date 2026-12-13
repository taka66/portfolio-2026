import { useCallback, useEffect, useRef, useState } from "react";
import { inviteMatrix } from "@/lib/santa/qr";
import { play } from "./sound";
import s from "./festival.module.css";

const ease = (v: number) => {
  const t = Math.min(1, Math.max(v, 0));
  return t * t * (3 - 2 * t);
};
const tau = 2 * Math.PI;
// Both effects have a 490-unit stage. Each QR module is ten units wide,
// with four completely clear modules on every side.
function stars(grid?: number[][]) {
  const points: number[][] = [];
  if (grid) {
    grid.forEach((row, y) =>
      row.forEach((bit, x) => {
        if (bit) points.push([40 + x * 10, 40 + y * 10]);
      }),
    );
  } else {
    // Outline, flap, folds, then the circular seal.
    const lines = [
      [50, 128, 440, 128],
      [440, 128, 440, 362],
      [440, 362, 50, 362],
      [50, 362, 50, 128],
      [50, 128, 245, 266],
      [245, 266, 440, 128],
      [50, 362, 205, 239],
      [440, 362, 285, 239],
    ];
    for (const [x, y, u, v] of lines)
      for (let i = 0; i < 120; i++)
        points.push([x + ((u - x) * i) / 120, y + ((v - y) * i) / 120]);
    for (let i = 0; i < 120; i++)
      points.push([
        245 + 30 * Math.sin((i * tau) / 120),
        266 + 30 * Math.cos((i * tau) / 120),
      ]);
  }
  return points.map(([x, y], i) => {
    const h = Math.sqrt((i + 0.5) / points.length);
    return { x, y, h, a: h * 32 + Math.sin(i * 98) * 0.17, phase: i * 2.39996 };
  });
}

export function Stardust({
  grid,
  reverse = false,
  end,
}: {
  grid?: number[][];
  reverse?: boolean;
  end?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d");
    if (!c) {
      end?.();
      return;
    }
    const dots = stars(grid),
      reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let frame = 0;
    function render(ctx: CanvasRenderingContext2D, now: number) {
      const elapsed = reduced.matches
        ? 1
        : Math.min(1, (now - start) / (grid ? (reverse ? 680 : 1720) : 4300));
      const t = reverse ? 1 - elapsed : elapsed;
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.clearRect(0, 0, 490, 490);
      const ink = ease((t - 0.78) / 0.2);
      if (grid) {
        ctx.globalAlpha = ink;
        ctx.fillStyle = "#fffaf0";
        ctx.fillRect(0, 0, 490, 490);
      }
      const fade = grid
        ? 1
        : ease((t - 0.23) / 0.18) * (1 - ease((t - 0.87) / 0.13));
      if (fade > 0) {
        const size = grid ? 2 + 8 * ink : 2.3;
        for (const { x, y, h, a, phase } of dots) {
          const p = ease(
            (t - (grid ? 0.16 : 0.32) - 0.075 * Math.sin(phase)) /
              (grid ? 0.58 : 0.43),
          );
          const arc = Math.sin(p * Math.PI);
          const r = 180 * h;
          const angle = a + t * 3 + arc * phase * 0.002;
          const orbit = phase + 4 * p + 2 * h;
          const ox = grid
            ? 245 + Math.cos(angle) * r
            : 245 + Math.cos(orbit) * r * 0.65;
          const oy = grid
            ? 32 + h * 394 + Math.sin(angle) * r * 0.1
            : 85 + Math.sin(orbit) * r * 0.32;
          const px = ox * (1 - p) + x * p + arc * 100 * Math.cos(orbit);
          const py = oy * (1 - p) + y * p + arc * 84 * Math.sin(orbit);
          const light = 0.62 + 0.38 * Math.sin(phase + 10 * t);
          ctx.globalAlpha = fade * (light * (1 - ink) + ink);
          ctx.fillStyle =
            ink > 0.48 ? "#091426" : light > 0.76 ? "#fff5cc" : "#ffb449";
          ctx.fillRect(px, py, size, size);
          if (ink === 0 && light > 0.88) {
            ctx.globalAlpha = fade * 0.18;
            ctx.fillRect(px - 4, py, 10, 2);
            ctx.fillRect(px, py - 4, 2, 10);
          }
        }
      }
      if (elapsed < 1) frame = requestAnimationFrame((n) => render(ctx, n));
      else if (reverse) end?.();
    }
    render(c, start);
    return () => cancelAnimationFrame(frame);
  }, [grid, reverse, end]);
  return (
    <canvas
      ref={ref}
      className={grid ? s.code : s.dust}
      width={980}
      height={980}
      aria-hidden
    />
  );
}

export function Invitation({ url, en }: { url: string; en: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [grid, setGrid] = useState<number[][] | null>(null);
  const [reverse, setReverse] = useState(false);
  const close = useCallback(() => dialog.current?.close(), []);
  const label = en ? "Invite by QR code" : "QRコードで招待";
  if (new TextEncoder().encode(url).length > 106) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setReverse(false);
          setGrid(inviteMatrix(url));
          dialog.current?.showModal();
          play("join");
        }}
      >
        {label}
      </button>
      <dialog
        className={s.modal}
        ref={dialog}
        aria-label={label}
        onClose={() => setGrid(null)}
      >
        <div className={s.content}>
          <small>✦　NORTH POLE POST　✦</small>
          <h3>{en ? "Scan to join" : "読み取って参加する"}</h3>
          {grid && <Stardust grid={grid} reverse={reverse} end={close} />}
          <p>
            {en
              ? "Only show this code to your guests."
              : "参加する人だけに見せてください。"}
          </p>
          <button type="button" onClick={() => setReverse(true)}>
            {en ? "Close" : "閉じる"}　×
          </button>
        </div>
      </dialog>
    </>
  );
}
