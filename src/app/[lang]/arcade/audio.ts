import type { Sound } from "./game";
export class Mixer {
  ctx?: AudioContext;
  enabled = false;
  last = new Map<string, number>();
  beat = -1;
  streak = 0;
  reward(index: number, last: boolean) {
    const f = [523, 659, 784, 1046, 1318][index];
    this.note(f, 0.32, 0.09, "triangle");
    this.note(f * 2, 0.24, 0.035, "sine", 0.025);
    if (last)
      for (const n of [523, 659, 784, 1046])
        this.note(n, 0.7, 0.045, "sine", 0.11);
  }
  toggle(on: boolean) {
    this.enabled = on;
    if (on && window.AudioContext) {
      this.ctx ??= new AudioContext();
      void this.ctx.resume().catch(() => {});
    } else if (this.ctx) void this.ctx.suspend();
  }
  note(
    f: number,
    len: number,
    volume: number,
    type: OscillatorType = "sine",
    delay = 0,
    end = f,
  ) {
    const c = this.ctx;
    if (!this.enabled || !c) return;
    const o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + delay;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(end, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + len);
  }
  fx = (id: Sound) => {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    if (t - (this.last.get(id) ?? -1) < 0.065) return;
    if (id === "xp")
      this.streak =
        t - (this.last.get(id) ?? -1) < 0.32 ? Math.min(7, this.streak + 1) : 0;
    this.last.set(id, t);
    if (id === "bass") {
      this.note(190, 0.4, 0.18, "sine", 0, 42);
      this.note(440, 0.21, 0.045, "triangle", 0.06, 110);
    }
    if (id === "glass" || id === "hit") {
      this.note(1760, 0.1, 0.05, "triangle", 0, 900);
      this.note(2820, 0.15, 0.026, "sine", 0.025, 1800);
    }
    if (id === "zing")
      for (let i = 0; i < 3; i++)
        this.note(
          660 + i * 220,
          0.12,
          0.045,
          "sine",
          i * 0.048,
          1320 + i * 220,
        );
    if (id === "pop") {
      this.note(280, 0.12, 0.1, "triangle", 0, 65);
      for (let i = 0; i < 5; i++)
        this.note(950 + i * 530, 0.14, 0.018, "triangle", i * 0.04, 400);
    }
    if (id === "xp") {
      const f = [660, 784, 880, 988, 1175, 1320, 1568, 1760][this.streak];
      this.note(f, 0.13, 0.036, "sine", 0, f * 1.25);
    }
    if (id === "hurt" || id === "boss")
      this.note(170, 0.32, 0.11, "sawtooth", 0, 43);
    if (id === "throw") this.note(480, 0.13, 0.05, "triangle", 0, 108);
    if (id === "level" || id === "fever" || id === "bell")
      [440, 554, 659, 988, 1320].forEach((f, i) =>
        this.note(f, 0.34, 0.06, "sine", i * 0.06),
      );
  };
  music(time: number, fever: boolean) {
    const n = Math.floor(time * 8);
    if (n === this.beat || !this.enabled) return;
    this.beat = n;
    const root = [55, 73.42, 65.41, 82.41][Math.floor(n / 16) % 4];
    if ([0, 3, 6, 10, 12, 15].includes(n % 16))
      this.note(root * (n % 4 ? 2 : 1), 0.32, 0.11, "triangle");
    if (n % 4 === 0) this.note(132, 0.19, 0.12, "sine", 0, 40);
    if (n % 4 === 2) this.note(5500, 0.04, 0.012, "square", 0, 2400);
    if ([2, 7, 10].includes(n % 16))
      for (const f of [4, 4.75, 6, 7]) this.note(root * f, 0.38, 0.027);
    if (fever && n % 2 === 0)
      this.note(root * [8, 12, 16, 14][(n / 2) % 4], 0.14, 0.023, "square");
  }
}
