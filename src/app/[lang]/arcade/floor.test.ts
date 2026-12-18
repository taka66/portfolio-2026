import { it, expect, vi } from "vitest";
import { Shift } from "./game";
import { booth } from "./night";
import { Mixer } from "./audio";
it("fills the edges once, triggers a single round, and resets", () => {
  const g = new Shift();
  g.floor.vibes = true;
  for (let n = 0; n < 160; n++) g.floor.light({ x: -1, y: 600 });
  expect(g.floor.percent).toBe(100);
  g.floor.tick(g);
  expect(g.night.beats).toBe(12);
  g.time = 4;
  g.floor.tick(g);
  expect(g.floor.fullUntil).toBe(5);
  g.time = 5;
  g.floor.tick(g);
  expect(g.floor.percent).toBe(0);
});
it("keeps ticket upgrades across three venues", () => {
  const g = new Shift();
  g.floor.tour = true;
  for (const i of [12, 17, 16]) g.upgrades[i] = 1;
  g.time = 200;
  g.floor.tick(g);
  expect(g.street).toBe(true);
  g.time = 400;
  g.floor.tick(g);
  expect(g.street).toBe(false);
  expect(g.floor.club).toBe(true);
  expect(g.floor.bonus.has(2)).toBe(true);
});
it("keeps the izakaya free of cart warnings, collisions and DJ triggers", () => {
  const g = new Shift();
  g.street = true;
  g.add(0);
  const guest = Object.assign(g.guests[0], { ...g.p, hp: 500 });
  const sound = vi.spyOn(g, "sound");
  for (const t of [16, 18.65, 29, 31.65]) {
    g.time = t;
    g.floor.tick(g);
  }
  expect(sound).not.toHaveBeenCalledWith("bell");
  expect(g.floor.event).toBe(0);
  expect(guest.hp).toBe(500);
  expect(g.encore.slow).toBe(0);
  g.p = { ...booth };
  g.night.tick(g, 1 / 60);
  expect(g.hasDjBooth).toBe(false);
  expect(g.night.beats).toBe(0);
  expect(g.night.djReady).toBe(20);
});
it("keeps the taxi sweep in the tour alley", () => {
  const g = new Shift();
  g.street = true;
  g.floor.tour = true;
  g.floor.leg = 1;
  g.add(0);
  const guest = g.guests[0];
  Object.assign(guest, { ...g.p, hp: 500 });
  g.time = 16;
  g.floor.tick(g);
  expect(guest.hp).toBe(500);
  g.time = 18.65;
  g.floor.tick(g);
  const hp = guest.hp;
  expect(hp).toBeLessThan(500);
  g.floor.tick(g);
  expect(guest.hp).toBe(hp);
});
it("consumes wine only on contact", () => {
  const g = new Shift();
  g.specials.pools.push({
    ...g.p,
    age: 0,
    r: 25,
    angle: 0,
    life: 1,
    hot: false,
  });
  g.specials.pop(g, { x: 0, y: 0 }, 42);
  expect(g.specials.pools).toHaveLength(1);
  g.specials.pop(g, g.p, 42);
  expect(g.specials.pools).toHaveLength(0);
});
it("stops fallback playback once the audio context recovers", () => {
  const pause = vi.fn(),
    resume = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal(
    "Audio",
    class {
      play = vi.fn().mockResolvedValue(undefined);
      pause = pause;
    },
  );
  vi.stubGlobal("document", { hidden: false });
  try {
    const m = new Mixer();
    m.enabled = true;
    const c = { state: "suspended", resume };
    m.ctx = c as unknown as AudioContext;
    m.opening();
    m.battle();
    expect(pause).not.toHaveBeenCalled();
    m.wake();
    expect(resume).toHaveBeenCalledOnce();
    c.state = "running";
    m.battle();
    m.battle();
    expect(pause).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});
it("keeps vibes off by default and heals the all-night ticket at 160 KOs", () => {
  const g = new Shift();
  g.floor.bonus.add(5);
  g.hp = 50;
  for (let i = 0; i < 160; i++) {
    g.add(0);
    g.damage(g.guests[i], 999);
  }
  g.floor.tick(g);
  expect(g.floor.percent).toBe(0);
  expect(g.floor.fullUntil).toBe(0);
  expect(g.hp).toBe(55);
});
it("sums actual damage on a knockout burst and preserves the readout", () => {
  const g = new Shift();
  for (let i = 0; i < 12; i++) {
    g.add(0);
    g.guests[i].hp = 10;
    g.damage(g.guests[i], 100);
  }
  expect(g.burstScore).toMatchObject({ count: 12, amount: 120 });
  g.time = 0.6;
  g.add(0);
  g.damage(g.guests[12], 999);
  expect(g.burstScore.count).toBe(12);
  expect(g.volley).toBe(1);
});
it("adds layers without resetting the song, then releases them gradually", () => {
  const g = new Shift(),
    m = new Mixer();
  m.music(g);
  g.time = 1;
  g.chain = 45;
  m.music(g);
  expect(m.intensity).toBe(3);
  expect(m.started).toBe(0);
  g.chain = 0;
  g.time = 2;
  m.music(g);
  expect(m.intensity).toBe(3);
  g.time = 3;
  m.music(g);
  expect(m.intensity).toBe(2);
});

it("loops the decoded intro once and cancels pending playback at battle start", async () => {
  const m = new Mixer();
  const gain = { gain: { value: 0 }, connect: vi.fn() };
  const source = {
    start: vi.fn(),
    stop: vi.fn(),
    connect: () => gain,
    loop: false,
  };
  const ctx = {
    state: "running",
    createGain: () => gain,
    createBufferSource: () => source,
    decodeAudioData: vi.fn().mockResolvedValue({}),
  };
  const load = vi.fn().mockResolvedValue({
    ok: true,
    arrayBuffer: async () => new ArrayBuffer(8),
  });
  vi.stubGlobal("fetch", load);
  try {
    m.ctx = ctx as unknown as AudioContext;
    m.opening();
    expect(load).not.toHaveBeenCalled();
    m.enabled = true;
    m.opening();
    m.opening();
    await vi.waitFor(() => expect(source.start).toHaveBeenCalledOnce());
    expect(source.loop).toBe(true);
    expect(load).toHaveBeenCalledOnce();
    m.battle();
    m.battle();
    expect(source.stop).toHaveBeenCalledOnce();
    m.opening();
    m.battle();
    await vi.waitFor(() =>
      expect(ctx.decodeAudioData).toHaveBeenCalledTimes(2),
    );
    expect(source.start).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});

function micRun(offsets: number[], moving = true) {
  const g = new Shift();
  g.time = 1;
  g.spawn = 10;
  for (const dx of offsets)
    g.hazards.push({
      x: g.p.x + dx,
      y: g.p.y,
      from: { ...g.p },
      age: 1.095,
      r: 35,
    });
  g.tick(1 / 60, 0, moving ? 1 : 0);
  return g;
}
it("pays once for a moving graze and keeps the crit and combo extension", () => {
  const g = micRun([-40, 40]);
  expect(g.revenue).toBe(5000);
  expect(g.floor.critical).toBe(true);
  expect(g.comboTime).toBe(3.5);
  g.time += 0.3;
  g.floor.dodge(g);
  expect(g.floor.grazes).toBe(1);
  g.time += 0.4;
  g.floor.dodge(g);
  expect(g.revenue).toBe(15000);
});
it("excludes standing still, safe distances, overlapping hits and unscored modes", () => {
  expect(micRun([40], false).floor.grazes).toBe(0);
  for (const offsets of [[50], [40, 0], [0, 40]])
    expect(micRun(offsets).floor.grazes).toBe(0);
  const g = new Shift();
  g.daily = 1;
  g.floor.dodge(g);
  g.daily = 0;
  g.endless = true;
  g.time += 1;
  g.floor.dodge(g);
  expect(g.floor.grazes).toBe(0);
});

it.each([false, true])("never starts a light lane in karaoke (tour %s)", (tour) => {
  const g = new Shift();
  g.floor.club = true;
  g.floor.tour = tour;
  g.floor.leg = 2;
  g.cool = 1;
  for (const t of [16, 18.65, 416, 418.65, 560]) {
    g.time = t;
    g.floor.tick(g);
    expect(g.floor.event).toBe(0);
    expect(g.cool).toBe(1);
  }
});
