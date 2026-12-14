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
  const start = vi.fn(),
    stop = vi.fn();
  const ctx = {
    currentTime: 1,
    state: "running",
    decodeAudioData: async () => ({ duration: 34.412 }),
    createBufferSource: () => ({
      start,
      stop,
      connect: (gain: GainNode) => gain,
    }),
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
    ctx.currentTime = 5;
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
    expect(stop).toHaveBeenCalledTimes(2);
    expect(fetchAudio).toHaveBeenLastCalledWith("/arcade/alley.mp3");
    expect(fetchAudio).toHaveBeenCalledWith("/arcade/battle.mp3");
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
    g.floor.club = true;
    mixer.music(g);
    expect(fetchAudio).toHaveBeenLastCalledWith("/arcade/club.mp3");
    await new Promise((resolve) => setTimeout(resolve, 0));
    mixer.music(g);
    expect(mixer.track).toBe("club");
    g.time = 7;
    ctx.currentTime += 7;
    g.fever = 4;
    mixer.music(g);
    expect(mixer.track).toBe("rush");
    ctx.currentTime += 4;
    g.time = 11;
    g.fever = 0;
    mixer.music(g);
    expect(mixer.track).toBe("rush");
    g.time = 14;
    mixer.music(g);
    expect(mixer.track).toBe("club");
    g.time = 16;
    g.fever = 4;
    mixer.music(g);
    expect(mixer.track).toBe("club");
    g.time = 21;
    g.fever = 0;
    mixer.music(g);
    expect(start).toHaveBeenLastCalledWith(0, 7);
    g.time = 35;
    g.fever = 4;
    mixer.music(g);
    expect(mixer.track).toBe("rush");
    expect(start).toHaveBeenLastCalledWith(0, 0);
    expect(fetchAudio).toHaveBeenCalledTimes(5);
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
