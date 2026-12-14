import type { Shift } from "./game";
import { projectile } from "./projectiles";

export type Team = 3 | 4 | 5 | 6;
const beat = 60 / 144;
const colors = ["#ffce52", "#ee68ff", "#53f5ef", "#ffe570"];
export class Relay {
  id: Team = 3;
  started = -Infinity;
  private step = -1;
  private power = 0;
  begin(g: Shift, id: Team) {
    this.id = id;
    this.started = g.time;
    this.step = -1;
    this.power = g.power;
  }
  beats(t: number) {
    return (t - this.started) / beat;
  }
  live(t: number) {
    return t - this.started < beat * 5;
  }
  tick(g: Shift, source: number) {
    if (!this.live(g.time)) return;
    const n = Math.floor(this.beats(g.time));
    if (n <= this.step) return;
    this.step = n;
    const id = this.id,
      finale = n === 4;
    const toast = (id === 3 || id === 5 || id === 6) && n === 0;
    // A pair of offset volleys, or the whole crew's closing salvo.
    if ((id === 3 && (n === 1 || n === 3)) || (id === 6 && finale)) {
      const count = id === 6 ? 24 : 12;
      for (let i = 0; i < count; i++) {
        const angle = ((i + (n === 3 ? 0.5 : 0)) * 2 * Math.PI) / count;
        g.shots.push({
          ...g.p,
          vx: 315 * Math.cos(angle),
          vy: 315 * Math.sin(angle),
          life: 0.75,
          source,
        });
      }
      g.sound("throw");
    }
    if (toast) g.sound("glass");
    if (id === 4 || id === 6)
      g.sound(finale ? "slapEnd" : n % 2 ? "bass" : "slap");
    if (id === 5 && (n === 2 || finale)) g.sound(n === 2 ? "glass" : "bass");
    if (id === 6 && finale) {
      g.shake = Math.max(g.shake, 0.25);
      g.sound("cheers");
    }
    const damage =
      id === 3
        ? [1, 0, 0, 0, 2]
        : id === 4
          ? [1, 1, 1, 1, 3]
          : id === 5
            ? [0, 0, 1, 0, 2]
            : [1, 1, 2, 2, 7];
    if (!toast && !damage[n]) return;
    g.fx(
      g.p,
      finale ? 360 : 110 + n * 45,
      colors[id - 3],
      finale && id === 6 ? "LAST CALL!" : "",
      0.4,
    );
    for (const a of g.guests) {
      if (a.hp <= 0) continue;
      if (toast) {
        if (a.kind !== 4) a.dazed = Math.max(a.dazed, id === 5 ? 1.75 : 1.25);
        g.spotlight.shots++;
        g.drinks.glasses.push({ x: a.x, y: a.y, age: 0 });
      }
      if (damage[n]) g.damage(a, this.power * damage[n], source);
    }
  }
}
export function drawRelay(
  c: CanvasRenderingContext2D,
  g: Shift,
  props: HTMLImageElement,
  reduce: boolean,
) {
  const r = g.spotlight.relay;
  if (!r.live(g.time)) return;
  const age = r.beats(g.time);
  const t = reduce ? Math.floor(age) : age;
  const n = Math.floor(t),
    f = t - n;
  c.save();
  c.translate(g.p.x, g.p.y);
  if (r.id === 4 || r.id === 6) {
    // A pair of pixel equalizers pulses out from the player on each bass hit.
    for (const sign of [-1, 1]) {
      for (let j = -9; j <= 9; j++) {
        const height = 4 + Math.floor(6 + 6 * Math.sin(j * 1.4 + n * 2));
        c.fillStyle = (n + j) % 2 ? "#f54fbe" : "#50fff0";
        c.fillRect(
          sign * (48 + Math.round(f * 150)),
          j * 10 - height / 2,
          5,
          height,
        );
      }
    }
  }
  if (r.id === 5 || r.id === 6) {
    const count = r.id === 6 ? 3 : 8;
    const radius =
      r.id === 6
        ? n === 4
          ? 36 + f * 160
          : 126 - 22 * t
        : 50 + Math.sin((t * Math.PI) / 2) * 18;
    for (let i = 0; i < count; i++) {
      const a =
        (i * 2 * Math.PI) / count - Math.PI / 2 + (reduce ? 0 : t * 0.5);
      const x = Math.round(radius * Math.cos(a)),
        y = Math.round(radius * Math.sin(a));
      projectile(
        c,
        props,
        r.id === 5 && i % 2 ? "ice" : "shot",
        count === 3 ? 42 : 28,
        x,
        y,
      );
    }
  }
  if (r.id === 6 && n === 4 && !reduce) {
    for (let i = 0; i < 30; i++) {
      const angle = (i * Math.PI) / 15;
      const radius = 38 + f * (100 + 12 * (i % 7));
      c.fillStyle = colors[i % 4];
      c.fillRect(
        Math.round(radius * Math.cos(angle)),
        Math.round(radius * Math.sin(angle) + f * f * 35),
        4,
        7,
      );
    }
  }
  c.restore();
}
