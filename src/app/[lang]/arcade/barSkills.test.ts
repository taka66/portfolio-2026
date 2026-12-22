import { expect, it } from "vitest";
import { Shift, barSource, caps, menu, tomoSource } from "./game";
import { barMenu, coverMegu, coverMune, kiss, outburst, squat } from "./barSkills";
import { skillGuide } from "./guideData";
import { chiIcon, chiMenu, laugh } from "./chi";

it("maps all Chi icons, including the two-column base poses", () => {
  expect(Array.from({length:chiMenu.length}, (_,i) => {
    const {sheet, columns, index} = chiIcon(laugh+i);
    return [sheet, columns, index];
  })).toEqual([
    ["chi-extra",4,15], ["chi-base",2,3], ["chi",4,5], ["chi",4,7],
    ["chi",4,9], ["chi",4,11], ["chi-base",2,1], ["chi-extra",4,3],
    ["chi-extra",4,5], ["chi-extra",4,7], ["chi-boxer",3,0], ["chi-stumbler",3,0],
  ]);
});

function setup(id: number) {
  const s = new Shift(0, id >= coverMune ? "tomo" : "staff");
  s.time = 3;
  s.random = () => 0.8;
  s.add(0,0);
  const g = Object.assign(s.guests[0], {x:s.p.x+50, y:s.p.y, hp:5000, max:5000});
  s.upgrades[id] = 1;
  s.hp = 50;
  function run(seconds: number) {
    for (let i=0;i<Math.round(seconds*60);i++) {
      if (s.isStaff) s.staff.tick(s,1/60);
      else s.tomoPlayer.tick(s,tomoSource);
      s.time += 1/60;
    }
  }
  return {s,g,run};
}

it("keeps the new upgrades in the right hero's guide and pool", () => {
  expect(menu.slice(squat,coverMegu+1)).toEqual(barMenu);
  expect(menu.length).toBe(caps.length);
  for (const hero of ["staff","tomo","chi"] as const) {
    const ids = hero === "staff" ? [squat,outburst,kiss] : hero === "tomo" ? [coverMune,coverMegu] : [];
    for(const pool of [skillGuide(hero).personal, new Shift(0,hero).available([])])
      expect(pool.filter(id=>id>=squat && id<=coverMegu)).toEqual(ids);
  }
});

it("heals and hits on both rises with one invulnerable squat sequence", () => {
  const {s,run}=setup(squat);
  run(1.1);
  expect(s.hurt).toBeGreaterThan(0);
  expect(s.hp).toBe(54);
  expect(s.report.healed).toBe(4);
  expect(s.report.bySkill.get(barSource)).toMatchObject({uses:1,hits:2});
});
it("waits for a threatening guest before screaming", () => {
  const {s,g,run}=setup(outburst);
  run(0.1);
  expect(s.barSkills.action).toBeUndefined();
  g.vip=true;
  run(2);
  expect(g.dazed).toBeGreaterThan(1);
  expect(s.totals[barSource+1]).toBeGreaterThan(0);
});
it.each(["ally","KO","boss","vip"])("resolves a flying kiss once for %s", outcome => {
  const {s,g,run}=setup(kiss);
  s.random=()=>outcome==="KO"?0.8:0.3;
  if(outcome==="boss") g.kind=4;
  if(outcome==="vip") g.vip=true;
  run(0.4);
  expect(s.barSkills.flights).toHaveLength(1);
  expect(g.hp).toBe(5000);
  run(0.45);
  expect(s.barSkills.flights).toHaveLength(0);
  expect(s.traits.buddies.length).toBe(outcome==="ally"?1:0);
  expect(s.kills).toBe(outcome==="KO"?1:0);
  if(outcome==="ally" || outcome==="KO") expect(g.hp).toBeLessThanOrEqual(0);
  else expect(g.hp).toBe(5000-3*s.power);
});
it("alternates the two relief shifts without drawing two Tomos", () => {
  const {s,g,run}=setup(coverMune);
  s.upgrades[coverMegu]=1;
  run(1);
  expect(s.barSkills.action?.id).toBe(coverMune);
  expect(s.hp).toBe(57);
  expect(s.totals[barSource+3]).toBeGreaterThan(0);
  run(2.8);
  expect(s.barSkills.action?.id).toBe(coverMegu);
  expect(s.totals[barSource+4]).toBeGreaterThan(0);
  expect(g.dazed).toBeGreaterThan(1);
});

it("uses a dedicated four-frame sequence for each upgrade", async () => {
  const { barFrame } = await import("./barSkillArt");
  for (const [id, first, end] of [
    [squat, 0, 1.2], [outburst, 4, 0.9], [kiss, 8, 0.9],
    [coverMune, 0, 1.65], [coverMegu, 4, 1.65],
  ]) {
    const frames = new Set<number>();
    for (let t = 0; t < end; t += 1/60) frames.add(barFrame(id, t, false));
    expect([...frames]).toEqual([first, first+1, first+2, first+3]);
    expect(frames.has(barFrame(id, 0, true))).toBe(true);
  }
});
