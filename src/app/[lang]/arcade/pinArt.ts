import type { Point } from "./game";
import { bowling, dropAt, flight, golf, landing, pinfall, release, scatter, type PinPlay } from "./pingPins";

// P i n f a l l, with a single pixel between glyphs.
const letters = [
  [30,17,17,30,16,16,16], [2,0,6,2,2,2,7], [0,0,22,25,17,17,17],
  [3,4,4,15,4,4,4], [0,0,14,1,15,17,15], [6,2,2,2,2,2,7], [6,2,2,2,2,2,7],
];
const widths = [5,3,5,4,5,3,3];
const counts = [[2,6,2,2,7], [7,1,7,4,7], [7,1,7,1,7]];
function pinfallLabel(c: CanvasRenderingContext2D, p: Point, count: number, dir: number) {
  c.save();
  let x = Math.round(p.x) - 34;
  const y = Math.round(p.y) - 65;
  c.fillStyle = "#28182e";
  c.fillRect(x-4,y-3,76,20);
  c.fillStyle = "#fc7957";
  c.fillRect(x-4,y+17,76,2);
  c.fillStyle = "#fff194";
  letters.forEach((rows,i) => {
    rows.forEach((bits,row) => {
      for (let col=0;col<widths[i];col++)
        if (bits & (1 << (widths[i]-col-1))) c.fillRect(x+col*2,y+row*2,2,2);
    });
    x += (widths[i]+1)*2;
  });
  if (count > 0) {
    const cx = Math.round(p.x) + 48 * dir;
    c.fillStyle = "#28182e";
    c.fillRect(cx - 10,y + 27,20,28);
    c.fillStyle = count === 3 ? "#ff8863" : "#fff194";
    counts[count-1].forEach((bits,row) => {
      for (let col=0;col<3;col++)
        if (bits & (4 >> col)) c.fillRect(cx - 6 + col*4,y+31+row*4,4,4);
    });
  }
  c.restore();
}

export function drawPins(c: CanvasRenderingContext2D, p: Point, play: PinPlay, age: number,
  dir: number, reduce: boolean, sprite: (frame:number,x:number,y:number,size:number,face?:number)=>void,
  sewingPin: (frame: 0 | 1, x: number, y: number) => void) {
  const {skill,aim} = play;
  const pose = (frame: number) => sprite(frame,p.x,p.y-10,72,dir);
  if (skill === pinfall) {
    pose(play.hits === 3 ? 11 : reduce ? 10 : age < 0.15 ? 8 : age < 0.32 ? 9 : 10);
    pinfallLabel(c,p,play.hits,dir);
    return;
  }
  if (skill === scatter) {
    pose(age < 0.18 ? 7 : 3);
    play.drops.forEach((at,i) => {
      const t = age - dropAt(i);
      if (t < -0.26 || t > 0.36) return;
      const x = Math.round(at.x), y = Math.round(at.y + (reduce ? 0 : Math.min(t,0)*230));
      if (i%3 === 1) sewingPin(i%2 ? 0 : 1, x, y-13);
      else sprite(i%3 === 0 ? 15 : 13,x,y-12,32);
    });
    return;
  }
  const u = flight(age);
  const ball = play.ball(u);
  const frame = reduce ? 0 : age < 0.22 ? 0 : age < release ? 1 : 2;
  if (skill === bowling) {
    const t = reduce ? 0 : Math.max(0, (age-landing)*2);
    for (let row=0; row<4; row++) for (let col=0; col<=row; col++) {
      const side = col-row/2;
      if (reduce && play.hits) continue;
      c.save();
      c.translate(aim.x+dir*((row-1.5)*13+t*(32+row*10)),aim.y+side*(15+t*38)-8-38*t*(1-t));
      c.rotate(dir*t*(side<0?-4:4));
      sprite(13,0,0,26);
      c.restore();
    }
    if (play.start && !play.hits) {
      c.save();
      c.translate(ball.x,ball.y);
      if (!reduce) c.rotate(dir*u*8);
      sprite(12,0,0,38);
      c.restore();
    }
    pose(frame);
  } else if (skill === golf) {
    sprite(14,aim.x+5,aim.y-24,64);
    if (play.start && !play.hits) {
      const y = ball.y - (reduce ? 0 : 240*u*(1-u));
      c.fillStyle = "#33234b88";
      c.fillRect(ball.x-4,ball.y,8,3);
      c.fillStyle = "white";
      c.fillRect(Math.round(ball.x)-3,Math.round(y)-3,6,6);
    }
    pose(play.hits ? 7 : 4+frame);
  }
}
