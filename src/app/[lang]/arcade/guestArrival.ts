import type { Guest, Shift } from "./game";
import { djTrip } from "./dj";
import { servicePose } from "./service";
import { counterPose } from "./barCrew";
import { W } from "./field";

const approach = 1.35, sipTime = 0.95;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Only guests on the floor after the conversation can be targeted or scored.
export class GuestArrival {
  age = 0;
  readonly partner: "Megu" | "Mune" | "Tai";
  readonly hostX: number;
  side: number;
  readonly playerTai: boolean;
  readonly counter: boolean;
  constructor(readonly guest: Guest, readonly who: "rio" | "nana", s: Shift) {
    this.partner = who === "nana" ? "Tai" : (s.id === "manager" || s.isPing) ? "Megu" : "Mune";
    this.playerTai = s.isDj && who === "nana";
    this.counter = s.hasTables && who === "rio";
    this.hostX = this.counter
      ? this.partner === "Megu" ? counterPose(s.time,0,false,false).x
        : s.isStaff || s.isDj ? servicePose(s.time,s.isDj,false).x : 626
      : s.hasTables ? 664 : Math.min(710, Math.max(240, s.p.x + 90));
    this.side = this.playerTai && s.p.x < 125 ? 1 : -1;
    guest.x = (this.playerTai ? s.p.x : this.hostX) + this.side * 208;
    guest.y = this.playerTai ? s.p.y : 50;
  }
  get elapsed() { return this.age - approach; }
  get round() { return Math.min(5, Math.max(0, Math.floor(this.elapsed / sipTime) + 1)); }
  get leaving() { return clamp((this.elapsed - (this.who === "rio" ? 2.6 : sipTime * 5)) / 1.1); }
  get drinking() { return this.who === "nana" && this.elapsed >= 0 && !this.leaving; }
  get sip() { return this.drinking && this.elapsed % sipTime > 0.35; }
  tick(s: Shift, dt: number) {
    if (s.encore.cut) return false;
    const old = this.round;
    this.age += dt;
    if (this.who === "nana" && old !== this.round) s.sound("glass");
    const g = this.guest;
    if (this.playerTai && (s.p.x < 62 || s.p.x > W - 62)) this.side = s.p.x < 62 ? 1 : -1;
    const distance = (this.who === "rio" ? 62 : 45) + 160 * clamp(-this.elapsed / approach);
    const host = this.playerTai ? s.p : { x: this.hostX, y: this.counter ? 24 : 50 };
    const target = Math.max(22, Math.min(W-22, host.x + this.side * (distance + 48 * this.leaving)));
    const dx = target - g.x, dy = host.y + 42 * this.leaving - g.y;
    const f = Math.min(1, dt * 255 / (Math.hypot(dx, dy) || 1));
    g.x += dx * f;
    g.y += dy * f;
    return this.leaving >= 1;
  }
}

export function drawArrival(c: CanvasRenderingContext2D, a: GuestArrival, s: Shift,
  guest: HTMLImageElement, crew: HTMLImageElement, mune: HTMLImageElement,
  reduce: boolean, en: boolean,
  text: (line:string,x:number,y:number,color:string,size:number,maxWidth:number)=>void) {
  const { x, y } = a.guest;
  const t = a.elapsed;
  const walk = reduce ? 1 : Math.floor(a.age * 8) % 4;
  const moving = t < 0 || a.leaving > 0;
  const rio = a.who === "rio";
  const pose = (img: HTMLImageElement, frame: number, px: number, py: number, flip: boolean, size=70) => {
    const cell = img.width / 4;
    c.save();
    c.translate(Math.round(px), Math.round(py));
    if (flip) c.scale(-1,1);
    c.fillStyle = "#100a2455";
    c.beginPath();
    c.ellipse(0, size * 0.31, size * 0.29, 5, 0, 0, 2 * Math.PI);
    c.fill();
    c.drawImage(img, frame%4*cell, Math.floor(frame/4)*cell, cell, cell, -size/2, -size*0.64, size, size);
    c.restore();
  };
  const travel = clamp(a.age / approach) - a.leaving;
  let hx = a.hostX, hy = a.counter ? -57 : 50;
  if (a.playerTai) {
    hx = s.p.x;
    hy = s.p.y;
  } else if (a.counter) {
    c.save();
    c.beginPath();
    c.rect(hx-45,-156,90,102);
    c.clip();
    const megu = a.partner === "Megu";
    const reply = t >= 1.25 && !a.leaving;
    pose(megu ? crew : mune, megu ? (reply ? 35 : 16) : (reply ? 11 : 0), hx, -66, true, megu ? 62 : 72);
    c.restore();
  } else {
    const home = s.hasTables ? djTrip(s.time,reduce) ?? {x:760,y:-58} : {x:hx+115,y:40};
    hx = lerp(home.x,hx,travel);
    hy = lerp(home.y,hy,travel);
    if (rio) pose(a.partner === "Megu" ? crew : mune, a.partner === "Megu" ? 35 : t>1.25 ? 11 : 0, hx,hy,true);
    else pose(crew, moving ? walk : a.sip ? 11 : 9, hx, hy, !a.leaving, 76);
  }
  pose(guest, moving ? walk : rio ? (t < 1.25 ? 15 : 3) : a.sip ? 10 : 11,
    x, y, a.leaving ? a.side < 0 : a.side > 0);
  if (moving) return;
  if (rio) {
    if (t < 1.25) text(en ? "Hey, "+a.partner+"!" : a.partner+"、おつかれ！",x,y-47,"#fff0b6",13,144);
    else text(en ? "Hey, Rio!" : "Rio、おつかれ！",hx,hy-54,"#94ffe8",13,140);
  } else {
    text(en ? "Round "+a.round+"!" : a.round+"杯目！",x,y-47,"#ffdc75",13,88);
    if (!a.playerTai) drawToastMug(c,hx,hy,a.sip,-1);
  }
}

export function drawToastMug(c: CanvasRenderingContext2D, x: number, y: number, sip: boolean, side: number) {
  c.save();
  c.translate(Math.round(x+side*(sip ? 5 : 20)),Math.round(y-(sip ? 30 : 19)));
  if (sip) c.rotate(-side*0.9);
  c.fillStyle="#34172a"; c.fillRect(-5,-6,10,13);
  c.fillStyle="#ffad29"; c.fillRect(-4,-4,8,10);
  c.fillStyle="#fff4d0"; c.fillRect(-4,-5,8,3); c.fillRect(-3,-1,2,6);
  c.restore();
}
