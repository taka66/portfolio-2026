import type { Guest, Shift } from "./game";
import { pinfall } from "./pingPins";

export const rivalry = pinfall + 1;
export const rivalryCard = [
  "仁義なき争い", "Battle for Asa",
  "KawaとAsaを取り合う。腕組みスキップで突撃、悲しみで攻撃力アップ、3人で乾杯して回復のどれか",
  "Compete with Kawa for Asa. Skip arm in arm, turn tears into power or share a healing drink.",
] as const;
export const invitation = 1.8;
const skipDuration = 2.4;
type Answer = "ping" | "kawa" | "all";
const answers: Answer[] = ["ping", "kawa", "all"];

export class Rivalry {
  answer?: Answer;
  private resolved = false;
  private hit = new Set<Guest>();
  constructor(readonly start: number) {}

  skipping(time: number) {
    return this.answer === "ping" && time < this.start + invitation + skipDuration;
  }

  tick(s: Shift, rank: number, source: number) {
    const t = s.time - this.start - invitation;
    if (t < 0) return false;
    if (!this.answer) {
      this.answer = answers[Math.floor(s.random() * answers.length)];
      s.sound("ping");
    }
    if (this.answer === "ping") {
      if (t >= skipDuration) return true;
      s.hurt = Math.max(s.hurt, 0.12);
      for (const g of s.guests) {
        if (g.hp <= 0 || this.hit.has(g) || Math.hypot(g.x-s.p.x,g.y-s.p.y) > 46 + g.r) continue;
        this.hit.add(g);
        s.fx(g, 30, "#ff96bb", "", 0.38);
        s.damage(g, g.kind === 4 ? s.power * (6 + rank * 2) :
          Math.ceil(g.hp / s.ping.multiplier(g,s.time)), source);
      }
      return false;
    }
    if (!this.resolved && t >= 0.95) {
      this.resolved = true;
      if (this.answer === "kawa") {
        s.ping.sorrowUntil = s.time + 6 + 2 * rank;
        s.sound("stir");
        s.fx(s.p, 50, "#ff957c", "", 0.75);
      } else {
        s.hp = Math.min(s.maxHp, s.hp + 10 + 5 * rank);
        s.spotlight.gain(s.time, 5 * rank);
        s.sound("cheers");
        s.fx(s.p, 56, "#ffcd60", "", 0.7);
      }
    }
    return t >= 2.25;
  }
}

type Pose = (frame:number,x:number,y:number,size:number,dir?:number)=>void;
export function drawRivalry(c: CanvasRenderingContext2D, s: Shift, scene: Rivalry, reduce: boolean, pose: Pose) {
  const {x,y} = s.p;
  const age = s.time - scene.start;
  const t = age - invitation;
  const dir = x > 700 ? -1 : 1;
  if (!scene.answer) {
    pose(0,x,y-10,72,dir);
    pose(1,x+dir*54,y-10,72,age<0.9 ? -dir : dir);
    pose(2,x+dir*110,y-10,72,dir);
  } else if (scene.answer === "ping") {
    const bounce = reduce ? 0 : Math.abs(Math.sin(t*Math.PI*3));
    const frame = reduce ? 5 : 4 + Math.floor(t*6+1)%4;
    pose(frame,x,y-10-9*bounce,80,s.face);
  } else if (scene.answer === "kawa") {
    const distance = reduce ? 0 : Math.min(1,t/1.6)*70;
    const step = reduce ? 0 : Math.floor(t*7)%4;
    c.save();
    c.globalAlpha *= Math.max(0, Math.min(1,(2-t)*2));
    pose(16+step,x+dir*(52+distance),y-10,72,dir);
    pose(20+step,x+dir*(110+distance),y-10,72,dir);
    c.restore();
    pose(t<0.45 ? 11 : t<0.95 ? 3 : 15,x,y-10,72,dir);
  } else {
    const drink = t > 0.95 && t < 1.95;
    const gap = !reduce && t>0.45 && t<0.95 ? 40 : 50;
    pose(drink ? 12 : 8,x,y-10,72,dir);
    pose(drink ? 13 : 9,x+dir*gap,y-10,72,dir);
    pose(drink ? 14 : 10,x+dir*gap*2,y-10,72,drink ? -dir : dir);
  }
}
