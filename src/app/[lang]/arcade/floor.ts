import { grazeCooldown } from "@/lib/sales";
import { equipment } from "./ledger";
import { beerWave } from "./barEffects";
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
  club = false;
  tour = false;
  leg = 0;
  get percent() {
    return (this.tiles.size * 100) / (cols * rows);
  }
  light(at: Point) {
    if (!this.vibes || this.percent === 100) return;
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
  dodge(s: Shift) {
    if (s.time - this.lastClose < grazeCooldown) return;
    if (!s.daily && !s.endless) this.grazes++;
    this.chain = s.time - this.lastClose < 6 ? this.chain + 1 : 1;
    this.lastClose = s.time;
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
      this.start = -10;
      this.nextEvent = t + 8;
      s.night.announce(
        s,
        s.street
          ? ["二軒目　駅前横丁", "NEXT / ALLEY"]
          : ["三軒目　地下クラブ", "NEXT / CLUB"],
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
    if (t >= this.nextEvent) {
      this.event++;
      this.start = t;
      this.nextEvent =
        t + (this.club ? 8 : s.street ? 13 : Math.max(10, 19 - t / 60));
      this.lane = clamp(
        this.club ? s.p.x : s.p.y,
        60,
        (this.club ? W : H) - 60,
      );
      s.sound("bell");
    }
    const age = t - this.start;
    if (this.start >= 0 && age >= 1.65 && age < this.sweepEnd(s)) {
      const pass = this.event * 2 + Number(age >= 3.65);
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
        if (this.club) {
          s.cool = 0;
          this.burst(s, s.p, 190, 2, "DROP!", "#ff51d7");
        } else s.encore.slow = t + 0.38;
      }
    }
  }
  sweepEnd(s: Shift) {
    return s.hasTables && s.owned & equipment.beer ? 5.65 : 3.65;
  }
  front(t: number) {
    const f = 1 - Math.abs((t - this.start - 3.65) / 2);
    return (this.event % 2 ? f : 1 - f) * (this.club ? H : W);
  }
  inside(p: Point, front: number) {
    return (
      Math.abs((this.club ? p.x : p.y) - this.lane) < 42 &&
      Math.abs((this.club ? p.y : p.x) - front) < 44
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
  if (f.club && f.vibes) {
    c.fillStyle = "#10073621";
    c.fillRect(-150, -180, W + 300, H + 260);
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        c.strokeStyle = colors[(i + j + beat) % 4] + "48";
        c.strokeRect(i * dx, j * dy, dx, dy);
      }
  }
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
  if (age >= 0 && age < f.sweepEnd(s)) {
    if (f.club) c.transform(0, 1, 1, 0, 0, 0);
    const y = f.lane,
      w = f.club ? H : W,
      color = f.club ? "#49fff2" : s.street ? "#ffbf38" : "#ffb321";
    c.fillStyle = color + "46";
    c.fillRect(0, y - 42, w, 84);
    c.fillStyle = color;
    for (let x = 0; x < w; x += 25)
      for (const side of [-42, 40]) c.fillRect(x, y + side, 16, 2);
    if (!s.street && !f.club && age < 1.65) {
      c.fillStyle = "#ffe378";
      for (let i = 0; i < w; i += 72) {
        const x =
          i +
          (f.event % 2 ? 1 : -1) * (reduce ? 0 : Math.floor(age * 100) % 72);
        for (let j = -2; j <= 2; j++)
          c.fillRect(
            x - Math.abs(j) * 4 * (f.event % 2 ? 1 : -1),
            y + j * 4,
            6,
            4,
          );
      }
    }
    if (age >= 1.65) {
      const x = f.front(t);
      if (s.street) {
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
      } else if (!f.club)
        beerWave(
          c,
          x,
          y,
          Boolean(f.event % 2) !== age >= 3.65 ? 1 : -1,
          reduce ? 0 : t,
        );
      else
        for (let i = 0; i < 12; i++) {
          c.fillStyle = i % 2 ? color : "#fff";
          c.fillRect(x + Math.sin(i * 5) * 24 - 13, y - 41 + i * 7, 26, 7);
        }
    }
    if (f.club) c.transform(0, 1, 1, 0, 0, 0);
    if (age < 1.65) {
      const x = f.club ? f.lane : clamp(s.p.x, 85, W - 85),
        yy = f.club ? s.p.y - 62 : y;
      c.fillStyle = "#1c102d";
      c.fillRect(x - 67, yy - 14, 134, 25);
      c.fillStyle = color;
      c.textAlign = "center";
      c.font = "bold 14px sans-serif";
      c.fillText(
        (f.club
          ? en
            ? "STEP IN"
            : "光に乗れ"
          : s.street
            ? en
              ? "TAXI"
              : "タクシー"
            : en
              ? "BEER"
              : "ビール噴射") +
          (f.club ? (f.event % 2 ? " ↓" : " ↑") : f.event % 2 ? " →" : " ←"),
        x,
        yy + 4,
      );
    }
  }
  c.restore();
}
