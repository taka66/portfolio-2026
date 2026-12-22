import { it, expect, vi } from "vitest";
import { Mixer } from "./audio";
import { royalBeats } from "./vault";
import { readFileSync } from "node:fs";

it("keeps the rendered arrangement aligned with all seven reveals", () => {
  const source = readFileSync("scripts/royal.mjs", "utf8");
  const hits = source
    .match(/hits\s*=\s*\[([^\]]+)\]/)![1]
    .split(",")
    .map(Number);
  const drop = Number(source.match(/drop\s*=\s*([\d.]+)/)![1]);
  expect([...hits, drop].map((t) => Math.round(t * 1000))).toEqual(royalBeats);
});
it("falls back while unavailable, then fades a playing fanfare exactly once", async () => {
  const mixer = new Mixer();
  const gain = {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
  };
  const volume = { gain, connect: vi.fn(), disconnect: vi.fn() };
  const source = {
    start: vi.fn(),
    stop: vi.fn(),
    connect: () => volume,
    disconnect: vi.fn(),
  };
  const ctx = {
    state: "running",
    currentTime: 2,
    createGain: () => volume,
    createBufferSource: () => source,
    decodeAudioData: vi.fn().mockResolvedValue({}),
    resume: vi.fn().mockResolvedValue(undefined),
    suspend: vi.fn().mockResolvedValue(undefined),
  };
  vi.stubGlobal("window", {
    AudioContext: class {
      constructor() {
        return ctx;
      }
    },
  });
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue({ ok: true, arrayBuffer: () => new ArrayBuffer(8) }),
  );
  try {
    mixer.toggle(true);
    expect(mixer.playRoyal()).toBeUndefined();
    await vi.waitFor(() => expect(ctx.decodeAudioData).toHaveBeenCalled());
    const end = mixer.playRoyal();
    expect(source.start).toHaveBeenCalledOnce();
    end?.();
    end?.();
    expect(source.stop).toHaveBeenCalledOnce();
    expect(gain.linearRampToValueAtTime).toHaveBeenCalledWith(
      0,
      expect.closeTo(2.28, 5),
    );
    mixer.playRoyal();
    mixer.toggle(false);
    expect(source.stop).toHaveBeenLastCalledWith(2);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("resumes normal battle music on the same beat and stays silent if loading finishes while paused", async () => {
  const { Shift } = await import("./game");
  const g = new Shift(),
    mixer = new Mixer();
  const { ctx, start, stop } = battleContext();
  const fetchAudio = vi.fn().mockResolvedValue({
    ok: true,
    arrayBuffer: async () => new ArrayBuffer(8),
  });
  vi.stubGlobal("fetch", fetchAudio);
  try {
    mixer.ctx = ctx as unknown as AudioContext;
    vi.spyOn(mixer, "note").mockImplementation(() => {});
    mixer.music(g);
    expect(fetchAudio).not.toHaveBeenCalled();
    mixer.enabled = true;
    mixer.music(g);
    g.mode = "pause";
    mixer.music(g);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(start).not.toHaveBeenCalled();
    g.mode = "play";
    mixer.music(g);
    mixer.music(g);
    expect(start).toHaveBeenCalledOnce();
    g.mode = "pick";
    mixer.music(g);
    ctx.currentTime = 4;
    g.mode = "loot";
    mixer.music(g);
    const atChest = mixer.beats;
    ctx.currentTime = 5;
    mixer.music(g);
    expect(mixer.beats).toBeGreaterThan(atChest);
    expect(stop).not.toHaveBeenCalled();
    g.mode = "play";
    mixer.music(g);
    expect(start).toHaveBeenCalledOnce();
    ctx.currentTime = 6;
    g.mode = "pause";
    mixer.music(g);
    expect(stop).toHaveBeenCalledOnce();
    g.mode = "play";
    mixer.music(g);
    expect(start).toHaveBeenLastCalledWith(0, 5);
    g.street = true;
    mixer.music(g);
    // Keep Mune playing while the alley track is loading.
    expect(stop).toHaveBeenCalledOnce();
    expect(fetchAudio).toHaveBeenLastCalledWith("/arcade/alley.mp3");
    expect(fetchAudio).toHaveBeenCalledWith("/arcade/mune.mp3");
    g.add(4);
    g.finale = g.guests[0];
    g.intro = 2;
    mixer.music(g);
    expect(fetchAudio).toHaveBeenLastCalledWith("/arcade/boss.mp3");
    await new Promise((resolve) => setTimeout(resolve, 0));
    mixer.music(g);
    expect(start).toHaveBeenCalledTimes(2);
    g.intro = 0;
    g.fever = 1;
    mixer.music(g);
    expect(start).toHaveBeenLastCalledWith(0, 0);
    ctx.currentTime += 3;
    g.mode = "pause";
    mixer.music(g);
    g.mode = "play";
    mixer.music(g);
    expect(start).toHaveBeenLastCalledWith(0, 3);
    expect(mixer.track).toBe("boss");
    g.finale.hp = 0;
    mixer.music(g);
    expect(stop).toHaveBeenCalledTimes(4);
    expect(fetchAudio).toHaveBeenCalledTimes(4);
    expect(mixer.track).toBe("alley");
    g.fever = 0;
    g.night.beats = 2;
    g.encore.until = 1.55;
    mixer.music(g);
    expect(mixer.track).toBe("alley");
    expect(start).toHaveBeenLastCalledWith(0, 0);
    g.street = false;
    g.floor.club = true;
    mixer.music(g);
    expect(fetchAudio).not.toHaveBeenCalledWith("/arcade/club.mp3");
    await new Promise((resolve) => setTimeout(resolve, 0));
    mixer.music(g);
    expect(stop).toHaveBeenLastCalledWith(ctx.currentTime + 0.42);
    expect(mixer.track).toBe("lounge");
    const starts = start.mock.calls.length;
    for (const time of [7, 11, 16, 21, 35]) {
      g.time = time;
      ctx.currentTime += 4;
      g.fever = time === 11 || time === 21 ? 0 : 4;
      mixer.music(g);
      expect(mixer.track).toBe("lounge");
      expect(start).toHaveBeenCalledTimes(starts);
    }
    g.time = 510;
    mixer.music(g);
    expect(mixer.track).toBe("rush");
    expect(fetchAudio).toHaveBeenCalledTimes(4);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("retries a blocked title loop on the first gesture and respects mute", async () => {
  const mixer = new Mixer();
  const play = vi
    .fn()
    .mockRejectedValueOnce({ name: "NotAllowedError" })
    .mockResolvedValue(undefined);
  const pause = vi.fn();
  vi.stubGlobal("document", { hidden: false });
  vi.stubGlobal(
    "Audio",
    class {
      play = play;
      pause = pause;
      paused = true;
    },
  );
  try {
    const blocked = vi.fn();
    mixer.onBlocked = blocked;
    mixer.enabled = true;
    mixer.opening();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(blocked).toHaveBeenLastCalledWith(true);
    mixer.wake();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(blocked).toHaveBeenLastCalledWith(false);
    mixer.toggle(false);
    mixer.wake();
    expect(pause).toHaveBeenCalledOnce();
    expect(play).toHaveBeenCalledTimes(2);
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each([
  ["manager", "mune", 160, 160],
  ["staff", "megu", 100, 100],
  ["ten", "ten", 102.69, 120],
  ["dj", "tai", 144, 144],
  ["kawa", "kawa", 130.26, 135.14],
  ["asa", "asa", 106.44, 120.67],
  ["mura", "mura", 88, 96],
  ["chi", "chi", 122.22, 124],
  ["ping", "ping", 196.16, 120.67],
  ["kai", "kai-heat", 100, 120],
] as const)(
  "plays only %s's bar theme and seeks the super after a pick",
  async (hero, file, bpm, superBpm) => {
    const { Shift } = await import("./game");
    const { superRecipe } = await import("./ultimate");
    const g = new Shift(0, hero),
      mixer = new Mixer();
    const sources: {
      loop: boolean;
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
    }[] = [];
    const ctx = {
      currentTime: 1,
      state: "running",
      decodeAudioData: async () => ({ duration: 30 }),
      createBufferSource: () => {
        const source = {
          loop: false,
          start: vi.fn(),
          stop: vi.fn(),
          connect: (node: GainNode) => node,
        };
        sources.push(source);
        return source;
      },
      createGain: () => ({
        context: ctx,
        connect: vi.fn(),
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          cancelScheduledValues: vi.fn(),
          setTargetAtTime: vi.fn(),
        },
      }),
    };
    const load = vi.fn().mockResolvedValue({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(1),
    });
    vi.stubGlobal("fetch", load);
    try {
      mixer.ctx = ctx as unknown as AudioContext;
      mixer.enabled = true;
      vi.spyOn(mixer, "note").mockImplementation(() => {});
      g.upgrades[superRecipe(g).base] = 1;
      mixer.music(g);
      expect(load.mock.calls.map(([url]) => url).sort()).toEqual([
        hero === "kai" ? "/arcade/kai-thorn.mp3" : hero === "ping" ? "/arcade/asa-super.mp3" : "/arcade/" + file + "-super.mp3",
        "/arcade/" + file + ".mp3",
      ].sort());
      await new Promise((resolve) => setTimeout(resolve, 0));
      mixer.music(g);
      expect(sources[0].loop).toBe(true);
      g.time = 5;
      ctx.currentTime = 6;
      mixer.music(g);
      expect(mixer.beats).toBeCloseTo((5 * bpm) / 60);
      g.spotlight.superMove.begin(g);
      mixer.music(g);
      mixer.music(g);
      expect(sources).toHaveLength(2);
      expect(sources[1].loop).toBe(false);
      expect(sources[1].start).toHaveBeenCalledWith(0, 0);
      g.time = 7;
      ctx.currentTime = 8;
      g.mode = "pick";
      mixer.music(g);
      expect(sources[1].stop).toHaveBeenCalledOnce();
      expect(sources[2].start).toHaveBeenCalledWith(0, 5);
      g.mode = "play";
      ctx.currentTime = 11;
      mixer.music(g);
      expect(sources[3].start).toHaveBeenCalledWith(0, 2);
      expect(mixer.beats).toBeCloseTo((2 * superBpm) / 60);
      g.time = 11;
      ctx.currentTime = 15;
      mixer.music(g);
      if (hero === "asa" || hero === "ping") {
        expect(g.spotlight.superMove.live(g.time)).toBe(false);
        expect(sources).toHaveLength(4);
        expect(mixer.beats).toBeCloseTo((6 * superBpm) / 60);
        g.time = 21;
        ctx.currentTime = 25;
        mixer.music(g);
      }
      expect(sources[4].start).toHaveBeenCalledWith(0, 8);
      expect(mixer.beats).toBeCloseTo((8 * bpm) / 60);
    } finally {
      vi.unstubAllGlobals();
    }
  },
);

it.each(["loot", "pick", "booking"] as const)(
  "keeps synth time and starts a late recording during %s",
  async (mode) => {
    const { Shift } = await import("./game");
    const g = new Shift(),
      mixer = new Mixer();
    const { ctx, start, stop } = battleContext();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(8),
      }),
    );
    try {
      mixer.ctx = ctx as unknown as AudioContext;
      mixer.enabled = true;
      vi.spyOn(mixer, "note").mockImplementation(() => {});
      g.mode = mode;
      mixer.music(g);
      ctx.currentTime += 1;
      mixer.music(g);
      expect(mixer.beats).toBeGreaterThan(0);
      await new Promise((resolve) => setTimeout(resolve, 0));
      mixer.music(g);
      expect(start).toHaveBeenCalledOnce();
      g.mode = "play";
      mixer.music(g);
      expect(stop).not.toHaveBeenCalled();
      expect(start).toHaveBeenCalledOnce();
    } finally {
      vi.unstubAllGlobals();
    }
  },
);

function battleContext() {
  const start = vi.fn(),
    stop = vi.fn();
  const target = vi.fn();
  const sources: AudioBufferSourceNode[] = [];
  const ctx = {
    currentTime: 1,
    state: "running",
    decodeAudioData: async () => ({ duration: 34.412 }),
    createBufferSource: () => {
      const source = { start, stop, disconnect: vi.fn(), connect: (gain: GainNode) => gain };
      sources.push(source as unknown as AudioBufferSourceNode);
      return source;
    },
    createGain: () => ({
      context: ctx,
      disconnect: vi.fn(),
      connect: vi.fn(),
      gain: {
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        cancelScheduledValues: vi.fn(),
        setTargetAtTime: target,
      },
    }),
  };
  return { ctx, start, stop, target, sources };
}

it("ducks the same loop only for the royal fanfare", async () => {
  const { Shift } = await import("./game");
  const g = new Shift(),
    mixer = new Mixer();
  const { ctx, start, stop, target } = battleContext();
  vi.stubGlobal("window", { AudioContext: class {} });
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    }),
  );
  try {
    mixer.ctx = Object.assign(ctx, {
      resume: async () => {},
    }) as unknown as AudioContext;
    vi.spyOn(mixer, "note").mockImplementation(() => {});
    mixer.toggle(true);
    mixer.music(g);
    await new Promise((resolve) => setTimeout(resolve, 0));
    mixer.music(g);
    g.mode = "loot";
    const release = mixer.playRoyal();
    mixer.music(g);
    expect(target).toHaveBeenLastCalledWith(0.49 * 0.48, 1, 0.15);
    expect(stop).not.toHaveBeenCalled();
    release?.();
    mixer.music(g);
    expect(target).toHaveBeenLastCalledWith(0.49, 1, 0.15);
    expect(start).toHaveBeenCalledTimes(2);
    expect(stop).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});

it("queues one title buffer before audio unlock and resumes it on a gesture", async () => {
  const m = new Mixer();
  const source = {
    start: vi.fn(),
    stop: vi.fn(),
    loop: false,
    connect: () => gain,
  };
  const gain = { gain: { value: 0 }, connect: vi.fn() };
  const ctx = {
    state: "suspended",
    resume: vi.fn().mockResolvedValue(undefined),
    decodeAudioData: vi.fn().mockResolvedValue({}),
    createGain: () => gain,
    createBufferSource: () => source,
  };
  vi.stubGlobal("document", { hidden: false });
  vi.stubGlobal("window", {
    AudioContext: class {
      constructor() {
        return ctx;
      }
    },
  });
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue({
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(8),
      }),
  );
  try {
    m.enabled = true;
    m.onBlocked = vi.fn();
    m.opening();
    m.opening();
    await vi.waitFor(() => expect(source.start).toHaveBeenCalledOnce());
    expect(m.onBlocked).toHaveBeenLastCalledWith(true);
    expect(source.loop).toBe(true);
    ctx.resume.mockImplementationOnce(async () => {
      ctx.state = "running";
    });
    m.wake();
    await vi.waitFor(() => expect(m.onBlocked).toHaveBeenLastCalledWith(false));
    expect(ctx.decodeAudioData).toHaveBeenCalledOnce();
    m.battle();
    expect(source.stop).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each([
  ["tomo", false, false, "tomo-signal-inst"],
  ["tomo", true, false, "tomo-signal-inst"],
  ["tomo", false, true, "SIGNAL-alt"],
  ["kai", true, false, "kai-thorn"],
  ["manager", true, false, "alley"],
  ["kai", false, true, "SIGNAL-alt"],
  ["manager", false, true, "SIGNAL-alt"],
] as const)("selects the stage recording for %s (street %s, Tomo %s)", async (hero, street, tomo, file) => {
  const { Shift } = await import("./game");
  const g = new Shift(0, hero);
  g.street = street;
  if (tomo) {
    g.floor.club = true;
    g.boss = 4;
    g.time = g.finaleAt;
    g.tick(1 / 60, 0, 0);
    expect(g.tomo).toBeDefined();
  }
  const mixer = new Mixer();
  mixer.ctx = battleContext().ctx as unknown as AudioContext;
  mixer.enabled = true;
  vi.spyOn(mixer, "note").mockImplementation(() => {});
  const load = vi.fn().mockResolvedValue({ok: false});
  vi.stubGlobal("fetch", load);
  try {
    mixer.music(g);
    expect(load).toHaveBeenCalledWith("/arcade/" + file + ".mp3");
  } finally {
    vi.unstubAllGlobals();
  }
});

it("keeps SIGNAL playing through specials, Tomo’s encore and defeat until closing", async () => {
  const { Shift } = await import("./game");
  const g = new Shift();
  g.floor.club = true;
  g.boss = 4;
  g.time = 506;
  const mixer = new Mixer();
  const {ctx, start, stop} = battleContext();
  mixer.ctx = ctx as unknown as AudioContext;
  mixer.enabled = true;
  vi.spyOn(mixer, "note").mockImplementation(() => {});
  const load = vi.fn().mockResolvedValue({ok: true, arrayBuffer: async () => new ArrayBuffer(1)});
  vi.stubGlobal("fetch", load);
  try {
    mixer.music(g);
    expect(load).toHaveBeenCalledWith("/arcade/SIGNAL-alt.mp3");
    await new Promise((resolve) => setTimeout(resolve, 0));
    g.time = 515.97;
    g.tick(1 / 60, 0, 0);
    expect(g.tomo).toBeUndefined();
    g.tick(1 / 60, 0, 0);
    expect(g.tomo).toBeDefined();
    g.intro = 0;
    mixer.music(g);
    expect(mixer.track).toBe("boss");
    expect(start).toHaveBeenCalledWith(0, 0);
    g.spotlight.superMove.begin(g);
    mixer.music(g);
    const boss = g.finale!;
    g.damage(boss, 999999);
    expect(g.tomo?.encore).toBe(true);
    expect(g.intro).toBeGreaterThan(0);
    mixer.music(g);
    g.intro = 0;
    g.damage(boss, 999999);
    expect(boss.hp).toBeLessThanOrEqual(0);
    mixer.music(g);
    g.time = 599;
    mixer.music(g);
    expect(mixer.track).toBe("boss");
    expect(stop).not.toHaveBeenCalled();
    expect(start).toHaveBeenCalledOnce();
    g.mode = "win";
    mixer.music(g);
    expect(stop).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each(["ping", "asa"] as const)("keeps %s audible across consecutive supers and a delayed game clock", async hero => {
  const { Shift } = await import("./game");
  const { superRecipe } = await import("./ultimate");
  const g = new Shift(0, hero);
  const mixer = new Mixer();
  const { ctx, start, sources } = battleContext();
  ctx.decodeAudioData = async () => ({ duration: 16 });
  mixer.ctx = ctx as unknown as AudioContext;
  mixer.enabled = true;
  vi.spyOn(mixer, "note").mockImplementation(() => {});
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true, arrayBuffer: async () => new ArrayBuffer(1),
  }));
  try {
    g.upgrades[superRecipe(g).base] = 1;
    mixer.music(g);
    await new Promise(resolve => setTimeout(resolve, 0));
    mixer.music(g);
    const tick = (gameTime: number, audioTime: number, begin = false) => {
      g.time = gameTime;
      ctx.currentTime = audioTime;
      if (begin) g.spotlight.superMove.begin(g);
      mixer.music(g);
    };
    tick(4, 5, true);
    tick(16, 17, true);
    expect(sources).toHaveLength(3);
    expect(start).toHaveBeenLastCalledWith(0, 0);
    // A delayed ended event from the first source must not clear the new one.
    sources[1].onended!(new Event("ended"));
    tick(20, 21);
    expect(sources).toHaveLength(3);
    // The second recording ends after 16 real seconds, but only 14 in game.
    ctx.currentTime = 33;
    sources[2].onended!(new Event("ended"));
    tick(30, 33);
    expect(sources[3].loop).toBe(true);
    expect(start).toHaveBeenLastCalledWith(0, 4);
    tick(31, 34);
    tick(32, 35);
    expect(sources).toHaveLength(4);
    tick(35, 38, true);
    expect(sources[4].loop).toBe(false);
  } finally {
    vi.unstubAllGlobals();
  }
});
