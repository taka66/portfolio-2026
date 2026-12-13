let audio: AudioContext | undefined;
let enabled = false;
export function toggleSound() {
  if (enabled) {
    quiet();
    return false;
  }
  try {
    audio ??= new AudioContext();
    void audio.resume();
    enabled = true;
    play("glass");
    return true;
  } catch {
    return false;
  }
}
export function quiet() {
  enabled = false;
  void audio?.close();
  audio = undefined;
}
export function play(
  kind: "glass" | "join" | "draw" | "open" | "paper",
  index = 0,
) {
  const ctx = audio;
  if (!enabled || !ctx) return;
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
    src.start();
    return;
  }
  const notes = {
    glass: [[784, 880, 988, 1175, 1319][index % 5]],
    join: [659, 988],
    draw: [392, 494, 587, 784, 988, 1175, 1319, 1568],
    open: [784, 988, 1175, 1568],
  }[kind];
  const start = ctx.currentTime + (kind === "open" ? 0.93 : 0);
  notes.forEach((note, i) => {
    const at = start + i * (kind === "draw" ? 0.33 : 0.13);
    for (const partial of [1, 2.01, 3.98]) {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        duration = 1.25 / Math.sqrt(partial);
      osc.frequency.value = note * partial;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.046 / partial, at + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + duration + 0.02);
    }
  });
}
