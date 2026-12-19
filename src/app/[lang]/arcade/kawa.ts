import { SleepyDuet } from "./sleepyDuet";
import { guestSize } from "./field";
import { Reconciliation } from "./reconciliation";
import type { Guest, Shift } from "./game";
import { riff, muneMenu } from "./mune";
import { pixelItem } from "./itemArt";

export const acoustic = riff + muneMenu.length,
  karaoke = acoustic + 1,
  stomp = acoustic + 2,
  hug = acoustic + 3,
  cigarette = acoustic + 4,
  reconcile = acoustic + 5,
  spinAsa = acoustic + 6;
export const kawaMenu = [
  [
    "アコギ弾き語り",
    "Acoustic set",
    "停止中は座って周囲を足止め。移動中は前方へ歌声を飛ばす",
    "Sit still to stun nearby guests or move to sing forward.",
  ],
  [
    "熱唱",
    "Belt It Out",
    "両手でマイクを握り、遠くの客まで響く一曲",
    "Sing loud enough to reach the back row.",
  ],
  [
    "げち楽しい",
    "Happy feet",
    "高速の足踏みで周囲に6連打",
    "Stomp six times in quick succession.",
  ],
  [
    "肩組もうよ",
    "Big hug",
    "近くの男性客を抱きしめて足止めし、ダメージ",
    "Hug a nearby male guest for damage and a stun.",
  ],
  [
    "タバコ投げ",
    "Ember toss",
    "近くの客にタバコを投げて火をつける。強化すると本数が増える",
    "Toss a lit cigarette at a nearby guest. The burn keeps dealing damage.",
  ],
  [
    "喧嘩 → 和解界隈",
    "Fight & Make Up",
    "Mune・Ten・Meguの誰かと喧嘩して周囲にダメージ。5秒後に乾杯し、攻撃力が30%上昇",
    "Argue with Mune, Ten or Megu for area damage. Toast 5s later for +30% power.",
  ],
  [
    "ぐるぐるAsa",
    "Asa on Repeat",
    "寝ているAsaの頭をぐるぐる回して熱唱。1周ごとに衝撃波を放つ。全3周",
    "Sing while circling sleeping Asa’s head. Each of three turns releases a shockwave.",
  ],
] as const;
export const kawaPaths = [
  {
    key: "live",
    id: acoustic,
    name: ["伝説の路上ミュージシャン", "Busker legend"],
    effect: [
      "立ち止まると毎秒観客が増加。3人ごとに投げ銭、8人で大ライブ！",
      "Stand still to gather a fan per second. Tips every three fans, big show at eight.",
    ],
    skills: [acoustic, karaoke],
  },
  {
    key: "sing",
    id: karaoke,
    name: ["カラオケの帝王", "Karaoke king"],
    effect: [
      "熱唱で巻き込む人数が多いほど高得点。90点で威力倍増、100点で大合唱",
      "Hit more guests to score higher. Double damage at 90, a chorus at 100.",
    ],
    skills: [karaoke, acoustic],
  },
  {
    key: "dance",
    id: stomp,
    name: ["げち楽しい", "Dance fever"],
    effect: [
      "足踏みのたびにフロアが拡大。周囲の客も踊って足止め",
      "Each stomp expands the dance floor and makes nearby guests dance in place.",
    ],
    skills: [stomp, hug],
  },
] as const;
export const corn = pixelItem(
  [
    "...####...",
    "...#yy#...",
    "...#br#...",
    "...#wh#...",
    "...#wh#...",
    "..#wyhr#..",
    ".#wyhhor#.",
    "#wyhoooor#",
    "#whooooor#",
    "#whyyyyyr#",
    "#wwwwwyyr#",
    "#wwygwwyr#",
    "#wwgygwyr#",
    "#wwgygwyr#",
    "#wwwwwyyr#",
    "#whooooor#",
    "#wyhooohr#",
    ".########.",
  ],
  {
    "#": "#28172a",
    w: "#fff6cb",
    y: "#ffcc4c",
    h: "#f49523",
    o: "#ba511e",
    r: "#692b25",
    b: "#b82e24",
    g: "#6e822c",
  },
);
const shouts = [
  ["てめークソがよぉ", "You little punk!"],
  ["死ねっ！", "Drop dead!"],
  ["しゃばい曲歌いやがって", "What a lame song!"],
] as const;
export const men = new Set([4, 6, 8, 10, 11, 14, 16, 17, 18, 19, 23, 24, 25, 26]);
const restDuration = 2.4;
export class Kawa {
  reconciliation = new Reconciliation();
  sleepyDuet = new SleepyDuet();
  path?: (typeof kawaPaths)[number];
  fans = 0;
  joinedAt = -Infinity;
  tips = 0;
  tipAt = -10;
  private gatherAt = 0;
  private nextShow = 0;
  score = 0;
  floorUntil = 0;
  floorSize = 0;
  private busk(s: Shift, source: number) {
    const t = s.time;
    if (s.moving) {
      this.fans = 0;
      this.gatherAt = 0;
      return;
    }
    if (!this.gatherAt) this.gatherAt = t + 1;
    if (
      t < this.gatherAt ||
      !s.guests.some(
        (g) => g.hp > 0 && Math.hypot(g.x - s.p.x, g.y - s.p.y) < 270,
      )
    )
      return;
    this.gatherAt = t + 1;
    if (this.fans < 8) {
      this.fans++;
      this.joinedAt = t;
    }
    if (this.fans % 3 === 0 && t - this.tipAt >= 3) {
      this.tips++;
      this.tipAt = t;
      s.sound("glass");
      s.fx(s.p, 44, "#ffdb57", "+1 TIP", 0.6);
    }
    if (this.fans === 8 && t >= this.nextShow) {
      this.nextShow = t + 4;
      s.floor.burst(s, s.p, 255, 3, "LIVE!", "#ffcf51", source);
      s.sound("strum");
    }
  }
  rested = false;
  remaining = 0;
  private startHp = 0;
  startRest(s: Shift) {
    this.rested = true;
    this.remaining = restDuration;
    this.startHp = s.hp;
    s.shake = 0;
    s.moving = false;
    s.throwing = 0;
  }
  rest(s: Shift, dt: number) {
    this.remaining = Math.max(0, this.remaining - dt);
    const fraction = Math.min(
      1,
      Math.max(0, (restDuration - this.remaining - 0.35) / 1.65),
    );
    const gain = Math.round(s.maxHp * 0.4);
    s.hp = Math.min(s.maxHp, this.startHp + Math.round(gain * fraction));
    if (!this.remaining) {
      s.hurt = Math.max(s.hurt, 1.5);
      s.fx(s.p, 65, "#63ffca", "+" + (s.hp - this.startHp) + " HP", 0.85);
      s.sound("bell");
    }
  }
  get restFrame() {
    const age = restDuration - this.remaining;
    return age < 0.28 ? 0 : age < 0.78 ? 1 : age < 2.02 ? 2 : 3;
  }

  held?: Guest;
  frame = 4;
  until = 0;
  next = [0, 0, 0, 0, 0];
  steps = 0;
  nextStep = 0;
  drinkUntil = 0;
  get line() {
    return shouts[this.shout];
  }
  shout = 0;
  sip(s: Shift) {
    if (s.spotlight.active || s.time < s.spotlight.rest) return;
    s.spotlight.gain(s.time, 34);
    this.drinkUntil = s.time + 0.36;
    s.sound("glass");
  }
  roar(s: Shift, source: number, superMove = false) {
    this.shout = Math.max(0, s.spotlight.count - 1) % 3;
    if (superMove) {
      this.frame = 12;
      this.until = s.time + 0.48;
    }
    const range = superMove ? 305 : s.moving ? 168 : 210;
    s.fx(s.p, range, "#ff5d39", "♪", 0.45);
    s.sound("bass");
    for (const a of s.guests)
      if (a.hp > 0 && Math.hypot(a.x - s.p.x, a.y - s.p.y) <= range + a.r)
        s.damage(a, s.power * (superMove ? 1.65 : 1.05), source);
  }
  tick(s: Shift, source: number) {
    const t = s.time,
      p = s.p,
      u = s.upgrades;
    if (this.path?.key === "live") this.busk(s, source);
    if (u[spinAsa] && this.sleepyDuet.tick(s, u[spinAsa], source + spinAsa - acoustic)) return;
    if (u[reconcile]) this.reconciliation.tick(s, u[reconcile], source + reconcile - acoustic);
    const distance = (a: typeof p) => Math.hypot(a.x - p.x, a.y - p.y);
    if (this.steps && t >= this.nextStep) {
      this.steps--;
      this.nextStep = t + 0.115;
      this.frame = 13 + (this.steps % 2);
      const dance = this.path?.key === "dance";
      const r = 65 + u[stomp] * 14 + (dance ? (6 - this.steps) * 18 : 0);
      if (dance) {
        this.floorSize = r;
        this.floorUntil = t + 0.65;
      }
      s.fx(p, r, "#ffb544", this.steps === 5 ? "げち楽しい" : "", 0.28);
      for (const a of s.guests)
        if (a.hp > 0 && distance(a) < r + a.r) {
          if (dance && a.kind !== 4) a.dazed = Math.max(a.dazed, 0.65);
          s.damage(a, s.power * (0.27 + u[stomp] * 0.11), source + 2);
        }
      s.sound(this.steps ? "slap" : "slapEnd");
    }
    if (
      this.steps ||
      t < this.until ||
      t < this.drinkUntil ||
      t < s.spotlight.cutUntil
    )
      return;
    const level = u[cigarette];
    if (level && t >= this.next[4]) {
      const targets = s.guests
        .filter((a) => a.hp > 0 && distance(a) < 250)
        .sort((a, b) => distance(a) - distance(b))
        .slice(0, level);
      if (targets.length) {
        s.cast(source + 4);
        this.next[4] = t + 2.4;
        this.until = t + 0.3;
        this.frame = 5;
        s.face = targets[0].x >= p.x ? 1 : -1;
        for (const a of targets) {
          const angle = Math.atan2(a.y - p.y, a.x - p.x);
          s.shots.push({
            ...p,
            vx: 350 * Math.cos(angle),
            vy: 350 * Math.sin(angle),
            life: 0.82,
            source: source + 4,
            ember: true,
          });
        }
        s.sound("ping");
        return;
      }
    }
    for (const i of [3, 2, 1, 0]) {
      const lv = u[acoustic + i];
      if (!lv || t < this.next[i]) continue;
      const sit = i === 0 && !s.moving;
      const radius =
        [sit ? 105 + this.fans * 10 : 220, 240, 76, 82][i] + lv * 13;
      const targets = s.guests.filter(
        (a) =>
          a.hp > 0 &&
          distance(a) < radius + a.r &&
          (i !== 0 || sit || (a.x - p.x) * s.face >= distance(a) * 0.52) &&
          (i !== 3 || (a.kind !== 4 && men.has(a.skin))),
      );
      if (!targets.length) continue;
      s.cast(source + i);
      this.next[i] = t + [2.3, 5.2, 4, 3.6][i] - 0.2 * lv;
      this.until = t + (i === 2 ? 0.78 : 0.62);
      this.frame = [sit ? 8 : 10, 12, 13, 15][i];
      if (i === 2) {
        this.steps = 6;
        this.nextStep = t;
        return;
      }
      if (i === 3) {
        const a = targets.reduce((a, b) => (distance(a) < distance(b) ? a : b));
        s.face = a.x >= p.x ? 1 : -1;
        this.held = a;
        a.x = p.x + s.face * 16;
        a.y = p.y - 1;
        a.dazed = Math.max(a.dazed, 1 + 0.3 * lv);
        s.fx(a, 42, "#ff78a6", "♥", 0.54);
        s.damage(a, s.power * (2 + lv), source + 3);
        s.sound("cheers");
        return;
      }
      const singing = i === 1 && this.path?.key === "sing";
      if (singing) {
        this.score = Math.min(100, 75 + targets.length * 5);
        s.fx({ ...p, y: p.y - 44 }, 38, "#ffde60", this.score + "/100", 0.8);
        if (this.score === 100) {
          s.floor.burst(s, p, 340, 2, "CHORUS!", "#f9a0fa", source + 1);
          s.sound("cheers");
        }
      }
      s.fx(p, radius, i ? "#e490ff" : "#ffcd72", i ? "♫" : "♪", 0.49);
      s.sound(i ? "oldies" : "strum");
      for (const a of targets) {
        if (sit && a.kind !== 4) a.dazed = Math.max(a.dazed, 0.4 + 0.15 * lv);
        s.damage(
          a,
          s.power *
            (singing && this.score >= 90 ? 2 : 1) *
            ((i ? 1.2 : sit ? 0.62 : 1) + 0.34 * lv),
          source + i,
        );
      }
      return;
    }
  }
}
export function drawShow(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  reduce: boolean,
) {
  const { p, time: t, kawa: k } = s;
  c.save();
  c.translate(p.x, p.y);
  if (t < k.floorUntil) {
    const r = k.floorSize;
    c.beginPath();
    c.arc(0, 0, r, 0, 2 * Math.PI);
    c.clip();
    c.globalAlpha = 0.24;
    for (let x = -7; x <= 7; x++)
      for (let y = -7; y <= 7; y++) {
        c.fillStyle = ["#47edff", "#fe63ae", "#ae76ff", "#ffce46"][
          (x + 2 * y + 24 + (reduce ? 0 : Math.floor(t * 4))) % 4
        ];
        c.fillRect(x * 32 - 15, y * 32 - 15, 30, 30);
      }
  }
  c.restore();
  if (!k.fans) return;
  c.save();
  c.translate(Math.round(p.x), Math.round(p.y));
  const age = t - k.joinedAt;
  const tipAge = (t - k.tipAt) / 0.6;
  for (let i = 0; i < k.fans; i++) {
    const angle = ((i % 2 ? 1 : -1) * (Math.floor(i / 2) + 0.5) * Math.PI) / 4;
    const entering = i === k.fans - 1 && age < 0.6;
    const ease = entering && !reduce ? Math.max(0, 1 - age / 0.4) ** 2 : 0;
    const x = Math.round(Math.sin(angle) * (106 + ease * 22)),
      y = Math.round(Math.cos(angle) * (91 + ease * 16));
    const f = reduce ? 0 : Math.floor(t * 6 + i) % 4;
    c.save();
    c.translate(x, y);
    if (x > 0) c.scale(-1, 1);
    c.drawImage(sheet, f * 96, (i % 4) * 96, 96, 96,
      -guestSize / 2, -guestSize * 0.64, guestSize, guestSize);
    c.restore();
    // The note travels out from the guitar and settles above the new fan.
    const u = entering && !reduce ? Math.min(1, age / 0.36) : 1;
    const nx = Math.round((x + Math.sign(x) * 7) * u);
    const ny = Math.round(-22 + (y - 26) * u - 14 * Math.sin(u * Math.PI));
    for (const pad of [1, 0]) {
      c.fillStyle = pad ? "#170f29" : entering || k.fans === 8 ? "#ffdb57" : "#53ffe1";
      c.fillRect(nx - 5 - pad, ny + 2 - pad, 6 + pad * 2, 4 + pad * 2);
      c.fillRect(nx - 1 - pad, ny - 5 - pad, 2 + pad * 2, 9 + pad * 2);
      c.fillRect(nx - pad, ny - 5 - pad, 5 + pad * 2, 3 + pad * 2);
    }
    if (i === k.fans - 1 && tipAge >= 0 && tipAge < 1 && !reduce) {
      c.fillStyle = "#ffd752";
      c.beginPath();
      c.arc(
        x * (1 - tipAge),
        y * (1 - tipAge) - 30 - 42 * Math.sin(tipAge * Math.PI),
        5,
        0,
        2 * Math.PI,
      );
      c.fill();
    }
  }
  c.restore();
}
export function drawKawa(
  c: CanvasRenderingContext2D,
  s: Shift,
  img: HTMLImageElement,
  reduce: boolean,
) {
  const k = s.kawa,
    t = s.time,
    anim = reduce ? 0 : Math.floor(t * 9) % 2;
  const f =
    t < k.drinkUntil
      ? 6
      : t < k.until
        ? k.frame + (k.frame === 8 || k.frame === 10 ? anim : 0)
        : s.spotlight.active && t < s.spotlight.next - 0.67
          ? 7
          : k.fans
            ? 8 + anim
            : s.throwing > 0
              ? 5
              : s.moving
                ? Math.floor(s.stride * 0.7) % 4
                : 4;
  c.save();
  c.translate(Math.round(s.p.x), Math.round(s.p.y));
  c.scale(s.face, 1);
  // Hide the baked-in bottle and trail. Each projectile is drawn separately.
  if (f === 5) {
    c.beginPath();
    c.rect(-37, -48, 41, 74);
    c.rect(4, -27, 33, 53);
    c.clip();
  }
  const cell = img.naturalWidth / 4;
  c.drawImage(
    img,
    (f % 4) * cell,
    Math.floor(f / 4) * cell,
    cell,
    cell,
    -37,
    -48,
    74,
    74,
  );
  if (f >= 8 && f <= 12) {
    c.fillStyle = f === 12 ? "#a535bc" : "#b63d12";
    for (let i = 0; i < 4; i++) {
      const phase = reduce ? 0.5 : (t / 0.62 + i * 0.22) % 1;
      const x =
        Math.round((1 - phase) * (f >= 10 && f < 12 ? 145 : 63)) *
        ((f >= 10 && f < 12) || i % 2 ? 1 : -1);
      const y = Math.round(-24 + (i - 1.5) * 17 + 8 * Math.sin(phase * 6));
      c.fillRect(x, y, 6, 4);
      c.fillRect(x + 4, y - 8, 2, 9);
      c.fillRect(x + 6, y - 8, 4, 3);
    }
  }
  c.restore();
}
