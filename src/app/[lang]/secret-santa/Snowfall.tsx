import { useEffect, useRef, type RefObject } from "react";
export default function Snowfall({ storm }: { storm: RefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const today = new Date(),
      holiday = today.getMonth() === 11 && [24, 25].includes(today.getDate());
    const flakes = Array.from({ length: 900 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    let frame = 0,
      last = 0,
      w = 0,
      h = 0;
    const draw = (now: number) => {
      if (!reduce.matches) frame = requestAnimationFrame(draw);
      if (now - last < 33 && last) return;
      last = now;
      ctx.clearRect(0, 0, w, h);
      const t = reduce.matches ? 0 : now / 1000;
      const gust = reduce.matches
        ? 0
        : Math.max(
            holiday ? 0.32 : 0,
            Math.min(1, (storm.current - now) / 1050),
          );
      const count = Math.min(360, Math.max(85, Math.floor((w * h) / 3900)));
      for (let i = 0; i < count + (gust ? count * 1.5 : 0); i++) {
        const [x, y, z] = flakes[i],
          fast = i >= count;
        const px =
          x * (w + 92) -
          46 +
          Math.sin(t * (fast ? 1.6 : 0.6) + x * 43) * (fast ? 44 : 16);
        const py =
          ((y * (h + 10) + t * (fast ? 105 + 96 * z : 10 + 24 * z)) %
            (h + 10)) -
          5;
        ctx.globalAlpha = (0.14 + 0.48 * z) * (fast ? gust : 1);
        ctx.fillStyle = fast ? "#fff4df" : "#dbedff";
        ctx.beginPath();
        ctx.arc(px, py, 0.55 + z ** 4 * (fast ? 2.2 : 1.65), 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const resize = () => {
      cancelAnimationFrame(frame);
      last = 0;
      const scale = Math.min(devicePixelRatio, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.scale(scale, scale);
      draw(performance.now());
    };
    resize();
    window.addEventListener("resize", resize);
    reduce.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      reduce.removeEventListener("change", resize);
    };
  }, [storm]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 4,
        pointerEvents: "none",
      }}
    />
  );
}
