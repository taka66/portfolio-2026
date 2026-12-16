import { expect, it } from "vitest";
import { Shift, tenSource } from "./game";
import {
  plush,
  kleiner,
  duel,
  tuna,
  dance,
  dream,
  drag,
  dragCrew,
  iqos,
  thumb,
  petToast,
  tenMenu,
} from "./ten";
import { heroes } from "@/lib/sales";
import { superRecipe } from "./ultimate";
import { round } from "./drinks";
function start() {
  const s = new Shift(0, "ten");
  s.street = true;
  s.time = 1;
  s.spawn = s.cool = Infinity;
  s.random = () => 0.65;
  s.add(0);
  const a = Object.assign(s.guests[0], {
    x: s.p.x + 48,
    y: s.p.y,
    hp: 5000,
    max: 5000,
    skin: 4,
    speed: 0,
  });
  return { s, a };
}
it("reserves all sweater skills for Ten and resists drink sway", () => {
  const { s } = start();
  for (const hero of heroes.filter((id) => id !== "ten"))
    expect(
      new Shift(0, hero)
        .available([])
        .every((id) => id < plush || id >= plush + tenMenu.length),
    ).toBe(true);
  expect(s.available([]).filter((id) => id >= plush)).toHaveLength(
    tenMenu.length,
  );
  s.upgrade(round);
  const y = s.p.y;
  s.tick(1 / 60, 1, 0);
  expect(s.p.y).toBe(y);
});
it("summons three animals and earns charge", () => {
  const { s, a } = start();
  s.equipStarter();
  s.upgrade(plush);
  s.upgrade(plush);
  for (let i = 0; i < 25; i++) s.tick(1 / 60, 0, 0);
  expect(s.ten.pets).toHaveLength(3);
  expect(a.hp).toBeLessThan(5000);
  expect(s.spotlight.charge).toBeGreaterThan(0);
});
it("throws ten empties even if the first target leaves", () => {
  const { s } = start();
  s.upgrade(kleiner);
  s.ten.tick(s, 0, tenSource);
  s.guests = [];
  for (let i = 0; i < 68; i++) {
    s.time += 1 / 60;
    s.ten.tick(s, 1 / 60, tenSource);
  }
  expect(s.shots.filter((b) => b.tenItem === "mini")).toHaveLength(10);
});
it("only challenges eligible male guests", () => {
  const { s, a } = start();
  s.upgrade(duel);
  a.skin = 5;
  s.ten.tick(s, 0, tenSource);
  expect(a.hp).toBe(5000);
  a.skin = 4;
  s.ten.tick(s, 0, tenSource);
  expect(a.dazed).toBeGreaterThan(2);
  expect(a.hp).toBeLessThan(5000);
});
it.each([tuna, dance, drag, iqos, thumb])(
  "deals damage from skill %i",
  (id) => {
    const { s } = start();
    s.upgrade(id);
    for (let i = 0; i < 175; i++) s.tick(1 / 60, 0, 0);
    expect(s.totals[tenSource + id - plush]).toBeGreaterThan(0);
  },
);
it("wakes under the white ceiling once, pausing the fight", () => {
  const { s } = start();
  s.upgrade(dream);
  s.takeHit(999, 0, 0);
  expect(s.hp).toBe(49);
  s.tick(1, 0, 0);
  expect(s.time).toBe(1);
  s.tick(1, 0, 0);
  expect(s.ten.sleeping).toBe(0);
  s.takeHit(999, 0, 0);
  expect(s.mode).toBe("lost");
});
it("activates the tuna circle from fan dance and bowls", () => {
  const { s, a } = start();
  expect(superRecipe(s).base).toBe(tuna);
  s.upgrades[dance] = s.upgrades[tuna] = 2;
  s.spotlight.tick(s);
  s.time += 1.1;
  s.spotlight.tick(s);
  expect(s.ten.circleUntil).toBeGreaterThan(s.time);
  expect(a.hp).toBeLessThan(5000);
});
it.each(heroes)(
  "gives %s alternate personal skills every fifth level",
  (id) => {
    const s = new Shift(0, id);
    s.equipStarter();
    s.level = 5;
    s.offer();
    expect(s.choices.filter((i) => i >= 20)).toHaveLength(2);
    expect(new Set(s.choices).size).toBe(3);
  },
);

it("closes Ten's eyes as drinks build charge, reopens on awakening and resets", () => {
  const { s } = start();
  for (const stage of [0, 1, 2]) {
    s.upgrade(round);
    expect(s.ten.expression(s)).toBe(stage);
  }
  s.spotlight.gain(s.time, 10);
  expect(s.ten.expression(s)).toBe(2);
  s.spotlight.tick(s);
  expect(s.ten.expression(s)).toBe(3);
  s.time += 6;
  s.spotlight.tick(s);
  expect(s.ten.expression(s)).toBe(0);
});
it("keeps all eight poses for each sweater and eye stage distinct", () => {
  const { s } = start();
  const frames = new Set<number>();
  for (let level = 1; level <= 6; level++) {
    s.upgrade(plush);
    s.spotlight.until = 0;
    for (const charge of [0, 40, 75, 100]) {
      s.spotlight.charge = charge;
      if (charge === 100) s.spotlight.until = s.time + 6;
      for (let pose = 0; pose < 8; pose++)
        frames.add(s.ten.sweaterFrame(s, pose));
    }
  }
  expect([...frames]).toEqual(
    Array.from({ length: 192 }, (_, i) => (i < 96 ? i : i + 20)),
  );
});
it("starts the full fan routine on each dance and holds a fixed pose for reduced motion", () => {
  const { s } = start();
  s.upgrade(dance);
  for (const time of [1, 14.37]) {
    s.time = time;
    s.ten.tick(s, 0, tenSource);
    expect(s.ten.danceUntil).toBeCloseTo(time + 2.4);
    for (let i = 0; i < 24; i++) {
      expect(s.ten.danceFrame(time + i / 10, false)).toBe(100 + (i % 12));
      expect(s.ten.danceFrame(time + i / 10, true)).toBe(101);
    }
  }
});
it("continues the turn across all ten super beats", () => {
  const { s } = start();
  for (let beat = 0; beat < 10; beat++) {
    s.time = 3 + beat * 0.5;
    s.ten.magic(s, tenSource, beat);
    expect(s.ten.danceFrame(s.time, false)).toBe(
      100 + (Math.floor(beat * 4.8) % 12),
    );
  }
});
it("keeps the three original friends and stops at six", () => {
  const { s } = start();
  for (let i = 0; i < 6; i++) {
    expect(s.available([])).toContain(plush);
    s.upgrade(plush);
  }
  expect(s.available([])).not.toContain(plush);
  s.ten.tick(s, 0, tenSource);
  expect(s.ten.pets).toHaveLength(6);
});
it("sends the rabbit past the nearest guest to a distant target", () => {
  const { s, a } = start();
  s.upgrades[plush] = 4;
  const far = { ...a, x: s.p.x + 300 };
  s.guests.push(far);
  for (let i = 0; i < 40; i++) {
    s.ten.tick(s, 1 / 60, tenSource);
    s.time += 1 / 60;
  }
  expect(far.hp).toBeLessThan(far.max);
});
it("stuns nearby guests with the panda", () => {
  const { s, a } = start();
  s.upgrades[plush] = 5;
  a.x = s.p.x + 10;
  s.ten.tick(s, 0, tenSource);
  expect(a.dazed).toBe(1.1);
});
it("chains foxfire across three distinct guests", () => {
  const { s, a } = start();
  s.upgrades[plush] = 6;
  s.ten.tick(s, 0, tenSource);
  Object.assign(s.ten.pets[5], s.p);
  s.guests = Array.from({ length: 4 }, (_, i) => ({
    ...a,
    x: s.p.x + 10 + 95 * i,
  }));
  for (let i = 0; i < 5; i++) s.ten.pets[i].x = s.p.x - 100;
  s.ten.tick(s, 0, tenSource);
  expect(s.guests.map((g) => g.hp < g.max)).toEqual([true, true, true, false]);
});
it("offers Ten's round at level three and serves friends in order", () => {
  const { s } = start();
  s.equipStarter();
  s.level = 3;
  s.offer();
  expect(s.choices).toContain(petToast);
  s.pick(petToast);
  s.upgrades[plush] = 6;
  for (let i = 0; i < 7; i++) {
    s.time = 1 + i * 6;
    s.ten.tick(s, 0, tenSource);
    expect(s.ten.toastUntil.filter((t) => t > s.time)).toHaveLength(1);
    expect(s.ten.toastUntil[i % 6]).toBe(s.time + 6);
  }
});
it("serves the whole party during awakening, then resumes the normal order", () => {
  const { s } = start();
  s.upgrades[plush] = 6;
  s.upgrades[petToast] = 2;
  s.ten.tick(s, 0, tenSource);
  expect(s.ten.toastUntil).toEqual([7, 7, 0, 0, 0, 0]);
  s.time = 3;
  s.spotlight.until = 9;
  s.ten.tick(s, 0, tenSource);
  expect(s.ten.toastUntil).toEqual(Array(6).fill(9));
  s.time = 8;
  s.ten.tick(s, 0, tenSource);
  expect(s.ten.servedAt).toEqual(Array(6).fill(3));
  s.time = 9;
  s.spotlight.until = 0;
  s.ten.tick(s, 0, tenSource);
  expect(s.ten.toastUntil).toEqual([9, 9, 15, 15, 9, 9]);
});
function served(i: number) {
  const { s, a } = start();
  s.upgrades[plush] = 6;
  s.upgrades[petToast] = 3;
  s.guests = [];
  s.ten.tick(s, 0, tenSource);
  if (i >= 3) {
    s.time += 6;
    s.ten.tick(s, 0, tenSource);
  }
  s.guests = [a];
  s.ten.pets.forEach((pet, j) => {
    pet.x = s.p.x + (j === i ? 0 : -150);
  });
  a.x = s.p.x + 10;
  return { s, a };
}
it("shortens cat cooldown, doubles bear stun and doubles unicorn charge", () => {
  const { s, a } = served(0);
  s.ten.tick(s, 0, tenSource);
  const hp = a.hp;
  s.time += 0.5;
  s.ten.tick(s, 0, tenSource);
  expect(a.hp).toBeLessThan(hp);
  const bear = served(1);
  bear.s.ten.tick(bear.s, 0, tenSource);
  expect(bear.a.dazed).toBe(0.96);
  const unicorn = served(2);
  unicorn.s.ten.tick(unicorn.s, 0, tenSource);
  expect(unicorn.s.spotlight.charge).toBe(10);
});
it("extends rabbit range, panda shockwave and foxfire chains", () => {
  const rabbit = served(3);
  rabbit.a.x = rabbit.s.p.x + 405;
  rabbit.s.ten.tick(rabbit.s, 0.1, tenSource);
  expect(rabbit.s.ten.pets[3].x - rabbit.s.p.x).toBeCloseTo(76);
  const panda = served(4);
  const other = { ...panda.a, x: panda.s.p.x + 120, r: 5 };
  panda.s.guests.push(other);
  panda.s.ten.tick(panda.s, 0, tenSource);
  expect(other.dazed).toBe(1.1);
  const { s, a } = served(5);
  s.guests = Array.from({ length: 6 }, (_, j) => ({ ...a, x: a.x + j * 95 }));
  s.ten.tick(s, 0, tenSource);
  expect(s.guests.map((g) => g.hp < g.max)).toEqual([
    true,
    true,
    true,
    true,
    true,
    false,
  ]);
});
function branch(id: number) {
  const { s, a } = start();
  s.equipStarter();
  s.level = 4;
  s.xp = s.need;
  s.tick(1 / 60, 0, 0);
  expect(s.choosingPath).toBe(true);
  expect(s.canRedraw).toBe(false);
  s.redraw();
  expect(s.choices).toEqual([petToast, kleiner, dance]);
  s.pick(id);
  expect(s.mode).toBe("pick");
  expect(s.choosingPath).toBe(false);
  expect(s.upgrades[id]).toBe(1);
  s.pick(s.choices[0]);
  expect(s.mode).toBe("play");
  return { s, a };
}
it("evolves each pet after two drinks and replays the parade once per awakening", () => {
  const { s, a } = branch(petToast);
  for (let lv = 6; lv <= 18; lv += 3) {
    s.level = lv;
    s.offer();
    expect(s.choices).toContain(plush);
    s.pick(plush);
  }
  s.upgrades[petToast] = 3;
  const tick = (t: number) => {
    s.time = t;
    s.ten.tick(s, 1 / 60, tenSource);
  };
  tick(2);
  tick(8);
  expect(s.ten.evolved).toBe(0);
  tick(14);
  expect(s.ten.evolved).toBe(3);
  tick(20);
  expect(s.ten.evolved).toBe(6);
  expect(s.ten.paradeUntil).toBe(26);
  const hp = a.hp;
  tick(26);
  expect(a.hp).toBeLessThan(hp);
  expect(s.ten.paradeUntil).toBe(0);
  s.spotlight.until = 35;
  tick(29);
  tick(30);
  expect(s.ten.paradeUntil).toBe(35);
});
it("throws a radial volley on the third drinking move", () => {
  const { s } = branch(kleiner);
  s.upgrades[duel] = 1;
  s.upgrades[drag] = 1;
  for (const t of [3, 5, 7, 10]) {
    s.time = t;
    s.ten.tick(s, 1 / 60, tenSource);
  }
  expect(s.ten.rounds).toBe(0);
  expect(
    s.shots.filter((x) => x.tenItem === "mini").length,
  ).toBeGreaterThanOrEqual(10);
});
it("leaves a damaging ring behind when moving away", () => {
  const { s, a } = branch(dance);
  s.upgrades[duel] = 0;
  s.upgrades[plush] = 0;
  s.ten.tick(s, 1 / 60, tenSource);
  const hp = a.hp;
  s.p.x += 200;
  s.time += 1;
  s.ten.tick(s, 1 / 60, tenSource);
  expect(a.hp).toBeLessThan(hp);
  const after = a.hp;
  s.time += 4;
  s.ten.tick(s, 1 / 60, tenSource);
  expect(a.hp).toBe(after);
});
it("plays four entrance poses, hits on contact and respects reduced motion", () => {
  const { s, a } = start();
  s.upgrades[plush] = 6;
  a.x = s.p.x + 500;
  s.ten.tick(s, 1 / 60, tenSource);
  for (let i = 0; i < 6; i++) {
    expect(
      [1, 1.15, 1.3, 1.45].map((t) => s.ten.petFrame(i, t, false)),
    ).toEqual([0, 1, 2, 3].map((f) => 4 * i + f));
    expect(s.ten.petFrame(i, 1.7, false)).toBeNull();
    expect(s.ten.petFrame(i, 1, true)).toBeNull();
  }
  a.x = s.p.x + 10;
  s.time = 2;
  s.ten.tick(s, 1 / 60, tenSource);
  expect(s.ten.petFrame(0, 2, false)).toBe(2);
  expect(s.ten.petFrame(0, 2.16, false)).toBe(3);
});
it("animates all six evolved forms on the parade beat", () => {
  const { s } = branch(petToast);
  s.upgrades[plush] = 6;
  s.upgrades[petToast] = 3;
  for (const t of [2, 8, 14, 20]) {
    s.time = t;
    s.ten.tick(s, 1 / 60, tenSource);
  }
  for (let i = 0; i < 6; i++) {
    expect(
      [20, 20.2, 20.3, 20.4].map((t) => s.ten.petFrame(i, t, false)),
    ).toEqual([2, 3, 0, 1].map((f) => 24 + 4 * i + f));
  }
});

it.each([-1, 1])("keeps Mune anchored on side %i through a turn", (side) => {
  const { s, a } = start();
  a.x = s.p.x + side * 48;
  s.upgrade(drag);
  s.ten.tick(s, 0, tenSource);
  expect(s.ten.dragSide).toBe(side);
  s.face = side === 1 ? -1 : 1;
  for (let i = 1; i < 48; i++) {
    s.time = 1 + i / 20;
    s.p.x += s.face;
    s.ten.tick(s, 0.05, tenSource);
    expect(s.ten.dragging(s.time)).toBe(true);
    const m = s.ten.dragPose(s.p, s.time);
    const dx = side * (m.x - s.p.x) - m.handX;
    const dy = m.y - s.p.y - m.handY;
    expect(Math.hypot(dx, dy)).toBeCloseTo((75 / 96) * Math.hypot(22, 3));
  }
  expect(a.hp).toBeLessThan(5000);
  expect(s.ten.dragging(s.ten.poseUntil)).toBe(false);
});

it("rotates through all six companions with distinct contact effects", () => {
  const { s, a } = start();
  s.upgrade(drag);
  s.add(0);
  const other = s.guests[1];
  for (const name of ["Mune", "Megu", "Kawa", "Asa", "Tai", "Fuji", "Mune"]) {
    a.burn = undefined;
    a.dazed = 0;
    s.ten.tick(s, 0, tenSource);
    expect(dragCrew[s.ten.dragIndex].name).toBe(name);
    const at = s.ten.dragPose(s.p, s.time);
    Object.assign(a, { x: at.x, y: at.y });
    Object.assign(other, { x: at.x + 60, y: at.y, r: 8, hp: 5000 });
    const hp = a.hp;
    const tips = s.tips;
    s.ten.tick(s, 0, tenSource);
    expect(other.hp < 5000).toBe(name === "Kawa" || name === "Fuji");
    expect(a.dazed === 1.5).toBe(name === "Asa");
    expect(!!a.burn).toBe(name === "Tai");
    if (name === "Mune") expect(hp - a.hp).toBe(Math.round(s.power * 1.05));
    s.time += 0.4;
    s.ten.tick(s, 0, tenSource);
    expect(s.tips - tips).toBe(name === "Megu" ? 1 : 0);
    s.time += 13;
  }
});
