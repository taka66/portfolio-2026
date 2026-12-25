import { lead } from "./story";
import { superRecipe } from "./ultimate";
import { BattleLoop } from "./battleLoop";
import type { Shift, Sound } from "./game";
const tracks = {
  lounge: {
    bpm: 112,
    roots: [45, 38, 43, 40],
    lead: [12, 0, 15, 19, 0, 22, 19, 0, 14, 0, 12, 0, 19, 15, 0, 10],
  },
  alley: {
    bpm: 128,
    roots: [38, 41, 43, 36],
    lead: [19, 12, 0, 15, 17, 0, 15, 12, 0, 22, 19, 0, 17, 15, 12, 0],
  },
  rush: {
    bpm: 144,
    roots: [40, 43, 45, 38],
    lead: [12, 19, 24, 0, 22, 19, 15, 0, 12, 15, 19, 22, 24, 19, 0, 15],
  },
  boss: {
    bpm: 156,
    roots: [38, 39, 38, 33],
    lead: [12, 12, 0, 13, 19, 0, 18, 13, 12, 0, 24, 19, 18, 13, 0, 7],
  },
} as const;
const hz = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12);
export function isRewardScreen(mode: string) {
  return mode === "booking" || mode === "pick" || mode === "loot";
}
export class Mixer {
  private rewardClock?: number;
  private ducked = false;
  ctx?: AudioContext;
  enabled = false;
  last = new Map<string, number>();
  beats = 0;
  beat = -1;
  track = "";
  started = 0;
  streak = 0;
  intensity = 0;
  private readonly loops = {
    kai: new BattleLoop("kai-heat", 100),
    denim: new BattleLoop("kai-thorn", 120),
    tomoBoss: new BattleLoop("SIGNAL-alt", 125),
    tomo: new BattleLoop("tomo-signal-inst", 128),
    fuji: new BattleLoop("fuji-band", (96 * 60) / 44.017583),
    shorts: new BattleLoop("fuji-hiphop", (64 * 60) / 40.942583),
    ten: new BattleLoop("ten", 102.69),
    mura: new BattleLoop("mura", 88),
    naoto: new BattleLoop("naoto", 212.4),
    chi: new BattleLoop("chi", 122.22),
    ping: new BattleLoop("ping", 196.16),
    asa: new BattleLoop("asa", 106.44),
    kawa: new BattleLoop("kawa", 130.26),
    manager: new BattleLoop("mune", 160),
    staff: new BattleLoop("megu", 100),
    dj: new BattleLoop("tai", 144),
    boss: new BattleLoop("boss", 156.9),
    alley: new BattleLoop("alley", 128.25),
    rush: new BattleLoop("fever", 144),
  };
  private readonly supers = {
    tomo: new BattleLoop("tomo-velvet", 90),
    kai: new BattleLoop("kai-thorn", this.loops.denim.bpm),
    denim: new BattleLoop("kai-heat", this.loops.kai.bpm),
    fuji: new BattleLoop("fuji-hiphop", this.loops.shorts.bpm),
    shorts: new BattleLoop("fuji-band", this.loops.fuji.bpm),
    mura: new BattleLoop("mura-super", 96),
    naoto: new BattleLoop("naoto-super", 231.57),
    chi: new BattleLoop("chi-super", 124),
    ten: new BattleLoop("ten-super", 120),
    asa: new BattleLoop("asa-super", 120.67),
    kawa: new BattleLoop("kawa-super", 135.14),
    manager: new BattleLoop("mune-super", this.loops.manager.bpm),
    staff: new BattleLoop("megu-super", this.loops.staff.bpm),
    dj: new BattleLoop("tai-super", this.loops.dj.bpm),
  };
  private cue?: BattleLoop;
  private superStarted = -Infinity;
  private cueFinished = false;
  private endCue(immediate = false) {
    this.cue?.stop(true, immediate);
    this.cue = undefined;
  }
  private active?: BattleLoop;
  stopBattle(reset = false, immediate = false) {
    this.rewardClock = undefined;
    this.ducked = false;
    this.endCue(immediate);
    if (reset) {
      this.superStarted = -Infinity;
      this.cueFinished = false;
    }
    this.superStep = -1;
    for (const loop of Object.values(this.loops)) loop.stop(reset, immediate);
    if (this.active && Object.values(this.supers).includes(this.active)) this.active.stop(reset, immediate);
    this.active = undefined;
  }
  private holdUntil = 0;
  private lastTime = -1;
  private pitchStep = 0;
  private theme?: HTMLAudioElement;
  private loopSource?: AudioBufferSourceNode;
  private openingLoad?: AbortController;
  onBlocked?: (blocked: boolean) => void;
  private tryTheme(theme: HTMLAudioElement) {
    void theme
      .play()
      .then(() => {
        if (this.theme === theme) this.onBlocked?.(false);
      })
      .catch((error) => {
        if (this.theme === theme && error?.name === "NotAllowedError")
          this.onBlocked?.(true);
      });
  }
  wake = () => {
    if (!this.enabled || document.hidden) return;
    const c = this.ctx;
    if (c && c.state !== "running") this.resumeAudio(c);
    if (this.theme?.paused) this.tryTheme(this.theme);
  };
  private resumeAudio(ctx: AudioContext) {
    void ctx
      .resume()
      .then(() => {
        if (this.ctx === ctx && ctx.state === "running" && !this.theme)
          this.onBlocked?.(false);
      })
      .catch(() => {});
  }
  private context() {
    if (
      (!this.ctx || this.ctx.state === "closed") &&
      typeof window !== "undefined" &&
      window.AudioContext
    ) {
      try {
        this.ctx = new window.AudioContext();
      } catch {
        return;
      }
    }
    return this.ctx;
  }
  battle() {
    if (!this.enabled) return;
    if (!this.theme || this.ctx?.state === "running") this.endOpening();
  }
  opening() {
    if (!this.enabled || this.loopSource || this.openingLoad) return;
    // Queue the loop on the audio clock even before the first gesture.
    const ctx = this.context();
    if (!ctx?.decodeAudioData || this.theme) {
      this.mediaOpening();
      return;
    }
    this.onBlocked?.(ctx.state !== "running");
    if (ctx.state === "suspended") this.resumeAudio(ctx);
    const request = new AbortController();
    this.openingLoad = request;
    void fetch("/arcade/lounge.mp3", { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw Error("Opening unavailable");
        return response.arrayBuffer();
      })
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => {
        if (request.signal.aborted) return;
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        gain.gain.value = 0.72;
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain).connect(ctx.destination);
        source.onended = () => {
          source.disconnect();
          gain.disconnect();
        };
        source.start();
        this.loopSource = source;
      })
      .catch(() => {
        if (!request.signal.aborted) this.mediaOpening();
      })
      .finally(() => {
        if (this.openingLoad === request) this.openingLoad = undefined;
      });
  }
  private mediaOpening() {
    if (this.theme) {
      if (this.theme.paused) this.tryTheme(this.theme);
      return;
    }
    const theme = new Audio("/arcade/lounge.mp3");
    this.theme = theme;
    theme.loop = true;
    theme.volume = 0.72;
    this.tryTheme(theme);
  }
  endOpening() {
    this.openingLoad?.abort();
    this.openingLoad = undefined;
    this.loopSource?.stop();
    this.loopSource = undefined;
    this.theme?.pause();
    this.theme = undefined;
  }
  private fanfare?: AudioBuffer;
  private loading = false;
  private release?: () => void;
  private warmup(c: AudioContext) {
    if (this.loading || this.fanfare) return;
    this.loading = true;
    void fetch("/arcade/royal.mp3")
      .then((r) => {
        if (!r.ok) throw Error("Fanfare unavailable");
        return r.arrayBuffer();
      })
      .then((data) => c.decodeAudioData(data))
      .then((buffer) => {
        this.fanfare = buffer;
      })
      .catch(() => {
        /* Use the live synth if decoding or loading failed. */
      })
      .finally(() => {
        this.loading = false;
      });
  }
  playRoyal() {
    const c = this.ctx;
    if (!this.enabled || !c || !this.fanfare || c.state !== "running") return;
    this.release?.();
    const source = c.createBufferSource(),
      volume = c.createGain();
    source.buffer = this.fanfare;
    volume.gain.value = 0.62;
    source.connect(volume).connect(c.destination);
    const release = () => {
      if (this.release !== release) return;
      this.release = undefined;
      const now = c.currentTime;
      const fade = this.enabled ? 0.28 : 0;
      volume.gain.setValueAtTime(0.62, now);
      volume.gain.linearRampToValueAtTime(0, now + fade);
      source.stop(now + fade);
    };
    this.release = release;
    source.onended = () => {
      if (this.release === release) this.release = undefined;
      source.disconnect();
      volume.disconnect();
    };
    source.start();
    return release;
  }
  royal(step: number) {
    if (step < 6) {
      this.note(hz(48 + step * 3), 0.095, 0.065, "triangle", 0, 100);
      this.note(1600, 0.04, 0.018, "square", 0, 330);
    } else if (step === 6) {
      this.note(210, 0.42, 0.14, "sine", 0, 44);
      [55, 62, 67, 71, 74].forEach((n, i) =>
        this.note(hz(n), 0.23, 0.052, "triangle", i * 0.038),
      );
    } else if (step === 7) {
      this.note(220, 0.26, 0.055, "triangle", 0, 880);
    } else {
      this.note(146, 0.6, 0.14, "sine", 0, 38);
      [60, 64, 67, 71, 74, 79, 84].forEach((n, i) => {
        this.note(hz(n), 0.65, 0.044, "triangle", i * 0.05);
        this.note(hz(n + 12), 0.34, 0.014, "square", 0.08 + i * 0.05);
      });
    }
  }
  reward(index: number, last: boolean) {
    const f = [523, 659, 784, 1046, 1318, 1568, 2093][Math.min(6, index)];
    this.note(f, 0.32, 0.09, "triangle");
    this.note(f * 2, 0.24, 0.035, "sine", 0.025);
    if (last)
      for (const n of [523, 659, 784, 1046])
        this.note(n, 0.7, 0.045, "sine", 0.11);
  }
  toggle(on: boolean) {
    if (!on) {
      this.stopBattle(false, true);
      this.endOpening();
    }
    this.enabled = on;
    if (on && window.AudioContext) {
      try {
        const session = (
          window.navigator as
            (Navigator & { audioSession?: { type: string } }) | undefined
        )?.audioSession;
        if (session) session.type = "playback";
      } catch {
        /* Optional on WebKit */
      }
      if (!this.context() || !this.ctx) return;
      if (this.ctx.createBuffer) {
        const unlock = this.ctx.createBufferSource();
        unlock.buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        unlock.connect(this.ctx.destination);
        unlock.start();
      }
      this.warmup(this.ctx);
      this.resumeAudio(this.ctx);
    } else if (this.ctx) {
      this.release?.();
      void this.ctx.suspend();
    }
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
    if (!this.enabled || !c || c.state !== "running") return;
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
    if (id === "set" || id === "hut") {
      // Never queue delayed calls or send them to a remote speech service.
      const synth = typeof window !== "undefined" && window.speechSynthesis;
      if (synth && !synth.speaking && !synth.pending && !synth.paused &&
          typeof SpeechSynthesisUtterance !== "undefined") {
        const voice = synth.getVoices().find(v => v.localService && /^en-US/i.test(v.lang));
        if (voice) {
          const call = new SpeechSynthesisUtterance(id === "set" ? "Set!" : "Hut!");
          call.voice = voice;
          call.lang = voice.lang;
          call.rate = 1.25;
          call.pitch = 0.88;
          call.volume = 0.65;
          synth.speak(call);
        }
      }
      this.note(id === "set" ? 580 : 220, 0.13, 0.055, "triangle", 0, 95);
      return;
    }
    if (id === "ping") {
      this.note(1150, 0.065, 0.06, "sine", 0, 750);
      return;
    }
    if (id === "asaBass") {
      this.note(hz(40), 0.26, 0.085, "triangle");
      this.note(hz(47), 0.12, 0.045, "triangle", 0.15);
      return;
    }
    if (id === "asaDrum") {
      this.note(165, 0.14, 0.11, "sine", 0, 46);
      this.note(1540, 0.042, 0.013, "square", 0.15, 830);
      return;
    }
    if (id === "asaKeys") {
      [67, 71, 76].forEach((n, i) =>
        this.note(hz(n), 0.31, 0.023, "sine", i * 0.036),
      );
      return;
    }
    if (id === "kawaVocal") {
      // A rising vocal-like lead over the E power chord.
      this.note(hz(59), 0.32, 0.06, "triangle", 0, hz(64));
      this.note(hz(71), 0.26, 0.018, "sine", 0, hz(76));
      this.note(hz(64), 0.27, 0.045, "triangle", 0.27, hz(62));
      return;
    }
    if (id === "electric") {
      [52, 59, 64].forEach((n, i) =>
        this.note(hz(n), 0.13, 0.025, "sawtooth", i * 0.037),
      );
      return;
    }
    if (id === "strum" || id === "oldies") {
      const song = id === "oldies";
      (song ? [69, 72, 71, 67, 64] : [45, 52, 57, 60, 64, 69]).forEach((n, i) =>
        this.note(
          hz(n),
          song ? 0.24 : 0.38,
          song ? 0.055 : 0.035,
          "triangle",
          i * (song ? 0.135 : 0.021),
        ),
      );
      return;
    }
    if (id === "mvRhythm" || id === "mvLead" || id === "mvEnd") {
      const chord =
        id === "mvEnd"
          ? [45, 52, 57, 64, 69]
          : id === "mvLead"
            ? [64, 69, 72]
            : [45, 52, 60];
      chord.forEach((n, i) =>
        this.note(
          hz(n),
          id === "mvEnd" ? 0.44 : 0.22,
          0.045,
          "triangle",
          i * 0.022,
        ),
      );
      this.note(125, 0.13, 0.075, "sine", 0, 42);
      return;
    }
    if (id === "shriek") {
      for (const h of [1, 2, 3]) {
        this.note(370 * h, 0.14, 0.053 / h, "sine", 0, 960 * h);
        this.note(960 * h, 0.38, 0.055 / h, "sine", 0.12, 580 * h);
      }
      return;
    }
    if (id === "drumTom" || id === "drumCrash") {
      const crash = id === "drumCrash";
      this.note(crash ? 152 : 228, 0.24, 0.11, "sine", 0, crash ? 42 : 83);
      this.note(620, 0.04, 0.034, "triangle", 0, 180);
      if (crash)
        for (const f of [2111, 3181, 4591, 5347])
          this.note(f, 0.38, 0.012, "square", 0, f * 0.92);
      return;
    }
    if (id === "slap" || id === "slapEnd") {
      const f = id === "slap" ? 82.41 : 55;
      this.note(f * 1.3, 0.23, 0.12, "triangle", 0, f);
      this.note(f * 5, 0.055, 0.04, "sawtooth", 0, f * 2);
      return;
    }
    if (id === "phone") {
      for (const t of [0, 0.09, 0.32, 0.41])
        for (const f of [740, 988]) this.note(f, 0.08, 0.03, "triangle", t);
      return;
    }
    if (id === "crazy" || id === "checkout") {
      const all = id === "checkout";
      this.note(156, 0.4, 0.14, "sine", 0, 38);
      const chord = all ? [48, 55, 60, 64, 67, 72, 79, 84] : [48, 55, 60, 67];
      chord.forEach((n, i) =>
        this.note(hz(n), 0.28, 0.045, "triangle", 0.075 * i),
      );
      if (all)
        for (const t of [0.55, 0.63]) this.note(1976, 0.24, 0.04, "sine", t);
      return;
    }
    if (id === "stir") {
      for (let i = 0; i < 6; i++)
        this.note(880 + i * 95, 0.07, 0.023, "sine", i * 0.075, 1400 + i * 80);
      this.note(105, 0.65, 0.045, "triangle", 0, 390);
      return;
    }
    if (id === "burst" || id === "smash" || id === "jackpot") {
      const tier = id === "burst" ? 0 : id === "smash" ? 1 : 2;
      this.note(188 + 35 * tier, 0.26, 0.105, "sine", 0, 43);
      for (const [i, n] of [60, 67, 72, 76, 79, 84]
        .slice(0, 2 + tier * 2)
        .entries()) {
        this.note(hz(n), 0.19, 0.042, "triangle", i * 0.042);
      }
      return;
    }
    if (id === "cheers") {
      [60, 67, 72, 76, 79, 84].forEach((n, i) =>
        this.note(hz(n), 0.28, 0.065, "triangle", i * 0.066),
      );
      this.note(130, 0.38, 0.12, "sine", 0, 48);
      return;
    }
    if (id === "rank" || id === "top" || id === "mix") {
      const notes =
        id === "mix"
          ? [67, 71, 74, 79, 83]
          : id === "top"
            ? [76, 79, 83, 88]
            : [72, 79];
      notes.forEach((n, i) =>
        this.note(hz(n), 0.16, 0.044, "triangle", i * 0.057),
      );
      return;
    }
    if (id === "stop") this.note(480, 0.74, 0.1, "triangle", 0, 38);
    if (id === "crit") {
      this.note(740, 0.09, 0.038, "square", 0, 140);
      this.note(1480, 0.15, 0.04, "triangle", 0.018, 2220);
    }
    if (id === "engine") {
      this.note(58, 0.32, 0.065, "triangle", 0, 165);
      this.note(90, 0.5, 0.05, "triangle", 0.25, 230);
    }
    if (id === "bass") {
      this.note(190, 0.4, 0.18, "sine", 0, 42);
      this.note(440, 0.21, 0.045, "triangle", 0.06, 110);
    }
    if (id === "hit") this.note(310, 0.08, 0.052, "triangle", 0, 90);
    if (id === "regularKO") {
      [76, 83, 88].forEach((n,i)=>this.note(hz(n), 0.15, 0.045, "triangle", i*0.052));
    }
    if (id === "glass") {
      const f = hz([72, 74, 76, 79, 81, 84, 86, 88][this.pitchStep]);
      this.note(f, 0.115, 0.046, "triangle");
      this.note(f * 2.02, 0.145, 0.019, "sine", 0.016);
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
    if (id === "shotgun") {
      this.note(220, 0.16, 0.12, "triangle", 0, 40);
      this.note(1100, 0.065, 0.036, "sawtooth", 0, 63);
      this.note(870, 0.04, 0.025, "square", 0.2, 350);
      this.note(530, 0.035, 0.02, "square", 0.29, 880);
      return;
    }
    if (id === "throw") this.note(480, 0.13, 0.05, "triangle", 0, 108);
    if (id === "level" || id === "fever" || id === "bell")
      [440, 554, 659, 988, 1320].forEach((f, i) =>
        this.note(f, 0.34, 0.06, "sine", i * 0.06),
      );
  };
  private superStep = -1;
  // 120 BPM. The first two beats introduce the cut-in, then ten attack beats.
  private playSuper(s: Shift, age: number) {
    const step = Math.floor(age * 8);
    if (this.superStep === step) return;
    this.superStep = step;
    const i = step % 16;
    if (s.isDj && step < 8) return;
    if (step % 4 === 0) this.note(168, 0.2, 0.13, "sine", 0, 42);
    if (step % 2 === 0) this.note(5200, 0.042, 0.014, "square", 0, 2100);
    if (s.isStaff) {
      const pitch = [76, 0, 79, 81, 0, 79, 0, 76, 74, 0, 76, 0, 71, 74, 0, 79][
        i
      ];
      if (pitch) this.note(hz(pitch), 0.15, 0.068, "square", 0, hz(pitch - 1));
      if (i % 4 === 0) this.note(hz(i < 8 ? 40 : 43), 0.2, 0.1, "triangle");
    } else if (s.isDj) {
      const root = [38, 34, 41, 36][Math.floor((step - 8) / 8) % 4];
      if (i % 4 === 2) {
        this.note(hz(root), 0.22, 0.115, "triangle");
        this.note(hz(root + 12), 0.17, 0.046, "sawtooth");
      }
      if (i % 4 === 0)
        this.note(hz(root + 24), 0.19, 0.06, "square", 0, hz(root + 31));
    } else {
      const pitch = [
        38, 0, 50, 36, 38, 0, 45, 48, 50, 0, 38, 0, 41, 43, 45, 36,
      ][i];
      if (pitch) {
        this.note(hz(pitch), 0.17, 0.14, "triangle", 0, hz(pitch - 1));
        this.note(hz(pitch + 12), 0.068, 0.04, "square");
      }
    }
  }
  beatPhase() {
    if (!this.enabled || this.ctx?.state !== "running") return;
    return (this.cue ?? this.active)?.phase();
  }
  music(s: Shift) {
    const reward = isRewardScreen(s.mode);
    if (!reward && s.mode !== "play") return this.stopBattle();
    this.battle();
    const previousIntensity = this.intensity;
    if (s.time < this.lastTime) {
      this.stopBattle(true);
      this.holdUntil = 0;
      this.intensity = 0;
      this.track = "";
    }
    this.lastTime = s.time;
    this.pitchStep = Math.min(7, Math.floor(s.chain / 5));
    const move = s.spotlight.superMove;
    const leadId = lead(s);
    const hero = leadId === "rio" ? "kawa" : leadId === "nana" ? "dj" : leadId === "kai" && s.izakaya ? "denim"
      : leadId === "fuji" && s.fuji.shorts ? "shorts" : leadId;
    const ctx =
      this.enabled && this.ctx?.state === "running" ? this.ctx : undefined;
    // SIGNAL stays on until closing, even after the encore is defeated.
    const tomoBattle = !!s.tomo && !s.endless;
    const boss = tomoBattle || (!!s.finale && s.finale.hp > 0);
    if (ctx && s.floor.club && s.time >= s.finaleAt - 10 && !s.finale)
      this.loops.tomoBoss.preload(ctx);
    const recipe = superRecipe(s);
    const superHero = hero === "ping" ? "asa" : hero;
    const cue = this.supers[superHero];
    if (ctx && (s.upgrades[recipe.base] || s.upgrades[recipe.partner]))
      cue.preload(ctx);
    // Ping and Asa can trigger another super before the 16-second duet ends.
    // A new attack needs its own playback even if it uses the same recording.
    if (move.started !== this.superStarted) {
      this.endCue();
      this.superStarted = move.started;
      this.superStep = -1;
      this.cueFinished = false;
    }
    // The audio clock can outrun the game during long frames or hit stops.
    // Once the recording ends, resume the main loop for the rest of this move.
    if (this.cue && this.cue.phase() === undefined) this.cueFinished = true;
    // The duet continues under normal play after the six-second attack.
    const playingSuper = superHero === "asa" ? move.age(s.time) < 16 : move.live(s.time);
    // Keep the vocal continuous through character specials in Tomo’s fight.
    if (!tomoBattle && !reward && playingSuper && !this.cueFinished && !s.intro && !s.staff.remaining) {
      if (this.active) {
        this.active.stop(false, false, 0.09);
        this.active = undefined;
      }
      // Seek from the game clock after a pause. Keep the synth for the entire
      // phrase if its recording was not ready at the first beat.
      if (
        ctx &&
        this.superStep < 0 &&
        cue.play(ctx, 3, 0.024, move.age(s.time))
      ) {
        this.cue = cue;
      } else if (!this.cue) this.playSuper(s, move.age(s.time));
      this.beats = (move.age(s.time) * (this.cue?.bpm ?? 120)) / 60;
      return;
    }
    this.endCue();
    this.superStep = -1;
    const pressure = Math.max(s.chain, s.guests.length * 0.6);
    const target =
      s.fever || s.night.beats || pressure >= 40
        ? 3
        : pressure >= 20
          ? 2
          : pressure >= 6
            ? 1
            : 0;
    if (target >= this.intensity) {
      this.intensity = target;
      this.holdUntil = s.time + 2;
    } else if (s.time >= this.holdUntil) {
      this.intensity--;
      this.holdUntil = s.time + 1;
    }
    // FEVER raises intensity on the playing loop without interrupting the song.
    const key = boss
      ? "boss"
      : (s.isDj && s.spotlight.active) || s.lastRound
        ? "rush"
        : s.street && hero !== "denim" && hero !== "tomo"
            ? "alley"
            : "lounge";
    const guestSong = s.floor.club && !boss ? s.spotlight.karaoke.song(s.time) : undefined;
    const loop = guestSong ? this.supers[guestSong] : this.loops[tomoBattle ? "tomoBoss" : key === "lounge" ? hero : key];
    if (this.track !== key || s.time < this.started) {
      this.track = key;
      this.started = s.time;
      this.beats = 0;
      this.beat = -1;
    }
    const crossfade =
      this.active &&
      this.active !== loop &&
      key !== "boss" &&
      this.active !== this.loops.boss &&
      this.active !== this.loops.tomoBoss;
    // Keep the current song playing until the next recording is decoded.
    // If a download fails, fall through to the existing synth fallback.
    if (ctx && crossfade && !s.intro && this.active?.phase() !== undefined) {
      loop.preload(ctx);
      if (loop.pending) {
        this.beats = this.active.playbackBeats();
        return;
      }
    }
    if (this.active !== loop) {
      this.active?.stop(
        this.active === this.loops.rush,
        false,
        crossfade ? 0.42 : undefined,
      );
      this.active = loop;
    }
    const holdMusic = s.intro > 0 && !(tomoBattle && s.tomo?.encore);
    if (!ctx || holdMusic) {
      loop.stop();
      if (ctx) loop.preload(ctx);
    }
    const recorded =
      ctx &&
      !holdMusic &&
      loop.play(ctx, this.intensity, crossfade ? 0.42 : undefined)
        ? loop
        : undefined;
    // Allow the royal sting to sit above the track without pausing its playhead.
    const duck = reward && !!this.release;
    if (
      recorded &&
      (previousIntensity !== this.intensity || this.ducked !== duck)
    )
      recorded.level(this.intensity, duck ? 0.48 : 1);
    this.ducked = !!recorded && duck;
    // Keep synth time moving even while the simulation is frozen for a choice.
    if (this.rewardClock !== undefined && ctx)
      this.started -= Math.max(0, ctx.currentTime - this.rewardClock);
    this.rewardClock = reward ? ctx?.currentTime : undefined;
    if (holdMusic) {
      if (this.beat !== -2) {
        this.beat = -2;
        [38, 45, 50, 51, 50].forEach((pitch, i) =>
          this.note(hz(pitch), 0.48, 0.085, "triangle", i * 0.16),
        );
      }
      return;
    }
    // Warm the final stretch and Tai’s spotlight track.
    if (recorded && ctx && key !== "boss" && key !== "rush")
      this.loops.rush.preload(ctx);
    const song = tracks[key];
    this.beats =
      recorded?.playbackBeats() ?? ((s.time - this.started) * song.bpm) / 60;
    if (recorded) return;
    const n = Math.floor(this.beats * 4);
    if (n === this.beat) return;
    this.beat = n;
    const step = n % 16,
      bar = Math.floor(n / 16),
      root = song.roots[bar % 4];
    // Add voices on the current pulse without restarting the phrase.
    if (this.intensity >= 1 && step % 4 === 3)
      this.note(3900, 0.045, 0.009, "square", 0, 1300);
    if (this.intensity >= 2 && [2, 6, 10, 14].includes(step)) {
      this.note(hz(root + 7), 0.12, 0.043, "triangle");
      this.note(hz(root + 19), 0.09, 0.016, "square", 0.018);
    }
    if (this.intensity >= 3 && step % 2 === 1) {
      const pitch =
        root + [24, 31, 36, 39, 43, 39, 36, 31][Math.floor(step / 2)];
      this.note(hz(pitch), 0.13, 0.03, "triangle");
      if (step === 15) this.note(180, 0.15, 0.07, "sine", 0, 55);
    }
    if (s.floor.percent >= 25 && step % 4 === 3)
      this.note(3100, 0.06, 0.012, "square", 0, 880);
    if (s.floor.percent >= 75 && step % 4 === 1)
      this.note(hz(root + 31), 0.11, 0.021, "triangle");
    const intense = key === "boss" || key === "rush";
    if (intense) {
      // Syncopated horn responses and octave bass on the offbeat.
      if ([3, 6, 11, 14].includes(step)) {
        for (const jump of [12, 19, 27])
          this.note(hz(root + jump), 0.19, 0.024, "sawtooth");
        this.note(hz(root), 0.18, 0.065, "triangle");
      }
      if (step % 8 === 4) {
        this.note(210, 0.16, 0.068, "sine", 0, 96);
        this.note(1900, 0.065, 0.02, "square", 0.012, 360);
      }
      if (bar % 4 === 3 && step >= 12)
        this.note(180 + 40 * (step - 12), 0.11, 0.074, "triangle", 0, 92);
    }
    if (step % 4 === 0 || (intense && step === 14))
      this.note(145, 0.2, 0.115, "sine", 0, 42);
    if (step % 4 === 2) this.note(6200, 0.055, 0.009, "square", 0, 2300);
    if (step % 8 === 4) this.note(290, 0.11, 0.035, "triangle", 0, 95);
    if (intense ? step % 2 === 0 : [0, 3, 6, 10, 12, 15].includes(step))
      this.note(hz(root - 12 + (step % 4 ? 12 : 0)), 0.32, 0.115, "triangle");
    if ([2, 7, 10].includes(step))
      for (const interval of [12, 15, 19, 22])
        this.note(hz(root + interval), 0.38, 0.022);
    if (n % 2 === 0) {
      const melody = song.lead[Math.floor(n / 2) % 16];
      if (melody) {
        const f = hz(root + melody + (bar % 8 >= 4 ? 12 : 0));
        this.note(
          f,
          0.24,
          intense ? 0.027 : 0.043,
          key === "lounge" ? "triangle" : "square",
        );
        if (key === "alley" || key === "rush")
          this.note(f, 0.19, 0.014, "sine", 15 / song.bpm);
        if (key === "boss") this.note(f / 2, 0.26, 0.042, "sawtooth");
      }
    }
  }
}
