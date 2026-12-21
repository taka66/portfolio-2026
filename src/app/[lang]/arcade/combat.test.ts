import { expect, it } from "vitest";
import { causes, FrameBudget, guestCause } from "./combat";
import { Shift } from "./game";
import { profiles } from "./guests";
import { Regular } from "./regulars";

it("records only the HP actually lost and restored, with incoming direction",()=>{
  const s = new Shift();
  expect(s.report.healed).toBe(0);
  s.hard = true;
  s.takeHit(9,0.6,0,causes.decks,{x:s.p.x-10,y:s.p.y});
  expect(s.lastDamage).toMatchObject({amount:17,angle:Math.PI,name:causes.decks.name});
  s.hp += 5;
  expect(s.report.healed).toBe(5);
  s.takeHit(500,0.6,0,causes.fire);
  expect(s.mode).toBe("lost");
  expect(s.report.lost).toBe(s.maxHp+5);
  expect(s.report.hits).toBe(2);
  expect(s.lastDamage?.name).toEqual(causes.fire.name);
});
it("records a single cast and two KOs without counting overkill",()=>{
  const s=new Shift();
  s.cast(5);
  for(let i=0;i<2;i++){
    s.add(0);
    const guest=s.guests[i];
    guest.hp=5;
    s.damage(guest,1000,5);
    s.damage(guest,1000,5);
  }
  expect(s.report.bySkill.get(5)).toEqual({uses:1,hits:2,kos:2});
  expect(s.report.biggest).toBe(5);
  expect(s.totals[5]).toBe(10);
  expect(new Shift().report.bySkill.size).toBe(0);
});
it("identifies a dish still in flight after Daisuke moves on to the next one",()=>{
  const s=new Shift();
  s.add(0);
  const g=s.guests[0];
  g.role=profiles.findIndex(p=>p.name[0]==="Daisuke");
  const r=g.special=new Regular("daisuke");
  r.dishIndex=3;
  r.shots.push({...s.p,frame:14,angle:0,age:0,hit:false});
  expect(r.tick(s,g,1/60)).toBe(9);
  expect(guestCause(g,true).name[0]).toBe("Daisuke・焼肉");
  expect(guestCause(g,false).name[0]).toBe("Daisuke・接触");
});
it("shortens Rio's cue by 30% and accelerates notes by 25% in hard mode",()=>{
  for(const hard of [false,true]){
    const s=new Shift();
    s.hard=hard;
    s.add(0);
    const g=s.guests[0];
    const r=g.special=new Regular("rio");
    r.enter("chord");
    r.angle=0;
    const cue = hard ? 0.49 : 0.7;
    r.tick(s,g,cue - 0.01);
    expect(r.shots).toHaveLength(0);
    r.tick(s,g,0.02);
    expect(r.shots).toHaveLength(3);
    r.tick(s,g,0.1);
    expect(r.shots[1].x-g.x).toBeCloseTo(hard ? 21.875 : 17.5);
  }
});
it("reduces visuals only after sustained slow frames and waits before restoring them",()=>{
  const b=new FrameBudget();
  b.sample(5000);
  expect(b.light).toBe(false);
  for(let i=0;i<25;i++)b.sample(40);
  expect(b.light).toBe(true);
  for(let i=0;i<190;i++)b.sample(16);
  expect(b.light).toBe(true);
  for(let i=0;i<64;i++)b.sample(16);
  expect(b.light).toBe(false);
});
