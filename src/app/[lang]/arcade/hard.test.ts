import { expect, it } from "vitest";
import { Shift } from "./game";
import { hardUnlocked, releasedStages, playableHeroes } from "./ledger";
import { bartender } from "./counter";

function encounter(slot: number, id: Shift["id"] = "manager", hard = false) {
  const s = new Shift(0, id);
  s.hard = hard;
  s.time = 35;
  s.cool = s.night.nextWave = s.encore.nextSpecial = Infinity;
  Object.assign(s, {regularIndex: slot, spawn: 0});
  s.tick(1/60,0,0,true);
  s.spawn = Infinity;
  return s;
}

it("unlocks hard independently after each stage, including the last", () => {
  for (let i=0;i<=3;i++)
    expect(releasedStages.filter(stage=>hardUnlocked(i,stage))).toEqual(releasedStages.slice(0,i));
});
it("scales hard enemies, bosses, damage and cooldowns", () => {
  const normal = encounter(0), hard = encounter(0,"manager",true);
  for (const kind of [0,4]) {
    normal.add(kind); hard.add(kind);
    expect(hard.guests.at(-1)!.hp).toBeCloseTo(normal.guests.at(-1)!.hp*(kind===4?1.8:2));
  }
  expect(hard.guests[0].hp).toBeCloseTo(normal.guests[0].hp*2.6);
  expect(hard.attackInterval).toBe(0.7);
  hard.takeHit(10,0.5,0);
  expect(hard.hp).toBe(hard.maxHp-18);
});
it("prevents burst KOs on entry and counts only damage actually dealt", () => {
  const s=encounter(0), g=s.guests[0];
  s.damage(g,1e6); s.damage(g,1e6);
  expect(g.hp).toBe(Math.ceil(g.max/10));
  expect(s.totals[0]).toBeCloseTo(g.max-g.hp);
  s.time+=1.51;
  s.damage(g,1e6);
  expect(s.kills).toBe(1);
});
it.each([["manager","Megu"],["staff","Mune"],["asa","Mune"]] as const)("greets Rio with %s playing", (hero,host)=>{
  const s=encounter(2,hero);
  expect(s.arrival?.partner).toBe(host);
  expect(s.arrival?.who).toBe("rio");
  expect(playableHeroes).not.toContain("rio");
  for(let i=0;i<310;i++)s.tick(1/60,0,0,true);
  const g=s.guests.find(g=>g.special?.type==="rio")!;
  g.x=s.p.x-155;g.y=s.p.y;g.dazed=0;
  for(let i=0;i<100;i++)g.special!.tick(s,g,1/60);
  expect(g.special!.shots.length).toBe(3);
});
it.each(["street", "club"])("starts Nana in combat without a toast in %s", stage => {
  for (const hero of ["manager", "dj"] as const) {
    const s = new Shift(0, hero);
    s.street = stage === "street";
    s.floor.club = stage === "club";
    s.time = 35;
    s.cool = s.night.nextWave = s.encore.nextSpecial = Infinity;
    // The izakaya rotation starts one slot ahead of the karaoke bar.
    Object.assign(s, { regularIndex: s.street ? 10 : 11, spawn: 0 });
    s.tick(1 / 60, 0, 0, true);
    expect(s.arrival).toBeUndefined();
    const nana = s.guests.find(g => g.special?.type === "nana")!;
    expect(nana.hostileAt).toBe(s.time);
    const hp = s.hp;
    nana.x = s.p.x;
    nana.y = s.p.y;
    s.tick(1 / 60, 0, 0, true);
    expect(s.hp).toBeLessThan(hp);
  }
});
it("holds Nana outside combat for five rounds with Tai",()=>{
  const s=encounter(4,"dj");
  expect(playableHeroes).not.toContain("nana");
  expect(s.arrival?.partner).toBe("Tai");
  const rounds=new Set<number>();
  for(let i=0;i<420;i++){
    if (s.arrival!.drinking) rounds.add(s.arrival!.round);
    expect(s.guests).not.toContain(s.arrival!.guest);
    s.tick(1/60,0,0,true);
  }
  expect([...rounds]).toEqual([1,2,3,4,5]);
  for(let i=0;i<20;i++)s.tick(1/60,0,0,true);
  expect(s.guests.some(g=>g.special?.type==="nana")).toBe(true);
});
it("serves drinks from both ends of the counter without duplicating the player",()=>{
  const s=new Shift(0,"asa");
  s.p.x=626; expect(bartender(s,true)?.name).toBe("Mune");
  s.p.x=380; expect(bartender(s,true)?.name).toBe("Megu");
  expect(new Shift().dualStaff).toBe(false);
  expect(new Shift(0,"staff").dualStaff).toBe(false);
});

it.each([2,4])("continues from the meeting point without teleporting (slot %i)", slot => {
  const s = encounter(slot,"asa");
  const guest = s.arrival!.guest;
  const startX = guest.x;
  for (let i=0; i<100; i++) s.tick(1/60,0,0,true);
  expect(guest.x).toBeGreaterThan(startX + 100);
  for (let i=0; i<400 && s.arrival; i++) {
    const {x,y} = guest;
    s.p.x=x; s.p.y=y;
    s.tick(1/60,0,0,true);
    expect(Math.hypot(guest.x-x,guest.y-y)).toBeLessThan(5);
  }
  expect(s.guests).toContain(guest);
  expect(s.hp).toBe(s.maxHp);
});

it.each([
  [120, 2, 2.6],
  [300, 2.625, 3.55],
  [480, 3.25, 4.5],
  [540, 3.25, 4.5],
])("scales newly spawned crowds and regulars at %is without buffing existing guests", (time, crowd, regular) => {
  const spawn = (hard: boolean) => {
    const s = new Shift();
    s.hard = hard;
    s.add(0);
    const first = s.guests[0].max;
    s.time = time - 1/60;
    s.spawn = 0;
    s.boss = 5;
    s.cool = s.night.nextWave = s.encore.nextSpecial = Infinity;
    s.tick(1/60,0,0,true);
    expect(s.guests[0].max).toBe(first);
    const hoodie = s.guests.find(g => g.special?.type === "hoodie")!;
    s.add(2);
    const mob = s.guests.at(-1)!;
    s.add(4);
    return [mob.max, hoodie.max, s.guests.at(-1)!.max];
  };
  const normal = spawn(false), hard = spawn(true);
  expect(hard[0]).toBeCloseTo(normal[0] * crowd);
  expect(hard[1]).toBeCloseTo(normal[1] * regular);
  expect(hard[2]).toBeCloseTo(normal[2] * 1.8);
});

it("speeds up the charge without extending its reach or shortening the next windup cycle", () => {
  const s = encounter(0, "manager", true);
  const g = s.guests[0], r = g.special!;
  g.x = 150;
  g.y = s.p.y;
  g.dazed = 0;
  r.angle = 0;
  r.enter("dash");
  const run = (frames: number) => {
    for (let i = 0; i < frames; i++) r.tick(s, g, 1/60);
  };
  run(6);
  expect(g.x - 150).toBeCloseTo(52.8);
  run(23);
  expect(r.action).toBe("brake");
  expect(g.x - 150).toBeCloseTo(246.4);
  run(58);
  expect(r.action).toBe("walk");
  run(7);
  expect(r.action).not.toBe("walk");
});

it.each([
  [120, 18, 1.3],
  [300, 21, 1.45],
  [480, 23, 1.6],
  [540, 23, 1.6],
])("ramps contact damage and regular pursuit at %is without speeding up crowds", (time, loss, pace) => {
  for (const hard of [false, true]) {
    const s = encounter(0, "manager", hard);
    s.time = time - 1/60;
    s.boss = 5;
    const g = s.guests[0];
    Object.assign(g, { x: s.p.x - 100, y: s.p.y, dazed: 0 });
    s.add(0);
    const mob = s.guests.at(-1)!;
    Object.assign(mob, { x: s.p.x + 100, y: s.p.y, skin: 0, dazed: 0 });
    const start = g.x, other = mob.x;
    s.tick(1/60, 0, 0, true);
    expect(g.x - start).toBeCloseTo(g.speed * (hard ? pace : 1) / 60);
    expect(other - mob.x).toBeCloseTo(mob.speed / 60);
    s.takeHit(10, 0.5, 0);
    expect(s.report.lost).toBe(hard ? loss : 10);
  }
});

function runRegularGroup(time: number, hard: boolean, stage = "bar") {
  const s = new Shift();
  s.hard = hard;
  s.street = stage === "street";
  s.floor.club = stage === "club";
  s.time = time;
  s.boss = [90, 210, 360, 480].filter(t => t <= time).length;
  s.hurt = s.cool = s.night.nextWave = s.encore.nextSpecial = s.floor.nextEvent = Infinity;
  s.spawn = 0;
  for (let frame = 0; frame < 900; frame++) s.tick(1 / 60, 0, 0, true);
  return s;
}

it.each(["bar", "street", "club"])("ramps hard regular groups from one to three in %s", stage => {
  for (const [time, count] of [[35, 1], [130, 2], [250, 3]]) {
    const s = runRegularGroup(time, true, stage);
    const enemies = s.guests.filter(g => g.special && g.hp > 0);
    expect(enemies).toHaveLength(count);
    expect(new Set(enemies.map(g => g.special!.type)).size).toBe(count);
    expect(s.arrival).toBeUndefined();
  }
});

it("keeps the solo rotation on normal even when the next guest is due", () => {
  const s = runRegularGroup(250, false);
  s.time = 280;
  s.spawn = 0;
  s.tick(1 / 60, 0, 0);
  expect(s.guests.filter(g => g.special)).toHaveLength(1);
});

it("keeps the scheduled bar boss without adding a fourth special on hard", () => {
  const s = runRegularGroup(450, true);
  s.time = 480;
  s.tick(1 / 60, 0, 0);
  expect(s.boss).toBe(4);
  expect(s.guests.some(g => g.kind === 4)).toBe(true);
  expect(s.guests.filter(g => g.special)).toHaveLength(3);
});
