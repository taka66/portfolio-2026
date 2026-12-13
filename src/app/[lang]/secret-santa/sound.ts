let audio: AudioContext | undefined;
let enabled = false;
let room: ConvolverNode | undefined;
function hall(ctx: AudioContext) {
  if (room) return room;
  const impulse = ctx.createBuffer(
    2,
    Math.round(ctx.sampleRate * 1.7),
    ctx.sampleRate,
  );
  for (let ch = 0; ch < 2; ch++) {
    const samples = impulse.getChannelData(ch);
    for (let i = 900; i < samples.length; i++)
      samples[i] =
        (Math.random() * 2 - 1) * Math.exp((-4 * i) / ctx.sampleRate);
  }
  room = ctx.createConvolver();
  room.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.28;
  room.connect(wet).connect(ctx.destination);
  return room;
}
function wake() {
  if (enabled && audio && audio.state !== "running" && !document.hidden)
    void audio.resume().catch(() => {});
}
export function toggleSound(onFailure?: () => void) {
  if (enabled) {
    quiet();
    return false;
  }
  try {
    audio ??= new AudioContext();
    const active = audio;
    enabled = true;
    const fail = () => {
      if (audio === active) {
        quiet();
        onFailure?.();
      }
    };
    const timer = setTimeout(() => {
      if (active.state !== "running") fail();
    }, 2500);
    void active
      .resume()
      .then(() => {
        if (active.state === "running") clearTimeout(timer);
        if (audio === active) play("glass");
      })
      .catch(fail);
    document.addEventListener("visibilitychange", wake);
    document.addEventListener("touchend", wake, true);
    document.addEventListener("click", wake, true);
    return true;
  } catch {
    quiet();
    return false;
  }
}
export function quiet() {
  enabled = false;
  document.removeEventListener("visibilitychange", wake);
  document.removeEventListener("touchend", wake, true);
  document.removeEventListener("click", wake, true);
  void audio?.close().catch(() => {});
  room = undefined;
  audio = undefined;
}
export function play(
  kind:
    | "start"
    | "unlock"
    | "near"
    | "throw"
    | "glass"
    | "join"
    | "draw"
    | "open"
    | "paper",
  index = 0,
) {
  const ctx = audio;
  if (!enabled || !ctx) return;
  if (kind === "start" || kind === "unlock") {
    const phrase =
      kind === "start" ? [60, 67, 72, 76] : [67, 71, 74, 79, 83, 86];
    phrase.forEach((n, i) => {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        at = ctx.currentTime + i * 0.076;
      osc.type = "triangle";
      osc.frequency.value = 440 * 2 ** ((n - 69) / 12);
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.11, at + 0.007);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        at + (i === phrase.length - 1 ? 0.55 : 0.18),
      );
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.6);
    });
    return;
  }
  if (kind === "near") {
    const tone = ctx.createOscillator(),
      gain = ctx.createGain(),
      at = ctx.currentTime;
    tone.frequency.setValueAtTime(1280, at);
    tone.frequency.exponentialRampToValueAtTime(410, at + 0.13);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.025, at + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
    tone.connect(gain).connect(ctx.destination);
    tone.start(at);
    tone.stop(at + 0.15);
    return;
  }
  if (kind === "throw") {
    const n = Math.ceil(ctx.sampleRate * 0.145);
    const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let low = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      low += (Math.random() * 2 - 1 - low) * (0.65 - 0.58 * t);
      data[i] =
        (0.21 * low + 0.09 * Math.sin(2 * Math.PI * (48 * t - 20 * t * t))) *
        Math.min(1, t * 30) *
        (1 - t) ** 2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = index ? 0.86 : 1.08;
    src.connect(ctx.destination);
    src.start();
    return;
  }
  if (kind === "paper") {
    const count = Math.floor(ctx.sampleRate * 0.44),
      buf = ctx.createBuffer(1, count, ctx.sampleRate),
      samples = buf.getChannelData(0);
    for (let i = 0; i < count; i++) {
      const t = i / ctx.sampleRate;
      samples[i] =
        (Math.random() - 0.5) *
        (0.14 * Math.exp(-90 * t) +
          0.06 * Math.exp(-65 * Math.abs(t - 0.075)) +
          0.023 * Math.sin((Math.PI * i) / count) ** 2);
    }
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2240;
    src.buffer = buf;
    src.connect(filter).connect(ctx.destination);
    filter.connect(hall(ctx));
    src.start();
    return;
  }
  const notes = {
    glass: [[587.33, 659.26, 739.99, 880, 987.77][index % 5]],
    join: [440, 659, 880],
    draw: [293.66, 370, 440, 554, 659, 740, 880, 1108, 1318, 1175],
    open: [440, 554, 659, 880, 1175],
  }[kind];
  const start = ctx.currentTime + (kind === "open" ? 0.93 : 0);
  notes.forEach((note, i) => {
    const at = start + i * (kind === "draw" ? 0.33 : 0.13);
    const pan = ctx.createStereoPanner();
    pan.pan.value = (i % 2 ? 1 : -1) * 0.19;
    pan.connect(ctx.destination);
    pan.connect(hall(ctx));
    for (const partial of [1, 1.002, 2.005, 3.01, 5.41]) {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        duration = 2.8 / partial ** 0.86;
      osc.frequency.value = note * partial;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(
        partial === 1
          ? 0.032
          : partial === 1.002
            ? 0.013
            : 0.036 / partial ** 1.85,
        at + 0.012,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      osc.connect(gain).connect(pan);
      osc.start(at);
      osc.stop(at + duration + 0.02);
    }
  });
}

// Low glowing coals with short, independent crackles. The loop is only
// connected while the fireplace is visible and effects have been enabled.
export function fireplace() {
  const ctx = audio;
  if (!enabled || !ctx) return;
  const b = ctx.createBuffer(2, ctx.sampleRate * 9, ctx.sampleRate);
  for (let side = 0; side < 2; side++) {
    const channel = b.getChannelData(side);
    let ember = 0,
      crackle = 0;
    for (let i = 0; i < channel.length; i++) {
      const noise = Math.random() * 2 - 1;
      ember = ember * 0.973 + noise * 0.027;
      if (Math.random() < 3 / ctx.sampleRate)
        crackle = 0.09 + Math.random() * 0.3;
      crackle *= 0.994;
      channel[i] =
        (ember + noise * crackle) *
        Math.min(1, i / 1600, (channel.length - i) / 1600);
    }
  }
  const source = ctx.createBufferSource(),
    gain = ctx.createGain();
  source.buffer = b;
  source.loop = true;
  gain.gain.value = 0.13;
  source.connect(gain).connect(ctx.destination);
  source.start();
  return () => {
    if (ctx.state === "closed") return;
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
    source.stop(ctx.currentTime + 0.25);
  };
}
