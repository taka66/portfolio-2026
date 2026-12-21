import { personalSkill } from "./growth";
import { Levitation } from "./levitation";
import { beat, takes, performer, stageAt, type Stage } from "./musicVideo";
import { lemon, fizz, wine } from "./specials";
import { VintageCar } from "./car";
import type { Guest, Point, Shift } from "./game";
import { staffMenu, staffSource, toast } from "./staff";
import { clearTables } from "./tables";

export type MuneLook = "ivory" | "plum";
export function muneArt(name: string, look: MuneLook) {
  return look === "plum" ? name + "-plum" : name;
}

export const riff = toast + staffMenu.length,
  stir = riff + 1,
  vintage = riff + 2,
  mv = riff + 3,
  chai = riff + 4,
  levitate = riff + 5;
export const muneSource = staffSource + staffMenu.length;
export const muneMenu = [
  [
    "スラップベース",
    "Slap bass",
    "移動しながら低音を3連発。最後の一音は威力2倍",
    "Three shockwaves as you move. Double damage on the last beat.",
  ],
  [
    "高速ステア",
    "Whirlwind stir",
    "近くの客の足元に竜巻を起こし、周りの客を引き寄せて連続攻撃",
    "Stir up a tornado under a guest. Pull others in for repeated hits.",
  ],
  [
    "ポンコツドライブ",
    "Vintage ride",
    "移動中に愛車で客をはね、排気ガスで追っ手を攻撃。たまに爆発して自分もHP−10",
    "Drive through guests and leave exhaust behind. A rare explosion costs you 10 HP.",
  ],
  [
    "MVカメラマン",
    "Music video shoot",
    "大型カメラを担いで4秒間撮影。KawaとAsaが交互に音波を放ち、Lv.3で最後に3人で範囲攻撃",
    "Film for 4s. Kawa and Asa trade sound waves and finish with a trio blast at Lv.3.",
  ],
  [
    "俺のマサラチャイ",
    "My masala chai",
    "携帯コンロでチャイを沸かす。1秒後、香りで周りの一般客を誘導。強化で範囲と時間がアップ",
    "Brew chai on a portable stove. After 1s the aroma draws regular guests. Level up for wider, longer attraction.",
  ],
  [
    "教祖降臨",
    "Divine levitation",
    "髪を結び、印を結んで空中浮遊。敵全体に弱ダメージを5回与える。強化で威力アップ",
    "Tie your hair, form a hand seal and levitate. Hit all enemies lightly five times. Level up for more damage.",
  ],
] as const;
export const munePaths = [
  {
    key: "director",
    id: mv,
    name: ["MV監督", "MV director"],
    effect: [
      "画角に客を収めるほど音波を強化。5人同時に撮ると最後に全員集合！",
      "Frame more guests to amplify the band. Capture five together for a cast finale.",
    ],
    skills: [mv, riff],
  },
  {
    key: "bar",
    id: stir,
    name: ["世界一のバーテンダー", "Master bartender"],
    effect: [
      "ステアでカクテルを作る。レモンで足止め、泡で範囲拡大、赤ワインで延焼。3種で乾杯！",
      "Stir a cocktail. Lemon stuns, champagne widens the splash, wine ignites. Mix all three for a toast!",
    ],
    skills: [stir, riff],
  },
  {
    key: "garage",
    id: vintage,
    name: ["旧車マニア", "Vintage tuner"],
    effect: [
      "走行中に大きく曲がるとドリフト攻撃。3回改造で故障しても爆発ダメージなし",
      "Turn sharply to drift and upgrade your ride. Three upgrades protect you from breakdown damage.",
    ],
    skills: [vintage, riff],
  },
] as const;
export const ingredients = [lemon, fizz, wine] as const;
export const frameWidth = 180,
  frameHeight = 126;
type Pulse = Point & {
  start: number;
  radius: number;
  hit: Set<Guest>;
  loud: boolean;
  band?: boolean;
  gain?: number;
};
type Twister = Point & { start: number; radius: number; tick: number };
export class MuneSkills {
  car = new VintageCar();
  levitation = new Levitation();
  pot?: Point & { start: number; end: number; radius: number };
  private nextBrew = 0;
  scent(g: Guest, time: number) {
    const pot = this.pot;
    if (pot && time >= pot.start + 1 && time < pot.end && g.kind !== 4 &&
        Math.hypot(g.x - pot.x, g.y - pot.y) <= pot.radius) return pot;
  }
  path?: (typeof munePaths)[number];
  framed = 0;
  bestShot = 0;
  finaleUntil = 0;
  private transformAt = -Infinity;
  transform(id: number, time: number) {
    if (this.path?.id === id && time - this.transformAt >= 1)
      this.transformAt = time;
  }
  transformFrame(time: number, reduce: boolean) {
    const age = time - this.transformAt;
    if (!this.path || age < 0 || age >= 0.48 || reduce) return;
    return munePaths.indexOf(this.path) * 4 + Math.floor(age / 0.12);
  }
  private mix(s: Shift, w: Twister) {
    const u = s.upgrades,
      full = ingredients.every((id) => u[id] > 0);
    const radius = w.radius + (u[fizz] ? 82 : 32);
    s.fx(
      w,
      radius,
      full ? "#ffd34c" : u[wine] ? "#ff607a" : "#70ffee",
      full ? "CHEERS!" : "MIX!",
      0.55,
    );
    s.sound(full ? "cheers" : "pop");
    for (const g of s.guests) {
      if (g.hp <= 0 || Math.hypot(w.x - g.x, w.y - g.y) > radius + g.r)
        continue;
      if (u[lemon] && g.kind !== 4) g.dazed = Math.max(g.dazed, 1.5);
      if (u[wine]) s.ignite(g, muneSource + 1);
      if (full) s.drinks.glasses.push({ x: g.x, y: g.y, age: 0 });
      s.damage(g, s.power * (full ? 3 : 1.3), muneSource + 1);
    }
    if (full) s.spotlight.gain(s.time, 12);
  }
  throwFace = 1;

  drunkenStep(s: Shift, outfit: MuneLook, reduce: boolean) {
    if (
      s.time >= s.traits.until ||
      !s.moving ||
      reduce ||
      s.hurt > 0.62 ||
      s.drinks.show ||
      s.encore.cut ||
      s.costume
    )
      return;
    const look = s.drinks.getLook(s);
    const row = look ? look + 1 : outfit === "plum" ? 1 : 0;
    // The stagger takes one and a half normal strides. Keep the phase through throws.
    return { row, frame: Math.floor((s.stride * 2) / Math.PI) % 6 };
  }

  // Four walking frames, then idle, wind-up, release and recoil.
  body(s: Shift, reduce: boolean) {
    if (!reduce && s.hurt > 0.62) return { frame: 7, face: s.face };
    if (s.throwing > 0) return { frame: 6, face: this.throwFace };
    if (!reduce && s.cool > 0 && s.cool < 0.085) {
      let nearest = 220;
      let face = s.face;
      for (const g of s.guests) {
        if (g.hp <= 0) continue;
        const distance = Math.hypot(g.x - s.p.x, g.y - s.p.y);
        if (distance >= nearest) continue;
        nearest = distance;
        face = Math.sign(g.x - s.p.x) || s.face;
      }
      if (nearest < 220) return { frame: 5, face };
    }
    return {
      frame: s.moving && !reduce ? Math.floor((s.stride * 2) / Math.PI) % 4 : 4,
      face: s.face,
    };
  }

  stage?: Stage;
  nextShoot = 0;
  private shoot(s: Shift, level: number) {
    const t = s.time;
    if (
      !s.comedy.act &&
      !this.stage &&
      !this.levitation.active(t) &&
      t >= this.nextShoot &&
      !this.car.riding &&
      !s.encore.cut &&
      !s.drinks.show &&
      !s.spotlight.superMove.live(t) &&
      s.guests.some(
        (g) => g.hp > 0 && Math.hypot(g.x - s.p.x, g.y - s.p.y) < 180,
      )
    ) {
      this.stage = stageAt(s.p, t);
      this.transform(mv, t);
      this.bestShot = 0;
      s.cast(muneSource + 3);
      this.nextShoot = t + 17 - level;
      s.fx(s.p, 60, "#ff5073", "● REC", 0.7);
    }
    const stage = this.stage;
    if (!stage) return;
    const age = t - stage.start;
    if (age >= takes * beat) {
      this.stage = undefined;
      this.framed = 0;
      return;
    }
    if (this.path?.key === "director") {
      stage.x = s.p.x + (frameWidth / 2) * s.face;
      stage.y = s.p.y;
      this.framed = 0;
      for (const g of s.guests)
        if (
          g.hp > 0 &&
          Math.abs(g.x - stage.x) <= frameWidth / 2 &&
          Math.abs(g.y - stage.y) <= frameHeight / 2
        )
          this.framed++;
    }
    this.bestShot = Math.max(this.bestShot, this.framed);
    if (age < stage.count * beat) return;
    const right = stage.count++ % 2 === 1;
    const loud = stage.count === takes;
    if (loud && level >= 3) {
      s.floor.burst(s, stage, 230, 2.5, "FINAL CUT!", "#5dfbe0", muneSource + 3);
    }
    if (loud && this.bestShot >= 5) {
      this.finaleUntil = t + 1.15;
      s.floor.burst(s, stage, 225, 3, "ALL CAST!", "#ffd94c", muneSource + 3);
      s.sound("cheers");
    }
    for (const side of loud ? [false, true] : [right]) {
      this.pulses.push({
        ...performer(stage, side),
        start: t,
        radius: personalSkill.shoot(level),
        loud,
        band: true,
        gain: 1 + Math.min(5, this.framed) * 0.2,
        hit: new Set(),
      });
    }
    s.sound(loud ? "mvEnd" : right ? "mvLead" : "mvRhythm");
  }

  pulses: Pulse[] = [];
  wind?: Twister;
  nextRiff = 0;
  nextStir = 0;
  start = -10;
  action = 0;
  beats = 0;
  pose(time: number, reduce: boolean) {
    const age = time - this.start;
    if (age < 0 || age >= 0.84) return;
    return (
      this.action * 4 +
      (reduce ? 1 : Math.floor(age * (this.action ? 19 : 10)) % 4)
    );
  }
  tick(s: Shift, dt: number) {
    const { p, time: t, upgrades: u, guests } = s;
    if (this.pot && t >= this.pot.end) this.pot = undefined;
    if (u[chai] && t >= this.nextBrew && guests.some(g => g.hp > 0 && g.kind !== 4 && Math.hypot(g.x - p.x, g.y - p.y) <= personalSkill.chai(u[chai]))) {
      this.pot = { x: p.x, y: p.y, start: t, end: t + 3 + u[chai], radius: personalSkill.chai(u[chai]) };
      this.nextBrew = t + 13;
      s.sound("stir");
      s.fx(p, 30, "#ffcc80", "CHAI", 0.7);
    }
    this.levitation.tick(s, u[levitate], muneSource + 5);
    if (u[mv]) this.shoot(s, u[mv]);
    if (!u[riff] && !u[stir] && !this.pulses.length) return;
    const reach = personalSkill.riff(u[riff]);
    if (
      !this.levitation.active(t) &&
      t - this.start >= 0.84 &&
      ((u[riff] && t >= this.nextRiff) || (u[stir] && t >= this.nextStir))
    ) {
      let nearest: Guest | undefined,
        range = 265;
      for (const g of guests) {
        const d = Math.hypot(g.x - p.x, g.y - p.y) - g.r;
        if (g.hp > 0 && d < range) {
          nearest = g;
          range = d;
        }
      }
      if (nearest && u[riff] && t >= this.nextRiff && range <= reach) {
        this.start = t;
        this.action = 0;
        this.beats = 3;
        s.cast(muneSource);
        this.nextRiff = t + 4.8 - 0.45 * u[riff];
      } else if (nearest && u[stir] && t >= this.nextStir) {
        this.start = t;
        this.action = 1;
        this.transform(stir, t);
        s.cast(muneSource + 1);
        this.nextStir = t + 6.6 - 0.5 * u[stir];
        this.wind = {
          x: nearest.x,
          y: nearest.y,
          start: t,
          radius: personalSkill.stir(u[stir]),
          tick: 0,
        };
        s.sound("stir");
      }
    }
    if (this.beats && t - this.start >= (3 - this.beats) * 0.26) {
      const loud = --this.beats === 0;
      this.pulses.push({
        x: p.x,
        y: p.y,
        start: t,
        radius: loud && u[riff] >= 2 && u[5] >= 2 ? 1040 : reach,
        loud,
        hit: new Set(),
      });
      s.sound(loud ? "slapEnd" : "slap");
    }
    for (const wave of this.pulses) {
      const front = Math.min(1, (t - wave.start) / 0.28) * wave.radius;
      for (const g of guests) {
        if (g.hp <= 0 || wave.hit.has(g)) continue;
        const d = Math.hypot(g.x - wave.x, g.y - wave.y);
        if (
          d <= front + g.r &&
          d >= front - g.r - Math.max(16, (dt * wave.radius) / 0.28)
        ) {
          wave.hit.add(g);
          s.damage(
            g,
            s.power *
              (wave.band ? 0.36 + 0.12 * u[mv] : 0.37 + 0.17 * u[riff]) *
              (wave.loud ? 2 : 1) *
              (wave.gain ?? 1),
            wave.band ? muneSource + 3 : muneSource,
          );
        }
      }
    }
    if (this.pulses.length)
      this.pulses = this.pulses.filter((w) => t - w.start < 0.28);
    const w = this.wind;
    if (!w) return;
    const age = t - w.start;
    if (u[stir] >= 2 && u[17] >= 2) {
      let distance = 300;
      let target: Guest | undefined;
      for (const g of guests) {
        const d = Math.hypot(g.x - w.x, g.y - w.y);
        if (g.hp > 0 && d > w.radius * 0.5 && d < distance) {
          target = g;
          distance = d;
        }
      }
      if (target) {
        w.x += ((target.x - w.x) * dt * 100) / distance;
        w.y += ((target.y - w.y) * dt * 100) / distance;
      }
    }
    if (age >= 1.6) {
      if (this.path?.key === "bar") this.mix(s, w);
      this.wind = undefined;
      return;
    }
    const hit = age >= w.tick;
    if (hit) w.tick += 0.32;
    for (const g of guests) {
      if (g.hp <= 0) continue;
      const dx = w.x - g.x,
        dy = w.y - g.y;
      if (Math.hypot(dx, dy) > w.radius + g.r) continue;
      if (g.kind !== 4) {
        const pull = Math.min(1, dt * 2.8);
        g.x += (dx - dy * 0.6) * pull;
        g.y += (dy + dx * 0.6) * pull;
        if (s.hasTables) clearTables(g, g.r, s.toppled);
        g.dazed = Math.max(g.dazed, 0.12);
      }
      if (hit) s.damage(g, s.power * (0.23 + u[stir] * 0.14), muneSource + 1);
    }
  }
}

export function drawMuneSkills(
  c: CanvasRenderingContext2D,
  s: Shift,
  reduce: boolean,
  stove?: HTMLImageElement,
) {
  const { wind: w, pulses, pot } = s.mune;
  if (pot && stove) {
    const age = s.time - pot.start;
    c.save();
    c.translate(Math.round(pot.x), Math.round(pot.y));
    if (age >= 1) {
      c.strokeStyle = "#ffcd8155";
      c.setLineDash([4, 9]);
      c.beginPath();
      c.arc(0, 0, pot.radius, 0, Math.PI * 2);
      c.stroke();
      for (let i = 0; i < 3; i++) {
        const f = reduce ? 0.4 : (age + i / 3) % 1;
        c.fillStyle = "rgba(255,224,173," + (1-f) + ")";
        for (let j = 0; j < 6; j++)
          c.fillRect((i-1)*8 + Math.round(3*Math.sin(f*6+j*0.7)), -19-Math.round(f*20)-j*2, 3, 3);
      }
    }
    c.drawImage(stove, -24, -32, 48, 48);
    c.restore();
  }
  if (s.mune.stage && s.mune.path?.key === "director") {
    const { x, y } = s.mune.stage;
    c.save();
    c.translate(x, y);
    c.strokeStyle = s.mune.framed >= 5 ? "#ffde4c" : "#fff";
    c.lineWidth = 2;
    for (const side of [-1, 1])
      for (const v of [-1, 1]) {
        const a = (side * frameWidth) / 2,
          b = (v * frameHeight) / 2;
        c.beginPath();
        c.moveTo(a - side * 22, b);
        c.lineTo(a, b);
        c.lineTo(a, b - v * 18);
        c.stroke();
      }
    c.fillStyle = "#ff3958";
    c.fillRect(-21, -frameHeight / 2, 6, 6);
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i < s.mune.framed ? "#ffda54" : "#473951";
      c.fillRect(-10 + i * 8, -frameHeight / 2, 6, 6);
    }
    c.restore();
  }
  if (!w && !pulses.length) return;
  c.save();
  for (const v of pulses) {
    const phase = Math.min(1, (s.time - v.start) / 0.28);
    const r = phase * v.radius;
    c.globalAlpha = 1 - phase * 0.6;
    c.strokeStyle = v.loud ? "#ffcb51" : v.band ? "#53eaff" : "#ff4487";
    c.lineWidth = v.loud ? 5 : 3;
    c.beginPath();
    c.arc(v.x, v.y, r, 0, 2 * Math.PI);
    c.stroke();
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3 + (reduce ? 0 : phase * 0.4);
      const x = Math.round(v.x + r * Math.cos(a)),
        y = Math.round(v.y + r * Math.sin(a));
      c.fillStyle = "#381434";
      c.fillRect(x - 4, y - 2, 9, 7);
      c.fillRect(x + 1, y - 12, 4, 14);
      c.fillStyle = "#fff5b3";
      c.fillRect(x - 3, y, 6, 4);
      c.fillRect(x + 1, y - 10, 2, 12);
      c.fillRect(x + 2, y - 10, 5, 3);
    }
  }
  if (w) {
    const age = s.time - w.start;
    c.globalAlpha = Math.min(0.85, (1.6 - age) * 4);
    if (s.mune.path?.key === "bar") {
      ingredients.forEach((id, i) => {
        if (!s.upgrades[id]) return;
        const a = (i * Math.PI * 2) / 3 + (reduce ? 0 : age * 5);
        c.fillStyle = ["#ffee58", "#82f5ff", "#ff446c"][i];
        c.beginPath();
        c.arc(
          w.x + w.radius * Math.cos(a),
          w.y + w.radius * Math.sin(a),
          6,
          0,
          2 * Math.PI,
        );
        c.fill();
      });
    }
    c.strokeStyle = "#44efed";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(w.x, w.y, w.radius, 0, 2 * Math.PI);
    c.stroke();
    for (let i = 0; i < 120; i++) {
      const f = i / 120,
        a = f * 31 - (reduce ? 0 : Math.floor(age * 22) * 0.65);
      const r = (0.1 + f * f * 0.8) * w.radius;
      c.fillStyle =
        Math.sin(a) < 0 ? "#359dc9" : i % 6 < 2 ? "#fffce2" : "#7fffee";
      c.fillRect(
        Math.round(w.x + r * Math.cos(a)) - 5,
        Math.round(w.y + 16 - 78 * f + r * 0.22 * Math.sin(a)),
        10,
        4,
      );
    }
  }
  c.restore();
}
