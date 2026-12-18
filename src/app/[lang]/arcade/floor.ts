import { prices, shotCooldown } from "@/lib/arcadeBonus";
import { djThief, profiles } from "./guests";
import { grazeCooldown } from "@/lib/sales";
import type { Point, Shift } from "./game";
import { W, H, clamp } from "./field";

export const tickets = [
  {
    ids: [3, 9, 4],
    name: ["とりあえず乾杯", "First round"],
    perk: ["連射 +10%", "Faster throws"],
  },
  {
    ids: [10, 11, 9],
    name: ["女子会", "Girls' night"],
    perk: ["泡の範囲 +35%", "Wider splash"],
  },
  {
    ids: [12, 17, 16],
    name: ["酒豪の注文", "Heavy pour"],
    perk: ["攻撃 +15%", "Damage +15%"],
  },
  {
    ids: [13, 4, 9],
    name: ["休肝日", "Tea break"],
    perk: ["回収範囲 +60", "Pickup +60"],
  },
  {
    ids: [19, 10, 0],
    name: ["監督の打ち上げ", "Wrap party"],
    perk: ["ACTION! 威力2倍", "Double ACTION!"],
  },
  {
    ids: [18, 1, 0],
    name: ["朝までコース", "All night"],
    perk: ["160撃破でHP +5", "+5 HP every 160 KOs"],
  },
];
const cols = 16,
  rows = 10,
  dx = W / cols,
  dy = H / rows;
const colors = ["#24ffda", "#ff459e", "#a67cff", "#ffc34b"];
export class Floor {
  vibes = false;
  tiles = new Set<number>();
  fullUntil = 0;
  nextPulse = 0;
  nextEvent = 16;
  event = 0;
  lane = 0;
  start = -10;
  bonus = new Set<number>();
  receipt = -1;
  receiptUntil = 0;
  chain = 0;
  lastClose = -10;
  grazes = 0;
  critical = false;
  streak = 0;
  private karaoke = false;
  get club() { return this.karaoke; }
  set club(active: boolean) {
    this.karaoke = active;
    if (active) {
      this.vibes = false;
      this.tiles.clear();
      this.fullUntil = 0;
    }
  }
  tour = false;
  leg = 0;
  get percent() {
    return (this.tiles.size * 100) / (cols * rows);
  }
  light(at: Point) {
    if (this.club || !this.vibes || this.percent === 100) return;
    const x = clamp(Math.floor(at.x / dx), 0, cols - 1),
      y = clamp(Math.floor(at.y / dy), 0, rows - 1);
    // Expand to the closest unlit neighbour, even for a stationary build.
    for (let r = 0; r < cols; r++)
      for (let j = Math.max(0, y - r); j <= Math.min(rows - 1, y + r); j++) {
        for (let i = Math.max(0, x - r); i <= Math.min(cols - 1, x + r); i++) {
          if (Math.max(Math.abs(i - x), Math.abs(j - y)) !== r) continue;
          const k = j * cols + i;
          if (!this.tiles.has(k)) {
            this.tiles.add(k);
            return;
          }
        }
      }
  }
  lastAward = 0;
  lastTier = 0;
  private lastShot = -Infinity;
  private pendingShot = -Infinity;
  private canGraze(s: Shift) {
    return s.moving && !s.hurt && !s.staff.riding && !s.mune.car.riding;
  }
  // Award on the way out, so a shot headed straight at the player cannot score.
  pass(s: Shift, shot: { near?: boolean; grazed?: boolean }, distance: number, radius: number) {
    if (shot.grazed) return;
    if (distance < radius || !this.canGraze(s)) {
      shot.near = false;
    } else if (distance < radius + 14) {
      shot.near = true;
    } else if (shot.near) {
      shot.grazed = true;
      this.pendingShot = s.time;
    }
  }
  resolveShot(s: Shift) {
    if (this.pendingShot === s.time && this.canGraze(s) && s.time - this.lastShot >= shotCooldown)
      this.dodge(s, true);
    this.pendingShot = -Infinity;
  }
  dodge(s: Shift, projectile = false) {
    if (s.time - this.lastClose < grazeCooldown) return;
    if (projectile) this.lastShot = s.time;
    this.chain = s.time - this.lastClose < 6 ? this.chain + 1 : 1;
    this.lastClose = s.time;
    if (!s.daily && !s.endless) {
      this.grazes++;
      const key = projectile ? "shot" : "graze";
      const tier = Math.min(4, this.chain - 1);
      s.bonuses[key][tier]++;
      this.lastAward = prices[key][tier];
      this.lastTier = tier + 1;
    }
    this.critical = true;
    s.comboTime = Math.max(s.comboTime, 3.5);
    s.hitStop = 0.12;
    s.fx(
      s.p,
      70,
      "#ffe581",
      this.chain >= 5
        ? "DRUNKEN MASTER"
        : this.chain >= 3
          ? "PERFECT!"
          : "CLOSE!",
      0.68,
    );
    s.sound("zing");
  }
  burst(
    s: Shift,
    at: Point,
    r: number,
    power: number,
    label: string,
    color: string,
    source = 20,
  ) {
    s.fx(at, r, color, label, 0.58);
    for (const g of s.guests)
      if (g.hp > 0 && Math.hypot(g.x - at.x, g.y - at.y) < r) {
        g.dazed = Math.max(g.dazed, 0.55);
        s.damage(g, s.power * power, source);
      }
  }
  tick(s: Shift) {
    const t = s.time;
    if (this.tour && this.leg < 2 && t >= (this.leg + 1) * 200) {
      this.leg++;
      s.street = this.leg === 1;
      this.club = this.leg === 2;
      // A tour carries the crew across rooms, but venue effects end at the door.
      s.encore.shot = undefined;
      if (this.leg === 1)
        s.guests = s.guests.filter(
          (g) => !g.special || g.special.type === "hoodie" || g.special.type === "mohawk",
        );
      if (this.club) {
        s.night.beats = 0;
        s.guests = s.guests.filter((guest) => guest.skin !== profiles[djThief].skin);
      }
      this.start = -10;
      this.nextEvent = t + 8;
      s.night.announce(
        s,
        s.street
          ? ["二軒目　駅前横丁", "NEXT / ALLEY"]
          : ["三軒目　カラオケバー", "NEXT / KARAOKE"],
      );
      s.sound("bell");
    }
    if (t >= this.receiptUntil) {
      const i = tickets.findIndex(
        (a, k) => !this.bonus.has(k) && a.ids.every((id) => s.upgrades[id] > 0),
      );
      if (i >= 0) {
        this.bonus.add(i);
        this.receipt = i;
        this.receiptUntil = t + 2.4;
        s.sound("mix");
      }
    }
    if (this.fullUntil && t >= this.fullUntil) {
      this.tiles.clear();
      this.fullUntil = 0;
    }
    if (this.percent === 100 && !this.fullUntil) {
      this.fullUntil = t + 5;
      s.vault.magnet = 5;
      s.night.beats = 12;
      s.night.nextBeat = t;
      s.sound("cheers");
      s.night.announce(s, ["FULL HOUSE!", "FULL HOUSE!"]);

      for (const g of s.guests) g.dazed = 1.4;
    }
    if (this.percent >= 50 && t >= this.nextPulse) {
      this.nextPulse = t + (this.percent >= 75 ? 4 : 7);
      this.burst(s, s.p, 135, 1, "BEAT!", "#3affe2");
      s.sound("bass");
    }
    if (!s.street || !this.tour || this.club || s.river) return;
    if (t >= this.nextEvent) {
      this.event++;
      this.start = t;
      this.nextEvent = t + 13;
      this.lane = clamp(s.p.y, 60, H - 60);
      s.sound("bell");
    }
    const age = t - this.start;
    if (this.start >= 0 && age >= 1.65 && age < 3.65) {
      const pass = this.event;
      const front = this.front(t);
      for (const g of s.guests) {
        if (g.hp <= 0 || g.swept === pass || !this.inside(g, front)) continue;
        g.swept = pass;
        g.dazed = 1;
        s.damage(g, s.power * 3, 20);
        s.fx(g, 32, "#ffe976");
      }
      if (this.inside(s.p, front) && this.streak !== this.event) {
        this.streak = this.event;
        s.encore.slow = t + 0.38;
      }
    }
  }
  front(t: number) {
    const f = 1 - Math.abs((t - this.start - 3.65) / 2);
    return (this.event % 2 ? f : 1 - f) * W;
  }
  inside(p: Point, front: number) {
    return (
      Math.abs(p.y - this.lane) < 42 &&
      Math.abs(p.x - front) < 44
    );
  }
}
export function drawFloor(
  c: CanvasRenderingContext2D,
  s: Shift,
  reduce: boolean,
  en: boolean,
) {
  const f = s.floor,
    t = s.time,
    beat = reduce ? 0 : Math.floor(t * 2.4);
  c.save();
  for (const k of f.tiles) {
    const x = (k % cols) * dx,
      y = Math.floor(k / cols) * dy,
      col = colors[((k % cols) + Math.floor(k / cols) + beat) % 4];
    c.fillStyle = col + (f.fullUntil ? "88" : "39");
    c.fillRect(x + 1, y + 1, dx - 2, dy - 2);
    c.fillStyle = col;
    c.fillRect(x + 2, y + 2, 8, 2);
    c.fillRect(x + 2, y + 2, 2, 8);
  }
  if (f.percent >= 75) {
    c.fillStyle = "#22193c";
    c.fillRect(W / 2 - 1, -173, 3, 67);
    for (let i = -4; i <= 4; i++)
      for (let j = -4; j <= 4; j++)
        if (i * i + j * j < 20) {
          c.fillStyle =
            (i + j + beat) % 3 ? "#fff" : colors[(i + beat + 4) % 4];
          c.fillRect(W / 2 + i * 5, -91 + j * 5, 4, 4);
        }
  }
  const age = t - f.start;
  if (s.street && f.tour && !f.club && !s.river && age >= 0 && age < 3.65) {
    const y = f.lane,
      color = "#ffbf38";
    c.fillStyle = color + "46";
    c.fillRect(0, y - 42, W, 84);
    c.fillStyle = color;
    for (let x = 0; x < W; x += 25)
      for (const side of [-42, 40]) c.fillRect(x, y + side, 16, 2);
    if (age >= 1.65) {
      const x = f.front(t);
      c.fillStyle = "#261531";
      c.fillRect(x - 44, y - 25, 88, 50);
      c.fillStyle = color;
      c.fillRect(x - 42, y - 23, 84, 46);
      c.fillStyle = "#223047";
      c.fillRect(x - 24, y - 20, 48, 40);
      c.fillStyle = "#fff2a1";
      c.fillRect(x - 11, y - 14, 22, 28);
      for (const j of [-19, 12])
        c.fillRect(x + (f.event % 2 ? 37 : -43), y + j, 6, 7);
    }
    if (age < 1.65) {
      const x = clamp(s.p.x, 85, W - 85);
      c.fillStyle = "#1c102d";
      c.fillRect(x - 67, y - 14, 134, 25);
      c.fillStyle = color;
      c.textAlign = "center";
      c.font = "bold 14px sans-serif";
      c.fillText(
        (en ? "TAXI" : "タクシー") +
          (f.event % 2 ? " →" : " ←"),
        x,
        y + 4,
      );
    }
  }
  c.restore();
}
