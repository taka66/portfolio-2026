// Coordinates match the 1536 × 1024 workbench. Only the moving light is
// rasterized here. The scene remains visible if the browser suspends canvas.
export function atmosphere(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const c = ctx,
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  let seed = 714;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const motes = Array.from({ length: 680 }, () => ({
    x: random(),
    y: random(),
    z: random(),
    a: random() * tau,
  }));
  const halo = document.createElement("canvas");
  halo.width = halo.height = 96;
  const brush = halo.getContext("2d")!;
  const grad = brush.createRadialGradient(48, 48, 0, 48, 48, 48);
  ["#fffcd8", "#ffc5639e", "#ff802c37", "#ff530000"].forEach((col, i) =>
    grad.addColorStop([0, 0.11, 0.38, 1][i], col),
  );
  brush.fillStyle = grad;
  brush.fillRect(0, 0, 96, 96);
  function glow(x: number, y: number, w: number, h: number, opacity: number) {
    c.globalAlpha = opacity;
    c.drawImage(halo, x - w, y - h, 2 * w, 2 * h);
  }
  function star(x: number, y: number, r: number, alpha: number) {
    glow(x, y, r * 2, r * 2, alpha);
    c.fillStyle = "#fff5ce";
    c.beginPath();
    c.moveTo(x, y - r);
    c.lineTo(x + 1.4, y - 1.4);
    c.lineTo(x + r, y);
    c.lineTo(x + 1.4, y + 1.4);
    c.lineTo(x, y + r);
    c.lineTo(x - 1.4, y + 1.4);
    c.lineTo(x - r, y);
    c.lineTo(x - 1.4, y - 1.4);
    c.fill();
  }
  // Turbulent rising heat, evaluated at low resolution then interpolated.
  const flame = document.createElement("canvas");
  flame.width = 112;
  flame.height = 88;
  const fire = flame.getContext("2d")!;
  const pixels = fire.createImageData(112, 88);
  function hearth(t: number) {
    const flicker = 0.82 + 0.1 * sin(10 * t) + 0.08 * sin(17 * t);
    for (let j = 0; j < 88; j++) {
      const h = 1 - j / 88,
        v = h * 12 - t * 5;
      const drift = sin(v) * h * 0.14 + 0.04 * cos(v * 2.6);
      for (let i = 0; i < 112; i++) {
        const x = i / 56 - 1 + drift;
        const heat =
          1 -
          Math.abs(x) ** 2 * 1.38 -
          h * 1.45 +
          (0.08 + 0.24 * h) *
            (sin(17 * x + sin(v)) +
              sin(x * 29 + v * 0.8) +
              0.6 * cos(47 * x - v * 1.6)) +
          0.07 * sin(9 * x + t * 7);
        const k = (j * 112 + i) * 4;
        pixels.data[k] = heat * 750;
        pixels.data[k + 1] = heat * 350 - 46;
        pixels.data[k + 2] = heat * 270 - 105;
        pixels.data[k + 3] = Math.min(214, heat * 690, (88 - j) * 21, j * 28);
      }
    }
    fire.putImageData(pixels, 0, 0);
    glow(1364, 549, 356, 310, 0.62 * flicker);
    glow(1365, 607, 217, 47, 0.53 * flicker);
    glow(1358, 911, 256, 68, 0.27 * flicker);
    c.globalAlpha = 0.95;
    c.drawImage(flame, 1237, 395, 249, 191);
    for (let i = 0; i < 32; i++) {
      const p = motes[i],
        u = (p.y + t * (0.46 + p.z * 0.35)) % 1;
      glow(
        1362 + (p.x - 0.5) * 178 + 12 * sin(t * 4 + p.a + u * 6),
        575 - 202 * u,
        3,
        9,
        (1 - u) * 0.9,
      );
    }
  }
  let request = 0,
    prev = -100,
    storm = -100,
    lit = true,
    music = false,
    lastStorm = 0,
    px = 0,
    py = 0,
    dx = 0,
    dy = 0;
  function paint(now: number) {
    if (!reduce.matches && !document.hidden)
      request = requestAnimationFrame(paint);
    if (now - prev < 32) return;
    prev = now;
    const t = reduce.matches ? 0 : now * 0.001;
    const age = t - storm,
      burst = reduce.matches ? 0 : Math.max(0, 1 - age / 4.6) ** 2;
    px += (dx - px) * 0.09;
    py += (dy - py) * 0.09;
    c.clearRect(0, 0, 1536, 1024);
    c.globalCompositeOperation = "lighter";
    if (lit) hearth(t);
    // Snow outside, behind the window mullions and horn.
    for (let i = 0; i < 93; i++) {
      const p = motes[i],
        x = 81 + p.x * 320 + 7 * sin(t + p.a),
        y = (p.y * 525 + t * (28 + p.z * 44)) % 525;
      if (
        y > 250 + Math.max(0, x - 265) * 0.7 ||
        [128, 204, 280, 341].some((m) => Math.abs(x - m) < 6)
      )
        continue;
      c.fillStyle = "#bfdeff";
      c.globalAlpha = 0.35 + p.z * 0.5;
      c.fillRect(x, y, 1 + p.z * 2, 2 + p.z * 2);
    }
    c.save();
    c.beginPath();
    c.arc(768, 367, 336, 0, tau);
    c.clip();
    c.beginPath();
    c.rect(400, 0, 750, 632);
    c.clip();
    // Helical paths, depth-dependent speed and focus inside the glass.
    for (let i = 0; i < motes.length; i++) {
      const p = motes[i];
      if (i > 135 && burst < 0.001) continue;
      const a =
        p.a +
        t * 0.23 +
        Math.min(1, age / 4.6) * (2 - Math.min(1, age / 4.6)) * tau * (1 + p.x);
      const depth = (1 + cos(a)) / 2;
      const y =
        30 +
        ((p.y * 650 + t * (14 + p.z * 50) + burst * (320 + p.x * 300)) % 650);
      const radius =
        Math.sqrt(Math.max(0, 331 ** 2 - (y - 367) ** 2)) * Math.sqrt(p.x);
      const x = 768 + sin(a) * radius + px * depth * 14;
      const size = (0.65 + p.z * 2.5) * (0.6 + depth);
      const alpha =
        (0.25 + 0.7 * depth) * (i > 135 ? Math.min(1, burst * 6) : 1);
      if (i % 9 === 0) glow(x, y, size * 4, size * 4, alpha);
      else {
        c.fillStyle = i % 4 ? "#e3efff" : "#ffdc82";
        c.globalAlpha = alpha;
        c.beginPath();
        c.arc(x, y, size * 0.66, 0, tau);
        c.fill();
      }
    }
    for (let i = 0; i < 64; i++) {
      const p = motes[i],
        q = p.y;
      const alpha = Math.max(0, sin(t * 2.2 + p.a)) ** 14;
      if (alpha > 0.02)
        star(776 + q * (p.x - 0.5) * 481, 122 + 385 * q, 7 + p.z * 17, alpha);
    }
    glow(780, 96, 155, 130, 0.44 + 0.23 * sin(t * 2.3) + burst * 0.3);
    glow(556 + px * 85, 132 + py * 72, 70, 114, 0.135);
    glow(1043 + px * 48, 469 + py * 68, 80, 167, 0.095);
    c.restore();
    if (music) {
      for (let i = 0; i < 6; i++) {
        const u = (i / 6 + t * 0.37) % 1;
        c.font = 25 + 15 * u + "px Georgia,serif";
        c.globalAlpha = sin(u * Math.PI);
        c.fillStyle = "#ffdb80";
        c.fillText(
          i % 2 ? "♪" : "♫",
          314 + 96 * u + 22 * sin(u * 8 + i),
          398 - 280 * u,
        );
      }
      glow(239 + 100 * cos(t * 3), 645 + 12 * sin(t * 3), 24, 6, 0.96);
    }
    star(1301, 682, 11, Math.max(0, cos(t * 1.7)) ** 9);
    c.globalAlpha = 1;
  }
  function refresh() {
    cancelAnimationFrame(request);
    prev = -100;
    if (!document.hidden) paint(performance.now());
  }
  const holder = canvas.parentElement!;
  function move(e: PointerEvent) {
    if (reduce.matches) return;
    const b = canvas.getBoundingClientRect();
    dx = (2 * (e.clientX - b.left)) / b.width - 1;
    dy = (2 * (e.clientY - b.top)) / b.height - 1;
  }
  function reset() {
    dx = dy = 0;
  }
  holder.addEventListener("pointermove", move);
  holder.addEventListener("pointerleave", reset);
  document.addEventListener("visibilitychange", refresh);
  reduce.addEventListener("change", refresh);
  return {
    update(fireOn: boolean, song: boolean, count: number) {
      lit = fireOn;
      music = song;
      if (count && count !== lastStorm) storm = performance.now() * 0.001;
      lastStorm = count;
      refresh();
    },
    destroy() {
      cancelAnimationFrame(request);
      holder.removeEventListener("pointermove", move);
      holder.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", refresh);
      reduce.removeEventListener("change", refresh);
    },
  };
}
