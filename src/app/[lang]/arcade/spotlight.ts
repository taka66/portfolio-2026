import { Ultimate, superRecipe } from "./ultimate";
import type { Shift } from "./game";
import { bass, slips } from "./djSkills";
import { riff, stir, muneSource, muneMenu } from "./mune";
import { bike, toast } from "./staff";
import { spice } from "./drinks";
import { fizz } from "./specials";

export const signature = [
  {
    base: riff,
    partner: 5,
    level: 2,
    name: ["生音セッション", "Live session"],
    effect: ["最後の一音が店中に響く", "Final beat hits the whole room"],
  },
  {
    base: stir,
    partner: spice,
    level: 2,
    name: ["スパイスハリケーン", "Spice hurricane"],
    effect: ["竜巻が客を追って移動する", "Tornado hunts down guests"],
  },
  {
    base: bike,
    partner: toast,
    level: 2,
    name: ["飲み放題パレード", "Open bar parade"],
    effect: [
      "単車から左右にビールを飛ばす",
      "Spray beer on both sides of the bike",
    ],
  },
  {
    base: slips,
    partner: bass,
    level: 2,
    name: ["万馬券的中", "Long shot"],
    effect: [
      "爆音と同時に馬券を全方向に投げる",
      "Bass drops fling tickets in every direction",
    ],
  },
  {
    base: fizz,
    partner: 3,
    level: 2,
    name: ["シャンパンの雨", "Champagne rain"],
    effect: [
      "定期的に全方向へ泡が弾ける",
      "Pop a ring of bubbles every few seconds",
    ],
  },
] as const;
export const spotlightSource = muneSource + muneMenu.length;
export const labels = [
  ["泥酔店長", "Closing spirit"],
  ["今夜は帰さない", "One more round"],
  ["全盛期の俺", "Back in my prime"],
  ["もう一軒いこう", "One more bar"],
  ["生音と電子音", "Live remix"],
  ["付き合えよ！", "Drink with me!"],
  ["LAST CALL", "LAST CALL"],
] as const;
export const lines = [
  ["今の、誰の分だっけ？", "Whose drink was that?"],
  ["全員、グラス持った？", "Glasses up!"],
  ["昔の俺を知らねぇだろ？", "You should’ve seen me back then!"],
  ["Megu、全員に一杯！", "Megu, serve the house!"],
  ["Tai、俺に合わせろ！", "Tai, follow my lead!"],
  ["一杯だけだって！", "Just one, Tai!"],
  ["これでラスト！", "Last round!"],
] as const;
const cast = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]];
export class Spotlight {
  superMove = new Ultimate();
  charge = 0;
  until = 0;
  rest = 0;
  next = 0;
  count = 0;
  team = 0;
  nextTeam = 0;
  cue = -1;
  cutUntil = 0;
  nextSpray = 0;
  nextPop = 0;
  shots = 0;
  visitors = 0;
  seen = 0;
  get active() {
    return this.until > 0;
  }
  gain(t: number, n: number) {
    if (t >= this.rest && !this.active)
      this.charge = Math.min(100, this.charge + n);
  }
  private play(g: Shift, id: number) {
    this.cue = id;
    this.cutUntil = g.time + 1.18;
    g.hurt = Math.max(g.hurt, 1.25);
    g.sound(id === 6 ? "jackpot" : id === 2 || id === 4 ? "bass" : "cheers");
    g.fx(g.p, 180, ["#ffbb4e", "#49ffec", "#ff56bf"][id % 3], "", 0.6);
  }
  private burst(g: Shift, n: number, source: number) {
    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * i) / n + g.time;
      g.shots.push({
        ...g.p,
        vx: 315 * Math.cos(angle),
        vy: 315 * Math.sin(angle),
        life: 0.75,
        source,
      });
    }
  }
  tick(g: Shift) {
    const t = g.time,
      u = g.upgrades,
      hero = g.isStaff ? 1 : g.isDj ? 2 : 0;
    const move = this.superMove;
    if (!move.unlocked && move.ready(g)) {
      move.unlocked = true;
      this.charge = 100;
    }
    if (this.active && t >= this.until) {
      const wasSuper = move.started + 6 === this.until;
      this.until = 0;
      this.rest = t + 2;
      if (hero === 0) g.encore.sway = t + 1.6;
      else if (hero === 1) {
        g.hurt = Math.max(g.hurt, 0.8);
        g.staff.nextRound = Math.max(t + 2, g.staff.nextRound);
        g.fx(g.p, 24, "#84ffe3", "Zzz", 0.75);
      } else if (wasSuper)
        g.night.announce(g, ["……俺、水で。", "…Water for me."]);
      else
        g.night.announce(g, ["……ちょっと待って、腰が。", "…Hang on. My back."]);
    }
    if (
      !this.active &&
      this.charge >= 100 &&
      t >= this.rest &&
      (!move.unlocked || t >= g.encore.until) &&
      t > this.cutUntil &&
      g.guests.some((a) => a.hp > 0)
    ) {
      this.charge = 0;
      this.until = t + 6;
      this.count++;
      this.next = t;
      if (move.unlocked) move.begin(g);
      this.play(g, hero);
    }
    if (move.live(t)) move.tick(g, spotlightSource);
    else if (this.active && t >= this.next) {
      this.next = t + (hero === 2 ? 0.625 : 1);
      if (hero === 0) this.burst(g, 10, spotlightSource);
      else {
        const range = hero === 1 ? 210 : 310;
        g.fx(g.p, range, hero === 1 ? "#ffb336" : "#f345f9", "", 0.46);
        g.sound(hero === 1 ? "glass" : "bass");
        for (const a of g.guests)
          if (a.hp > 0 && Math.hypot(a.x - g.p.x, a.y - g.p.y) < range) {
            if (hero === 1) {
              if (a.kind !== 4) a.dazed = Math.max(a.dazed, 0.52);
              g.drinks.glasses.push({ x: a.x, y: a.y, age: 0 });
              this.shots++;
            }
            g.damage(a, g.power * (hero === 1 ? 1.4 : 0.82), spotlightSource);
          }
      }
    }
    if (
      t > this.cutUntil &&
      !move.live(t) &&
      t >= this.nextTeam &&
      g.chain >= 40 &&
      g.guests.some((a) => a.hp > 0) &&
      this.team < Math.floor(g.kills / 180)
    ) {
      const id =
        this.team % 3 === 2
          ? 6
          : [
              [3, 4],
              [5, 3],
              [4, 5],
            ][hero][this.team % 3];
      this.team++;
      this.nextTeam = t + 30;
      this.play(g, id);
      if (id === 4 || id === 6) {
        g.night.beats = 8;
        g.night.nextBeat = t;
      }
      if (id === 3 || id === 6) this.burst(g, 24, spotlightSource + 1);
      for (const a of g.guests)
        if (a.hp > 0) {
          if (id !== 4 && a.kind !== 4) a.dazed = Math.max(a.dazed, 1.25);
          if (id === 3 || id === 5) {
            this.shots++;
            g.drinks.glasses.push({ x: a.x, y: a.y, age: 0 });
          }
          g.damage(
            a,
            g.power * (id === 6 ? 7 : id === 4 ? 1 : 3),
            spotlightSource + 1,
          );
        }
    }
    if (
      g.staff.riding &&
      u[bike] >= 2 &&
      u[toast] >= 2 &&
      t >= this.nextSpray
    ) {
      this.nextSpray = t + 0.18;
      for (const vy of [-300, 300])
        g.shots.push({
          ...g.p,
          vx: 0,
          vy,
          life: 0.5,
          source: spotlightSource + 2,
        });
    }
    if (u[fizz] >= 2 && u[3] >= 2 && t >= this.nextPop && g.guests.length) {
      this.nextPop = t + 7;
      this.burst(g, 16, spotlightSource + 2);
      g.fx(g.p, 132, "#fff7bc", "", 0.5);
    }
  }
}

export function drawSpotlight(
  c: CanvasRenderingContext2D,
  g: Shift,
  art: HTMLImageElement,
  vw: number,
  vh: number,
  en: boolean,
  reduce: boolean,
  text: (str: string, x: number, y: number, col: string, size?: number) => void,
) {
  const s = g.spotlight,
    hero = g.isStaff ? 1 : g.isDj ? 2 : 0;
  const ultimate = s.superMove.live(g.time) ? superRecipe(g) : null;
  const color = ["#ffbd52", "#5dfada", "#ff68ad"][hero];
  const pct = s.active ? (s.until - g.time) / 6 : s.charge / 100;
  if (!g.floor.vibes) {
    c.fillStyle = "#1c102afa";
    c.fillRect(9, vh - 37, 108, 28);
    text(
      s.active
        ? (ultimate?.name ?? labels[hero])[+en]
        : s.superMove.unlocked
          ? "SUPER " + Math.floor(pct * 100) + "%"
          : [
              ["酔い度", "Spirit"],
              ["酒欲", "Cheers"],
              ["熱狂", "Hype"],
            ][hero][+en] +
            " " +
            Math.floor(100 * pct) +
            "%",
      63,
      vh - 21,
      color,
      12,
    );
    c.fillStyle = color;
    c.fillRect(13, vh - 16, 100 * pct, 4);
  }
  if (s.cutUntil <= g.time || s.cue < 0 || g.intro || g.encore.finish) return;
  const group = cast[s.cue],
    width = Math.min(vw * 0.84, 360),
    height = width / 4.5;
  const x = (vw - width) / 2,
    y = vh * 0.19;
  c.save();
  if (!reduce) c.translate(Math.max(0, s.cutUntil - g.time - 1) * vw * 4, 0);
  c.fillStyle = "#110824";
  c.fillRect(x - 2, y - 3, width + 4, height + 29);
  group.forEach((id, i) => {
    const w = width / group.length,
      sw = Math.min(612, (w / height) * 204);
    c.drawImage(
      art,
      (612 - sw) / 2,
      id * 204,
      sw,
      204,
      x + w * i,
      y,
      w,
      height,
    );
  });
  if (ultimate) {
    c.fillStyle = color;
    c.fillRect(x, y - 3, width, 3);
    c.fillRect(x, y + height + 24, width, 3);
    text("★ SUPER ★", vw / 2, y - 10, color, 15);
  }
  text(
    (ultimate?.name ?? labels[s.cue])[+en],
    vw / 2,
    y + height - 4,
    "#ffdf8b",
    19,
  );
  text(
    (ultimate?.line ?? lines[s.cue])[+en],
    vw / 2,
    y + height + 17,
    "#fff",
    13,
  );
  c.restore();
}
