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
  // A rising flow field shears each tongue at a different speed. The
  // foreground logs occlude the roots, leaving the embers in the plate.
  const lattice = Float32Array.from(
    { length: 256 * 256 },
    () => random() * 2 - 1,
  );
  function noise(x: number, y: number) {
    const i = Math.floor(x),
      j = Math.floor(y);
    let a = x - i,
      b = y - j;
    a *= a * (3 - 2 * a);
    b *= b * (3 - 2 * b);
    const l = i & 255,
      r = (i + 1) & 255,
      v = (j & 255) << 8,
      w = ((j + 1) & 255) << 8;
    return (
      (lattice[v + l] * (1 - a) + lattice[v + r] * a) * (1 - b) +
      (lattice[w + l] * (1 - a) + lattice[w + r] * a) * b
    );
  }
  const W = 144,
    H = 112;
  const flame = document.createElement("canvas");
  flame.width = W;
  flame.height = H;
  const fire = flame.getContext("2d")!;
  const pixels = fire.createImageData(W, H);
  const fuel = Float32Array.from({ length: W }, (_, i) => {
    const x = i / W;
    return (
      0.45 +
      0.27 * Math.exp(-(((x - 0.32) * 11) ** 2)) +
      0.39 * Math.exp(-(((x - 0.55) * 10) ** 2)) +
      0.24 * Math.exp(-(((x - 0.76) * 14) ** 2))
    );
  });
  let warmth = 0.8;
  function hearth(t: number) {
    let energy = 0;
    const draft = noise(t * 0.77, 7) * 0.15;
    for (let j = 0; j < H; j++) {
      const h = 1 - j / H;
      const v = 3 * h - 2.5 * t;
      for (let i = 0; i < W; i++) {
        const u = i / W;
        const curl =
          noise(u * 4 + t * 0.22, v) * 0.11 +
          noise(u * 10, 2.25 * v + 24) * 0.038;
        const x = u + (draft + curl) * h + 0.017 * noise(18 * u, 4 * v);
        const plume =
          noise(x * 13 + curl, 1.24 * v) +
          noise(x * 27, 2.5 * v) * 0.46 +
          noise(x * 55, 5.1 * v) * 0.18;
        const edge = 2 * x - 1;
        const heat =
          fuel[Math.max(0, Math.min(W - 1, Math.floor(x * W)))] -
          0.78 * edge * edge -
          h * 1.18 +
          plume * 0.31 +
          0.09 * noise(8 * x, t * 3);
        const root =
          0.072 +
          0.16 * Math.max(0, 1 - Math.abs(u - 0.73) * 5) +
          0.06 * Math.max(0, 1 - Math.abs(u - 0.31) * 6) +
          0.018 * noise(u * 26, 0);
        const veil = Math.min(
          1,
          Math.max(0, (h - root) * 26),
          j / 12,
          i / 10,
          (W - i) / 10,
        );
        const k = (j * W + i) * 4;
        const a = Math.max(0, heat);
        pixels.data[k] = 255;
        pixels.data[k + 1] = Math.min(240, 33 + 365 * a);
        pixels.data[k + 2] = Math.max(0, (a - 0.29) * 315);
        pixels.data[k + 3] = veil * Math.min(236, a * 740);
        energy += veil * a;
      }
    }
    warmth = 0.79 * warmth + 0.21 * Math.min(1, energy / 680);
    fire.putImageData(pixels, 0, 0);
    glow(1366, 523, 293, 249, 0.48 * warmth);
    glow(1373, 553, 168, 78, 0.54 * warmth);
    c.globalAlpha = 0.92;
    c.drawImage(flame, 1233, 369, 260, 220);
    // Soft spill is tied to the area burning this frame, not a global blink.
    c.save();
    c.translate(1365, 485);
    c.scale(1, 0.82);
    const bounce = c.createRadialGradient(0, 0, 55, 0, 0, 242);
    bounce.addColorStop(0, "#ff682600");
    bounce.addColorStop(0.4, "#ff671c39");
    bounce.addColorStop(1, "#ed441000");
    c.globalAlpha = warmth;
    c.fillStyle = bounce;
    c.fillRect(-242, -242, 484, 484);
    c.restore();
    glow(1358, 617, 228, 26, 0.36 * warmth);
    glow(1417, 836, 188, 40, 0.22 * warmth);
    glow(1348, 910, 190, 63, 0.17 * warmth);
    for (let i = 0; i < 17; i++) {
      const p = motes[i],
        u = (p.y + t * (0.44 + 0.38 * p.z)) % 1;
      const x = 1365 + (p.x - 0.5) * 151 + 24 * noise(p.a, u * 2 + t);
      glow(x, 563 - u * 186, 2.7, 6 + p.z * 4, (1 - u) ** 2 * 0.86);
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
