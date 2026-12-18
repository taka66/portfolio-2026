import type { Guest, Point, Shift } from "./game";
import type { Regular } from "./regulars";
import { clamp, W, H } from "./field";

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const warning = 0.72;
export class Maltese {
  position?: Point;
  private origin = { x: 0, y: 0 };
  private facing = 1;
  private duration = 0;
  private hit = false;
  private home(g: Guest, dir: number) {
    return {
      x: clamp(g.x + dir * 28, 12, W - 12),
      y: clamp(g.y + 12, 12, H - 12),
    };
  }
  tick(r: Regular, s: Shift, g: Guest, dt: number) {
    const p = s.p;
    if (r.action === "walk") r.dir = g.x < p.x ? 1 : -1;
    const home = this.home(g, r.dir);
    const dog = (this.position ??= home);
    const t = r.age;
    if (r.action === "walk" || r.action === "drink") {
      this.facing = r.dir;
      Object.assign(dog, home);
      if (r.action === "walk") {
        if (t >= 1.1 && distance(p, g) < 285) {
          r.enter("drink");
          s.sound("glass");
        }
      } else if (t >= 1.2) {
        this.origin = { ...dog };
        r.aim = { x: p.x, y: p.y };
        this.facing = p.x >= dog.x ? 1 : -1;
        this.duration = Math.max(0.32, distance(dog, p) / 390);
        this.hit = false;
        r.enter("point");
      }
    } else if (r.action === "point") {
      if (t >= warning) {
        r.enter("pounce");
        s.sound("throw");
      }
    } else if (r.action === "pounce") {
      const f = Math.min(1, t / this.duration);
      dog.x = this.origin.x + (r.aim.x - this.origin.x) * f;
      dog.y = this.origin.y + (r.aim.y - this.origin.y) * f;
      if (f === 1) r.enter("fetch");
      if (!this.hit && distance(p, dog) < 21) {
        this.hit = true;
        return 12;
      }
    } else if (r.action === "fetch") {
      const d = distance(home, dog);
      if (d <= dt * 270) {
        Object.assign(dog, home);
        r.enter("walk");
      } else {
        this.facing = home.x > dog.x ? 1 : -1;
        dog.x += ((home.x - dog.x) * dt * 270) / d;
        dog.y += ((home.y - dog.y) * dt * 270) / d;
      }
    }
    return 0;
  }
  draw(
    c: CanvasRenderingContext2D,
    r: Regular,
    step: number,
    reduce: boolean,
    sprite: (f: number, x: number, y: number, w: number) => void,
  ) {
    const dog = this.position;
    if (!dog) return;
    const frame =
      r.action === "walk"
        ? 8 + (reduce ? 0 : Math.floor(step))
        : r.action === "point"
          ? r.age < 0.2
            ? 15
            : 13
          : r.action === "pounce"
            ? 14
            : r.action === "fetch"
              ? 8 + (reduce ? 0 : Math.floor(r.age * 12) % 4)
              : 12;
    c.save();
    if (r.action === "point") {
      c.lineWidth = 2;
      c.strokeStyle = "#ffcc72";
      c.setLineDash([5, 4]);
      c.beginPath();
      c.moveTo(dog.x, dog.y);
      c.lineTo(r.aim.x, r.aim.y);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.arc(r.aim.x, r.aim.y, 21, 0, Math.PI * 2);
      c.fillStyle = "#ff534842";
      c.fill();
      c.stroke();
    }
    c.translate(dog.x, dog.y);
    c.fillStyle = "#1f102977";
    c.beginPath();
    c.ellipse(0, 11, 14, 3, 0, 0, Math.PI * 2);
    c.fill();
    c.scale(this.facing, 1);
    const lift =
      !reduce && r.action === "pounce"
        ? Math.sin((Math.PI * r.age) / this.duration) * 14
        : 0;
    sprite(frame, -20, -20 - lift, 40);
    c.restore();
  }
}
