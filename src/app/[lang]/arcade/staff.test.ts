import { expect, it } from "vitest";
import { Shift } from "./game";
import { playableHeroes, staffUnlocked, restore, unlockAfter } from "./ledger";
import {
  looks,
  readLook,
  toast,
  bike,
  shaker,
  mine,
  pachinko,
  boatRace,
  murmur,
  staffSource,
  staffPaths,
  drawStaff,
  drawLuck,
  drawLuckCue,
} from "./staff";
import { sway } from "./djSkills";

function setup() {
  const s = new Shift(0, "staff");
  s.time = 2;
  s.random = () => 0.6;
  s.cool = Infinity;
  s.spawn = Infinity;
  s.street = true;
  return s;
}
function target(s: Shift, x: number, y = 0) {
  s.add(0);
  return Object.assign(s.guests.at(-1)!, {
    x: s.p.x + x,
    y: s.p.y + y,
    hp: 900,
    max: 900,
    speed: 0,
  });
}
function run(s: Shift, n: number, x = 0) {
  for (let i = 0; i < n; i++) s.tick(1 / 60, x, 0, true);
}
it("offers staff on the first bar win including existing saves", () => {
  expect(staffUnlocked(restore(null))).toBe(false);
  expect(staffUnlocked(restore({ unlocked: unlockAfter(0, "bar") }))).toBe(
    true,
  );
  expect(staffUnlocked(restore({ clears: 1 }))).toBe(true);
});
it("keeps each crew member's menu separate", () => {
  const s = setup();
  expect(s.available([])).not.toContain(sway);
  for (const [i, id] of [toast, bike, shaker, mine].entries()) {
    for (const hero of ["manager", "dj"] as const)
      expect(new Shift(0, hero).available([])).not.toContain(id);
    s.level = i + 2;
    s.offer();
    expect(s.choices).toContain(id);
    s.pick(id);
    for (let level = 2; level <= 5; level++) s.upgrade(id);
    expect(s.available([])).not.toContain(id);
  }
});
it("holds guests until the toast, spares bosses from stun, heals once and caps HP", () => {
  const s = setup();
  s.upgrade(mine);
  s.hp--;
  const a = target(s, 80),
    b = target(s, -80),
    boss = target(s, 0, 90),
    far = target(s, 240);
  boss.kind = 4;
  run(s, 15);
  expect(a.dazed).toBeGreaterThan(0);
  expect(boss.dazed).toBeLessThanOrEqual(0);
  expect(a.hp).toBe(900);
  run(s, 36);
  expect(a.hp).toBeLessThan(900);
  expect(b.hp).toBe(a.hp);
  expect(boss.hp).toBe(a.hp);
  expect(far.hp).toBe(900);
  expect(s.hp).toBe(s.maxHp);
  expect(s.totals[staffSource]).toBe(3 * (900 - a.hp));
  const hp = a.hp;
  run(s, 50);
  expect(a.hp).toBe(hp);
});
it("counts only live guests for healing", () => {
  const s = setup();
  s.upgrade(mine);
  s.hp = 50;
  target(s, 70);
  target(s, -70);
  const g = target(s, 0, 80);
  run(s, 2);
  g.hp = 0;
  run(s, 50);
  expect(s.hp).toBe(50);
});
it("steers the bike, hits each guest once and ends contact protection", () => {
  const s = setup();
  s.staff.nextRound = Infinity;
  s.upgrade(bike);
  const g = target(s, 65);
  run(s, 2);
  expect(s.staff.riding).toBe(false);
  const start = s.p.x;
  run(s, 20, 1);
  expect(s.p.x - start).toBeGreaterThan(88);
  expect(s.hp).toBe(s.maxHp);
  expect(g.hp).toBeLessThan(900);
  const hp = g.hp;
  run(s, 20, -1);
  expect(g.hp).toBe(hp);
  run(s, 60);
  expect(s.staff.riding).toBe(false);
  Object.assign(g, s.p);
  run(s, 1, 1);
  expect(s.hp).toBeLessThan(s.maxHp);
});
it("bounces to four distinct guests at shaker level one", () => {
  const s = setup();
  s.staff.nextRound = Infinity;
  s.upgrade(shaker);
  const guests = [45, 85, 125, 165, 205].map((x) => target(s, x));
  run(s, 55);
  expect(guests.filter((g) => g.hp < 900)).toHaveLength(4);
  expect(s.totals[staffSource + 2]).toBe(4 * (900 - guests[0].hp));
  expect(s.staff.toss).toBeUndefined();
});

it("restores only a known staff outfit", () => {
  for (const [id] of looks) expect(readLook(id)).toBe(id);
  expect(readLook(null)).toBe("staff-floor");
  expect(readLook("old-look")).toBe("staff-floor");
});

it.each(["ramen", "nap"] as const)(
  "recovers once with %s and freezes the shift during the animation",
  (recovery) => {
    const s = setup();
    s.staff.recovery = recovery;
    s.hp = 10;
    s.staff.nextRound = Infinity;
    const g = target(s, 0);
    run(s, 1);
    expect(s.staff.spent).toBe(true);
    expect(s.mode).toBe("play");
    const time = s.time,
      x = s.p.x;
    run(s, 60, 1);
    expect(s.time).toBe(time);
    expect(s.p.x).toBe(x);
    s.mode = "pause";
    const remaining = s.staff.remaining;
    run(s, 30);
    expect(s.staff.remaining).toBe(remaining);
    s.mode = "play";
    run(s, recovery === "ramen" ? 35 : 77);
    expect(s.hp).toBe(Math.ceil(s.maxHp * (recovery === "ramen" ? 0.5 : 0.8)));
    expect(s.hurt).toBeCloseTo(recovery === "ramen" ? 3 : 1.2, 0);
    s.hp = 1;
    run(s, 5);
    expect(s.hp).toBe(1);
    s.hurt = 0;
    Object.assign(g, s.p);
    run(s, 1);
    expect(s.mode).toBe("lost");
  },
);
it("reserves the second chance for lethal hits on staff", () => {
  const s = setup();
  s.takeHit(12, 0.9, 0.13);
  expect(s.staff.spent).toBe(false);
  for (const hero of ["manager", "dj"] as const) {
    const other = new Shift(0, hero);
    other.takeHit(500, 0.9, 0.13);
    expect(other.mode).toBe("lost");
  }
});
it("features both new Megu skills in one run", () => {
  const s = setup();
  for (const [i, id] of [pachinko, boatRace].entries()) {
    s.level = 6 + i;
    s.offer();
    expect(s.choices).toContain(id);
    s.pick(id);
    for (const hero of ["manager", "kawa", "asa", "ten", "dj"] as const)
      expect(new Shift(0, hero).available([])).not.toContain(id);
  }
  expect(s.upgrades[pachinko] + s.upgrades[boatRace]).toBe(2);
});
it("triggers 777 on the seventh silver hit and counts the next ball", () => {
  const s = setup();
  s.staff.nextRound = Infinity;
  s.upgrades[pachinko] = 3;
  for (let i = 0; i < 8; i++) target(s, 40 + i * 10);
  for (let i = 0; i < 7; i++) {
    s.time += 0.1;
    s.staff.tick(s, 0.1);
  }
  expect(s.staff.jackpotAt).toBe(s.time);
  expect(s.staff.silverHits).toBe(0);
  expect(s.guests[7].hp).toBeLessThan(900);
  s.time += 0.1;
  s.staff.tick(s, 0.1);
  expect(s.staff.silverHits).toBe(1);
});
it("runs two laps, leaves a damaging wake and clears the race", () => {
  const s = setup();
  s.staff.nextRound = Infinity;
  s.upgrades[boatRace] = 3;
  const a = target(s, 0, 73);
  s.staff.tick(s, 0.01);
  expect(s.staff.boats).toHaveLength(3);
  expect(a.hp).toBeLessThan(900);
  const b = target(s, 0, 73);
  s.time += 0.4;
  s.staff.tick(s, 0.01);
  expect(b.dazed).toBeGreaterThan(0);
  expect(b.hp).toBeGreaterThan(a.hp);
  s.time += 4.2;
  s.staff.tick(s, 0.01);
  expect(s.staff.boats).toHaveLength(0);
  expect(s.staff.wake).toHaveLength(0);
});
it("replaces the hot cue immediately on rush, and repeat jackpots do not extend it", () => {
  const s = setup();
  s.upgrades[pachinko] = 3;
  s.staff.nextRound = Infinity;
  for (let i = 0; i < 10; i++) target(s, 40 + i * 10);
  const step = (t: number) => {
    s.time = t;
    s.staff.tick(s, 0.1);
  };
  for (let i = 0; i < 6; i++) step(2 + i * 0.1);
  expect(s.staff.pachinkoCue?.id).toBe(0);
  step(2.6);
  expect(s.staff.mobileCues.map((c) => c.id)).toEqual([1]);
  const until = s.staff.rushUntil;
  expect(until).toBeCloseTo(8.6);
  expect(s.staff.pachinkoCue?.id).toBe(1);
  step(2.7);
  step(3.2);
  expect(s.staff.pachinkoCue?.id).toBe(1);
  step(4.41);
  step(4.52);
  expect(s.staff.jackpotAt).toBe(4.52);
  expect(s.staff.rushUntil).toBe(until);
  step(9);
  step(9.1);
  step(9.2);
  expect(s.staff.jackpotAt).toBe(4.52);
});
function raceNight() {
  const s = setup();
  s.upgrades[boatRace] = 1;
  s.staff.nextRound = Infinity;
  const guest = target(s, 40);
  const race = (t: number, roll: number) => {
    s.random = () => roll;
    for (const time of [t, t + 4, t + 4.1, t + 4.6]) {
      s.time = time;
      s.staff.tick(s, 1 / 60);
    }
  };
  return { s, guest, race };
}
it("pays the long shot only once per finish and sends a wave", () => {
  const { s, guest, race } = raceNight();
  race(2, 0.1);
  expect(s.tips).toBe(5);
  expect(guest.hp).toBeLessThan(900);
  expect(s.staff.raceCue?.id).toBe(2);
  expect(s.staff.wave?.start).toBe(6);
});
it("breaks a losing streak on a normal win", () => {
  const { s, race } = raceNight();
  race(2, 0.8);
  race(12, 0.4);
  race(22, 0.8);
  expect(s.staff.raceTips).toBe(1);
  expect(s.staff.losses).toBe(1);
  expect(s.staff.rageUntil).toBe(0);
});
it("awakens on two losses, boosts power for six seconds and preserves the existing gauge", () => {
  const { s, race } = raceNight();
  const power = s.power;
  s.spotlight.charge = 41;
  race(2, 0.8);
  race(12, 0.8);
  expect(s.staff.raceCue?.id).toBe(3);
  expect(s.staff.losses).toBe(0);
  expect(s.power).toBeCloseTo(power * 1.5);
  expect(s.spotlight.charge).toBe(41);
  s.time = 22;
  expect(s.power).toBe(power);
});

it("shows a boat payout alongside rush and expires each independently", () => {
  const { s, race } = raceNight();
  race(2, 0.1);
  s.upgrades[pachinko] = 3;
  s.staff.silverHits = 6;
  s.time = 6.7;
  s.staff.tick(s, 0.1);
  expect(s.staff.pachinkoCue?.id).toBe(1);
  expect(s.staff.raceCue?.id).toBe(2);
  s.time = 7.3;
  s.staff.tick(s, 0.1);
  expect(s.staff.raceCue).toBeUndefined();
  expect(s.staff.pachinkoCue?.id).toBe(1);
  s.time = 8;
  s.staff.tick(s, 0.1);
  expect(s.staff.pachinkoCue).toBeUndefined();
});

it.each(staffPaths)(
  "grants $key before the regular level-five pick",
  (path) => {
    const s = setup();
    s.level = 4;
    s.xp = s.need;
    run(s, 1);
    expect(s.choices).toEqual([pachinko, boatRace, toast]);
    expect(s.canRedraw).toBe(false);
    const level = s.upgrades[path.id];
    s.pick(path.id);
    expect(s.staff.path).toBe(path);
    expect(s.upgrades[path.id]).toBe(level + 1);
    expect(s.mode).toBe("pick");
    expect(s.choosingPath).toBe(false);
    s.pick(s.choices[0]);
    expect(s.mode).toBe("play");
    s.level = 6;
    s.offer();
    expect(
      s.choices.some((id) => path.skills.some((skill) => skill === id)),
    ).toBe(true);
  },
);

it("wins again on the second rush hit without extending the timer", () => {
  const s = setup();
  s.staff.path = staffPaths[0];
  s.upgrades[pachinko] = 1;
  s.staff.rushUntil = 7;
  s.staff.nextRound = Infinity;
  target(s, 30);
  target(s, 55);
  s.staff.tick(s, 0.1);
  expect(s.staff.silverHits).toBe(1);
  s.time = 2.1;
  s.staff.tick(s, 0.1);
  expect(s.staff.jackpotAt).toBe(2.1);
  expect(s.staff.rushUntil).toBe(7);
});
it("sends a wave on a normal win without paying the long-shot bonus", () => {
  const { s, race } = raceNight();
  s.staff.path = staffPaths[1];
  const outside = target(s, 250);
  race(2, 0.4);
  expect(s.staff.wave?.start).toBe(6);
  expect(s.staff.raceTips).toBe(1);
  expect(s.staff.raceCue).toBeUndefined();
  expect(outside.hp).toBe(900 - 2 * s.power);
});
it("reaches beyond the invitation radius only with three or more invitations", () => {
  for (const n of [2, 3]) {
    const s = setup();
    s.staff.path = staffPaths[2];
    s.upgrades[toast] = 1;
    for (let i = 0; i < n; i++) target(s, 60 + i);
    const outside = target(s, 230);
    run(s, 51);
    expect(outside.hp < 900).toBe(n === 3);
  }
});
it("keeps the wave when an invitee falls before cheers without granting extra healing or mastery", () => {
  const s = setup();
  s.staff.path = staffPaths[2];
  s.upgrades[toast] = 1;
  s.upgrades[mine] = 1;
  s.hp = 50;
  target(s, 65);
  target(s, 90);
  const third = target(s, 185);
  const inside = target(s, 240);
  const outside = target(s, 250);
  s.staff.tick(s, 1 / 60);
  expect(s.staff.invited).toHaveLength(3);
  third.hp = 0;
  s.time += 0.76;
  s.staff.tick(s, 1 / 60);
  expect(inside.hp).toBeLessThan(900);
  expect(outside.hp).toBe(900);
  expect(s.hp).toBe(50);
  expect(s.earned["staff-denim"]).toBe(2);
  expect(s.spotlight.shots).toBe(2);
  const hp = inside.hp;
  s.time += 0.1;
  s.staff.tick(s, 1 / 60);
  expect(inside.hp).toBe(hp);
});

it("renders one Megu during a jackpot with three racing boats", () => {
  const s = setup();
  const luck = {} as HTMLImageElement;
  const atlas = {} as HTMLImageElement;
  s.staff.jackpotAt = s.time;
  s.staff.boats = [1, -1, 1].map((dir) => ({ ...s.p, dir }));
  const calls: unknown[][] = [];
  const c = new Proxy(
    { drawImage: (...args: unknown[]) => calls.push(args) },
    { get: (obj, key) => Reflect.get(obj, key) ?? (() => {}) },
  ) as unknown as CanvasRenderingContext2D;
  for (const reduce of [false, true]) {
    for (const riding of [false, true]) {
      calls.length = 0;
      s.staff.riding = riding;
      drawLuck(c, s, luck, reduce);
      drawStaff(c, s, luck, atlas, atlas, atlas, reduce, false, "");
      const bodies = calls.filter(
        ([img, , y]) => img === atlas || Number(y) < 96,
      );
      expect(bodies).toHaveLength(1);
      expect(bodies[0][0]).toBe(riding ? atlas : luck);
      for (const [img, x, y, w] of calls) {
        if (img !== luck || Number(y) < 96) continue;
        const left = Number(x) % 96;
        expect(Number(y) >= 158 || left + Number(w) <= 25 || left >= 65).toBe(
          true,
        );
      }
    }
  }
});

it("centers one large mobile result at a time and retains both desktop results", () => {
  const { s, race } = raceNight();
  race(2, 0.1);
  s.upgrades[pachinko] = 3;
  s.staff.silverHits = 6;
  s.time = 6.7;
  s.staff.tick(s, 0.1);
  const labels: string[] = [];
  const panels: number[][] = [];
  const c = {
    canvas: { clientHeight: 844 },
    save() {},
    restore() {},
    fillRect() {},
    translate(x: number, y: number) {
      panels.push([x, y]);
    },
    drawImage(...args: number[]) {
      panels.at(-1)!.push(args[7]);
    },
  } as unknown as CanvasRenderingContext2D;
  function render(w: number, h: number) {
    labels.length = panels.length = 0;
    drawLuckCue(c, s, {} as HTMLImageElement, w, h, true, false, (label) =>
      labels.push(label),
    );
  }
  render(365, 790);
  expect(panels).toEqual([[22.5, 101, 86]]);
  expect(labels).toContain("万舟券！");
  render(940, 465);
  expect(panels).toHaveLength(2);
  s.time = 7.61;
  render(365, 790);
  expect(labels).toContain("確変突入！");
  expect(panels).toHaveLength(1);
  s.time = 9.21;
  render(365, 790);
  expect(panels).toHaveLength(0);
});

it("keeps Nana and Rio records while pausing both characters", () => {
  expect(playableHeroes).not.toContain("nana");
  expect(playableHeroes).not.toContain("rio");
  expect(playableHeroes).toEqual(expect.arrayContaining(["mura", "ping"]));
  const bestKOs = { bar: { nana: 24, rio: 31 } };
  expect(restore({ bestKOs }).bestKOs).toEqual(bestKOs);
});

it("pauses before Megu mutters and only stops nearby regulars once", () => {
  const s = setup();
  const close = target(s, 90), far = target(s, 210);
  const boss = target(s, 100);
  boss.kind = 4;
  s.upgrades[murmur] = 1;
  s.staff.nextRound = Infinity;
  const tick = () => s.staff.tick(s, 1 / 60);
  tick();
  expect(s.staff.murmuring(s.time)).toBe(true);
  expect(close.dazed).toBe(0);
  s.time += 0.5;
  tick();
  expect(close.dazed).toBeCloseTo(1.6);
  expect(far.dazed).toBe(0);
  expect(boss.dazed).toBe(0);
  close.dazed = 0;
  s.time += 0.3;
  tick();
  expect(close.dazed).toBe(0);
  s.time += 2;
  tick();
  expect(s.staff.murmuring(s.time)).toBe(false);
  s.time += 10;
  s.upgrades[murmur] = 5;
  tick();
  s.time += 0.5;
  tick();
  expect(far.dazed).toBeCloseTo(2.6);
});
