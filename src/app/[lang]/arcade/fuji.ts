import type { Guest, Point, Shift } from "./game";
import { W, H } from "./field";
import { petToast } from "./ten";

export const ball = petToast + 1,
  jewelry = ball + 1,
  highball = ball + 2,
  backpack = ball + 3,
  compile = ball + 4,
  taxi = ball + 5,
  projector = ball + 6,
  bath = ball + 7,
  snacks = ball + 8,
  unaju = ball + 9,
  bonfire = ball + 10;
export const snackPercent = (level: number) => 8 + 4 * level;
export const eelPercent = (level: number) => 20 + 10 * level;
export const bonfireRadius = (level: number) => 59 + 7 * level;
export const fujiMenu = [
  [
    "スリー決めます",
    "From downtown",
    "直球に加えて遠い敵に山なりの3P。着地点で範囲攻撃",
    "Shoot straight and lob a splash shot at distant guests.",
  ],
  [
    "黒のアクセサリー",
    "Black jewelry",
    "黒い指輪とブレスレットを交互に投げる",
    "Alternate black rings and bracelets.",
  ],
  [
    "濃いめの一杯",
    "Highball",
    "ジョッキを投げて、氷で周囲の客を足止め",
    "Throw a mug. Ice slows the crowd on impact.",
  ],
  [
    "荷物、多すぎ",
    "Heavy carry",
    "重い黒リュックを振り回して周囲を一掃",
    "Swing a loaded backpack around you.",
  ],
  [
    "本番リリース",
    "Deploy",
    "Lv.1で追尾弾、2で拡散弾、3で電撃も開発。静止中は開発加速",
    "Build seekers, then a spread, then chain lightning. Stand still to code faster.",
  ],
  [
    "タクシーお願いします",
    "Taxi!",
    "移動方向にタクシーで突進。乗車中は無敵",
    "Ride in your travel direction. Invincible in transit.",
  ],
  [
    "天吊りプロジェクター",
    "Projector",
    "光を集めて敵を燃やす",
    "Focus the ceiling projector to ignite guests.",
  ],
  [
    "ひとっ風呂",
    "Public bath",
    "HP30%以下で一度だけ銭湯へ。最大HPの半分を回復し髪を下ろす",
    "Once below 30% HP, heal half your max HP and let your hair down.",
  ],
  [
    "お菓子食べ尽くし",
    "Snack raid",
    "HP75％以下で家のお菓子を食べ尽くし、最大HPの12〜28％を回復。30秒ごと",
    "At 75% HP or less, raid the pantry to heal 12–28% of max HP. 30s cooldown.",
  ],
  [
    "放浪 with 鰻重",
    "Eel escapade",
    "酔い度70％で無敵のまま放浪。鰻重を食べて戻ると10秒間、攻撃力＋30〜70％",
    "At 70% spirit, wander off invincibly for grilled eel. Return with +30–70% power for 10s.",
  ],
  [
    "焚き火",
    "Bonfire",
    "薪をくべすぎて大炎上。3秒間、周囲の敵に連続ダメージと着火。強化で範囲と威力アップ",
    "Overfeed the campfire. Scorch nearby guests repeatedly for 3s. Level up for size and damage.",
  ],
] as const;
export const fujiPaths = [
  {
    key: "court",
    id: ball,
    name: ["シューター", "Shooter"],
    effect: ["3Pの着弾範囲が1.5倍", "50% wider splash on threes"],
    skills: [ball, jewelry],
  },
  {
    key: "dev",
    id: compile,
    name: ["エンジニア", "Engineer"],
    effect: ["プログラムの開発速度が2倍", "Double build speed"],
    skills: [compile, projector, bonfire],
  },
  {
    key: "night",
    id: highball,
    name: ["はしご酒", "Bar crawl"],
    effect: ["乾杯するたびにHPを5回復", "Heal 5 HP per toast"],
    skills: [highball, taxi, backpack, bath, snacks, unaju],
  },
] as const;
// Keep the original 620 ms to impact, including the shooting motion.
export const releaseAt = 0.2,
  landingAt = 0.48,
  impactAt = 0.62;
export const swingDuration = 0.6,
  swingContact = 0.28;
type Arc = {
  face: number;
  released: boolean;
  start: Point;
  end: Point;
  born: number;
  source: number;
  power: number;
  radius: number;
};
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const point = ({ x, y }: Point) => ({ x, y });
export class Fuji {
  path?: (typeof fujiPaths)[number];
  shorts = false;
  hairDown = false;
  soaking = 0;
  still = 0;
  drinkUntil = 0;
  drink: "highball" | "sake" | "wine" = "highball";
  nextToast = 6;
  private glasses = 0;
  tipsyUntil = 0;
  happyUntil = 0;
  sleepyUntil = 0;
  bagUntil = 0;
  bagFace = 1;
  private bagHit = false;
  get lastShot() {
    return this.arcs.at(-1);
  }
  scene?: { id: number; start: number; face: number; origin: Point };
  fire?: Point & { start: number; next: number; radius: number };
  eelUntil = 0;
  private lastTrip = -1;
  get wandering() {
    return this.scene?.id === unaju;
  }
  // Walk out and retrace the route even when the player holds the joystick.
  wanderStep(g: Shift) {
    const trip = this.scene;
    if (!trip || trip.id !== unaju) return;
    const age = g.time - trip.start;
    const q = Math.max(0, Math.min(1, age / 0.55, (2 - age) / 0.55));
    const dx = trip.face * q * 108;
    const dy =
      (trip.origin.y < H / 2 ? 1 : -1) * q * 48 +
      10 * Math.sin(q * Math.PI * 2);
    g.face = age < 1.45 ? trip.face : -trip.face;
    g.hurt = Math.max(g.hurt, 0.35);
    return { x: trip.origin.x + dx - g.p.x, y: trip.origin.y + dy - g.p.y };
  }
  wantsTrip(g: Shift) {
    return (
      !!g.upgrades[unaju] &&
      g.spotlight.charge >= 70 &&
      this.lastTrip !== g.spotlight.count
    );
  }
  private sideSkills(g: Shift, near?: Guest) {
    const t = g.time,
      u = g.upgrades,
      p = g.p;
    const scene = this.scene;
    if (scene) {
      const age = t - scene.start;
      if (scene.id === unaju && age >= 2) {
        this.eelUntil = t + 10;
        g.fx(p, 68, "#ffce52", "POWER +" + eelPercent(u[unaju]) + "%", 1);
        g.sound("cheers");
      }
      if (age >= (scene.id === unaju ? 2 : 1)) this.scene = undefined;
    }
    const flame = this.fire;
    if (flame && t >= flame.start + 3) this.fire = undefined;
    else if (flame && t >= flame.next) {
      flame.next += 0.5;
      for (const a of g.guests) {
        if (a.hp <= 0 || dist(a, flame) > flame.radius + a.r) continue;
        const source = g.fujiSource + bonfire - ball;
        g.ignite(a, source);
        g.damage(a, g.power * (0.45 + 0.15 * u[bonfire]), source);
      }
    }
    if (!this.handsFree(t) || t < this.taxiUntil || g.spotlight.active) return;
    let face = g.face;
    let id: number;
    if (this.wantsTrip(g)) {
      id = unaju;
      this.lastTrip = g.spotlight.count;
      face = p.x < W / 2 ? 1 : -1;
      g.hurt = Math.max(g.hurt, 0.35);
      g.night.announce(g, ["……鰻重食べてくる。", "Going out for eel…"]);
    } else if (
      u[snacks] &&
      g.hp <= g.maxHp * 0.75 &&
      t >= this.ready[snacks - ball]
    ) {
      id = snacks;
      const old = g.hp;
      g.hp = Math.min(
        g.maxHp,
        old + Math.ceil((g.maxHp * snackPercent(u[id])) / 100),
      );
      this.ready[id - ball] = t + 30;
      g.fx(p, 46, "#7affb7", "+" + (g.hp - old) + " HP", 1);
      g.sound("glass");
    } else if (
      u[bonfire] &&
      near &&
      dist(p, near) < 130 &&
      t >= this.ready[bonfire - ball]
    ) {
      id = bonfire;
      face = Math.sign(near.x - p.x) || g.face;
      this.fire = {
        x: p.x + face * 38,
        y: p.y + 5,
        radius: bonfireRadius(u[id]),
        start: t + 0.5,
        next: t + 0.5,
      };
      this.ready[id - ball] = t + 9;
      g.sound("zing");
    } else return;
    this.scene = { id, start: t, face, origin: point(p) };
    g.cast(g.fujiSource + id - ball);
  }
  private handsFree(t: number) {
    return (
      !this.scene &&
      t >= this.bagUntil &&
      t >= (this.lastShot?.born ?? -Infinity) + landingAt
    );
  }
  taxiUntil = 0;
  direction = { x: 1, y: 0 };
  private passengers = new Set<Guest>();
  private ready = fujiMenu.map(() => 0);
  private program = 0;
  deployment?: { mode: number; start: number };
  private bracelet = false;
  private build = 0;
  private building = false;
  // Show the last part of the real build, so the closing brace precedes the shot.
  get typing() {
    return this.building ? Math.max(0, (this.build - 2.08) / 1.92) : 0;
  }
  nextProgram(level: number) {
    // Levels 4 and 5 add extra chain lightning casts to the cycle.
    return Math.min(this.program % level, 2);
  }
  arcs: Arc[] = [];
  beam?: Point & { until: number };
  bolts: Point[] = [];
  sparkUntil = 0;
  get phone() {
    return this.still >= 0.55;
  }
  startBath(g: Shift) {
    if (
      !g.upgrades[bath] ||
      this.hairDown ||
      this.soaking ||
      g.hp > g.maxHp * 0.3
    )
      return false;
    this.soaking = 1.6;
    g.hp = Math.min(g.maxHp, g.hp + Math.ceil(g.maxHp * 0.5));
    g.hurt = 1.5;
    g.sound("glass");
    return true;
  }
  toast(g: Shift) {
    const t = g.time;
    this.drinkUntil = t + 0.74;
    if (this.path?.key === "night") g.hp = Math.min(g.maxHp, g.hp + 5);
    g.sound("cheers");
    if (this.drink === "highball") {
      this.tipsyUntil = t + 6;
      g.fx(g.p, 54, "#ffd168", "HIGHBALL ↑", 0.8);
    } else if (this.drink === "sake") {
      this.happyUntil = t + 6;
      g.fx(g.p, 54, "#ff91bc", "♪ KANPAI!", 0.8);
    } else if (g.random() < 0.25) {
      g.spotlight.charge = 100;
      g.night.announce(g, ["……昨日、何してた？", "What did I do last night?"]);
    } else {
      this.sleepyUntil = t + 3;
      g.fx(g.p, 34, "#dac2ff", "Zzz", 0.9);
    }
    this.nextToast = t + 10;
  }
  drive(g: Shift, x: number, y: number) {
    const t = g.time,
      l = g.upgrades[taxi],
      n = Math.hypot(x, y);
    if (
      l &&
      n &&
      this.handsFree(t) &&
      !g.spotlight.superMove.live(t) &&
      t >= this.ready[5] &&
      g.guests.some((a) => a.hp > 0 && dist(a, g.p) < 150)
    ) {
      g.cast(g.fujiSource + 5);
      this.taxiUntil = t + 0.85;
      this.ready[5] = t + 20 - l * 3;
      this.direction = { x: x / n, y: y / n };
      this.passengers.clear();
      g.sound("zing");
    }
    if (t >= this.taxiUntil) return;
    g.hurt = Math.max(0.12, g.hurt);
    return this.direction;
  }
  lob(g: Shift, target: Point, source: number, power: number) {
    this.arcs.push({
      start: point(g.p),
      face: Math.sign(target.x - g.p.x) || g.face,
      released: false,
      end: point(target),
      born: g.time,
      source,
      power,
      radius:
        (46 + g.upgrades[ball] * 6) * (this.path?.key === "court" ? 1.5 : 1),
    });
  }
  superShot(g: Shift, source: number, beat: number) {
    const targets = g.guests.filter((a) => a.hp > 0);
    if (targets.length)
      this.lob(g, targets[beat % targets.length], source, 2.4);
  }
  tick(g: Shift, dt: number, src: number) {
    const t = g.time,
      p = g.p,
      u = g.upgrades;
    this.still = g.moving ? 0 : this.still + dt;
    if (
      !this.scene &&
      t >= this.nextToast &&
      t >= this.taxiUntil &&
      !g.spotlight.active
    ) {
      this.drink = (["highball", "sake", "wine"] as const)[this.glasses++ % 3];
      this.toast(g);
    }
    this.arcs = this.arcs.filter((a) => {
      if (!a.released) {
        // Follow the player until the ball actually leaves the fingers.
        a.start = point(p);
        a.released = t - a.born >= releaseAt;
      }
      if (t - a.born < impactAt) return true;
      g.floor.burst(g, a.end, a.radius, a.power, "3P", "#ff9941", a.source);
      return false;
    });
    if (
      !this.bagHit &&
      this.bagUntil > 0 &&
      t >= this.bagUntil - swingDuration + swingContact
    ) {
      this.bagHit = true;
      g.floor.burst(
        g,
        p,
        84,
        1.5 + u[backpack] * 0.4,
        "BAG",
        "#bea7fb",
        src + 3,
      );
    }
    let near: Guest | undefined, far: Guest | undefined;
    for (const a of g.guests) {
      if (a.hp <= 0) continue;
      const d = dist(p, a);
      if (t < this.taxiUntil && d < 40 + a.r && !this.passengers.has(a)) {
        this.passengers.add(a);
        g.damage(a, g.power * (2 + u[taxi]), src + 5);
      }
      if (a.hp <= 0 || d > 460) continue;
      if (!near || d < dist(p, near)) near = a;
      if (!far || d > dist(p, far)) far = a;
    }
    this.sideSkills(g, near);
    if (this.wandering) return;
    this.building = !!u[compile] && !!near && t >= this.taxiUntil;
    if (!near || !far || t < this.taxiUntil) return;
    const shoot = (
      type: "ring" | "bracelet" | "mug" | "pixel" | "seek",
      source: number,
      offset = 0,
    ) => {
      const angle = Math.atan2(near.y - p.y, near.x - p.x) + offset;
      g.shots.push({
        ...point(p),
        vx: 390 * Math.cos(angle),
        vy: 390 * Math.sin(angle),
        life: 1.2,
        source,
        fujiItem: type,
      });
    };
    if (
      u[ball] &&
      this.handsFree(t) &&
      !g.spotlight.active &&
      t >= this.ready[0] &&
      (dist(p, far) > 120 || t >= this.ready[0] + 2)
    ) {
      this.lob(g, far, src, 1.35 + u[ball] * 0.3);
      g.cast(src);
      this.ready[0] = t + 3.6 - u[ball] * 0.55;
    }
    if (u[jewelry] && t >= this.ready[1]) {
      this.bracelet = !this.bracelet;
      shoot(this.bracelet ? "bracelet" : "ring", src + 1);
      g.cast(src + 1);
      this.ready[1] = t + 1.5 - u[jewelry] * 0.3;
    }
    if (u[highball] && t >= this.ready[2]) {
      shoot("mug", src + 2);
      g.cast(src + 2);
      this.ready[2] = t + 4.5 - u[highball] * 0.8;
    }
    if (
      u[backpack] &&
      this.handsFree(t) &&
      (!g.spotlight.active || g.spotlight.next - t >= swingContact) &&
      t >= this.ready[3] &&
      dist(p, near) < 84
    ) {
      this.bagUntil = t + swingDuration;
      this.bagFace = Math.sign(near.x - p.x) || g.face;
      this.bagHit = false;
      g.cast(src + 3);
      this.ready[3] = t + 4.1 - u[backpack] * 0.7;
    }
    if (u[compile]) {
      this.build +=
        dt * (this.phone ? 2 : 1) * (this.path?.key === "dev" ? 2 : 1);
      if (this.build >= 4) {
        this.build = 0;
        g.cast(src + 4);
        const mode = this.nextProgram(u[compile]);
        this.program++;
        this.deployment = { mode, start: t };
        if (!mode) shoot("seek", src + 4);
        else if (mode === 1)
          for (let i = -2; i <= 2; i++) shoot("pixel", src + 4, i * 0.23);
        else {
          this.bolts = [point(p)];
          this.sparkUntil = t + 0.22;
          const hit = new Set<Guest>();
          for (let i = 0; i < 5; i++) {
            const last = this.bolts[this.bolts.length - 1];
            let next: Guest | undefined;
            for (const a of g.guests)
              if (
                a.hp > 0 &&
                !hit.has(a) &&
                dist(a, last) < (next ? dist(next, last) : 230)
              )
                next = a;
            if (!next) break;
            hit.add(next);
            this.bolts.push(point(next));
            g.damage(next, g.power * 1.7, src + 4);
          }
        }
      }
    }
    if (u[projector] && t >= this.ready[6]) {
      this.beam = { ...point(near), until: t + 0.62 };
      g.cast(src + 6);
      this.ready[6] = t + 5.4 - u[projector] * 0.9;
      for (const a of g.guests)
        if (a.hp > 0 && dist(a, this.beam) < 60) {
          g.ignite(a, src + 6);
          g.damage(a, g.power * 1.3, src + 6);
        }
    }
  }
}
