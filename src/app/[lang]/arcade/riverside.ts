import { causes } from "./combat";
import { clamp, W } from "./field";
import type { Point, Shift } from "./game";

const bath = { x: 799, y: 31 };
const grill = { x: 568, y: 35 };
const fires = [
  { x: 226, y: 214 },
  { x: 618, y: 356 },
];
const radius = 38;
const sunset = 180,
  night = 300;
const near = (a: Point, b: Point, r: number) =>
  Math.hypot(a.x - b.x, a.y - b.y) <= r;
const inFire = (p: Point) => fires.some((f) => near(f, p, radius));

export class Riverside {
  bathReady = 0;
  bbqReady = 0;
  fedUntil = 0;
  private nextBurn = night;
  tick(s: Shift, dt: number, source: number) {
    const { time: t, p } = s;
    if (t >= sunset && t - dt < sunset)
      s.night.announce(s, ["夕暮れの川辺", "Sunset by the river"]);
    if (t >= night - 4 && t - dt < night - 4)
      s.night.announce(s, [
        "まもなく点火！ 赤い円から離れて",
        "Campfires! Leave the red circles",
      ]);
    if (p.y >= 498) p.x = Math.min(W - 15, p.x + dt * 38);
    for (const g of s.guests)
      if (
        g.y >= 498 &&
        g.y <= 550 &&
        g.x < W - 15 &&
        !s.encore.cut &&
        g.kind !== 4
      )
        g.x = Math.min(W - 15, g.x + dt * 38);
    if (t >= this.bathReady && near(p, bath, 46) && s.hp < s.maxHp) {
      this.bathReady = t + 45;
      const heal = Math.min(25, s.maxHp - s.hp);
      s.hp += heal;
      s.fx(p, 44, "#83ffe9", "+" + heal + " HP", 1);
      s.sound("xp");
    }
    if (t >= this.bbqReady && near(p, grill, 45)) {
      this.bbqReady = t + 40;
      this.fedUntil = t + 10;
      s.fx(p, 46, "#ffcc6a", "BBQ +20%", 1);
      s.sound("cheers");
    }
    if (t < this.nextBurn) return false;
    this.nextBurn = t + 0.8;
    for (const g of s.guests)
      if (g.hp > 0 && inFire(g)) s.damage(g, 24, source);
    return !s.hurt && !s.encore.cut && inFire(p) && s.takeHit(6, 0.55, 0.08, causes.fire);
  }
}

export function drawRiver(
  c: CanvasRenderingContext2D,
  s: Shift,
  reduce: boolean,
) {
  const river = s.river!;
  const t = s.time,
    motion = reduce ? 0 : t;
  const dusk = clamp((t - sunset) / 60, 0, 1);
  const dark = clamp((t - 240) / 60, 0, 1);
  c.save();
  c.fillStyle = "rgba(30,22,50,0.19)";
  c.fillRect(-150, -173, 1160, 796);
  c.fillStyle = "rgba(232,93,27," + dusk * (1 - dark) * 0.36 + ")";
  c.fillRect(-150, -173, 1160, 796);
  c.fillStyle = "rgba(7,12,58," + dark * 0.73 + ")";
  c.fillRect(-150, -173, 1160, 796);
  function glow(x: number, y: number, r: number, alpha: number) {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, "rgba(255,169,53," + alpha + ")");
    light.addColorStop(1, "rgba(255,112,24,0)");
    c.fillStyle = light;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  if (dark) {
    for (const x of [75, 365]) {
      glow(x, -8, 112, dark * 0.68);
      c.fillStyle = "rgba(255,199,94," + dark * 0.55 + ")";
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 9; j++)
          c.fillRect(x - 14 + i * 5, -44 + j * 7, 4, 6);
    }
    for (let i = 0; i < 36; i++) {
      c.fillStyle =
        "rgba(244,255,136," +
        dark * (0.5 + 0.38 * Math.sin(i + motion * 2)) +
        ")";
      c.fillRect(
        Math.floor(((i * 193) % 990) - 60 + 8 * Math.sin(i + motion)),
        Math.floor(((i * 53) % 370) + 60 + 6 * Math.cos(motion + i)),
        3,
        3,
      );
    }
  }
  c.fillStyle = "#abf7ff88";
  for (let i = 0; i < 55; i++)
    c.fillRect(
      Math.floor((i * 137 + motion * 55) % 1160) - 150,
      506 + ((i * 37) % 70),
      6 + (i % 14),
      2,
    );
  for (const [spot, ready, label] of [
    [bath, river.bathReady, "+HP"],
    [grill, river.bbqReady, "BBQ"],
  ] as const) {
    c.textAlign = "center";
    c.font = "bold 13px monospace";
    c.fillStyle = "#120c23da";
    c.fillRect(spot.x - 22, spot.y + 17, 44, 18);
    c.fillStyle = ready > t ? "#c2bdce" : spot === bath ? "#77ffe1" : "#ffcf72";
    c.fillText(
      ready > t ? Math.ceil(ready - t) + "s" : label,
      spot.x,
      spot.y + 31,
    );
  }
  if (t >= night - 4)
    for (const { x, y } of fires) {
      c.beginPath();
      c.arc(x, y, radius, 0, Math.PI * 2);
      c.strokeStyle = "#ff7655";
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = "#fa402b40";
      c.fill();
      if (t < night) continue;
      glow(x, y, 104 + 6 * Math.sin(motion * 6), 0.64);
      for (let i = 0; i < 12; i++) {
        c.fillStyle = i % 2 ? "#503539" : "#806058";
        c.fillRect(
          x + Math.round(22 * Math.cos(i * 0.524)) - 5,
          y + Math.round(11 * Math.sin(i * 0.524)) - 4,
          10,
          8,
        );
      }
      for (let i = -4; i <= 4; i++) {
        const h =
          8 -
          Math.abs(i) +
          Math.round(2 * Math.sin(Math.floor(motion * 9) + i * 4));
        for (let j = 0; j < h; j++) {
          c.fillStyle =
            j < h * 0.3 ? "#fff9a1" : j < h * 0.7 ? "#ffba32" : "#ff5320";
          c.fillRect(x + 4 * i - 2, y - 4 * j, 4, 4);
        }
      }
      for (let i = 0; i < 7; i++) {
        c.fillStyle = "#ffdc72";
        c.fillRect(
          x + ((i * 23) % 31) - 15,
          y - 24 - Math.floor((motion * 31 + i * 11) % 32),
          2,
          3,
        );
      }
    }
  c.restore();
}
