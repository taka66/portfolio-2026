import { ChiStumbler } from "./chiStumbler";
import { ChiBoxer } from "./chiBoxer";
import { lemon } from "./specials";
import { personalSkill } from "./growth";
import type { Guest, Point, Shift } from "./game";
import { houseCat } from "./pingCat";

export const laugh = houseCat + 1,
  shout = laugh + 1,
  spear = laugh + 2,
  lacrosse = laugh + 3,
  soda = laugh + 4,
  karaoke = laugh + 5,
  wineParty = laugh + 6,
  race = laugh + 7,
  pilates = laugh + 8,
  romance = laugh + 9,
  boxer = laugh + 10,
  stumbler = laugh + 11;
// Summoned allies act independently of Chi’s own animation rotation.
const soloCount = boxer - laugh;
export const chiMenu = [
  [
    "高笑い",
    "Big laugh",
    "上を向いて大笑い。周囲を攻撃し、通常の笑い声も強化",
    "Laugh out loud to hit nearby guests and boost voice shots.",
  ],
  [
    "しょっ！",
    "Sho!",
    "腕を突き上げ、近くの敵をまとめてひるませる",
    "Raise a fist and stun nearby guests.",
  ],
  [
    "ヤー！",
    "Yah!",
    "狙った方向に槍を突き出して貫く",
    "Thrust a spear through a line of guests.",
  ],
  [
    "ラクロス",
    "Lacrosse",
    "クロスを振り抜き、狙いを定めて連射",
    "Launch a tight volley of lacrosse balls.",
  ],
  [
    "強炭酸",
    "Extra fizz",
    "炭酸メーカーから泡を扇状に噴射",
    "Spray a fan of soda bubbles.",
  ],
  [
    "この曲、歌って！",
    "Your turn!",
    "知らない曲のマイクを渡して敵の動きを止める",
    "Pass the mic on an unfamiliar song to stop guests.",
  ],
  [
    "3人でワイン会",
    "Wine night",
    "MuraとPingとボトルを空けてHPと酔い度を上げる",
    "Empty bottles with Mura and Ping to gain HP and spirit.",
  ],
  [
    "最終レース",
    "Last race",
    "競走馬で加速。無敵で敵を蹴散らす",
    "Gallop faster and trample guests while invincible.",
  ],
  [
    "ピラティス",
    "Pilates",
    "V字バランスで蹴り上げ、短時間無敵",
    "Balance in a V and kick with brief invincibility.",
  ],
  [
    "恋リアに共感",
    "Reality romance",
    "もらい泣きで回復。周囲の敵も見入って足止め",
    "Heal through happy tears and distract the crowd.",
  ],
  [
    "助っ人ボクサー",
    "Ringside buddy",
    "8秒間、仲間が近くの敵にジャブ、ストレート、周囲を巻き込むフックを放つ",
    "Call a boxer for 8 seconds to jab, throw a straight and sweep nearby foes with a hook.",
  ],
  [
    "千鳥足の長身男子",
    "Tipsy tall guy",
    "8秒間、長身の仲間がふらつきながら体当たり。巻き込んだ雑魚敵をひるませる",
    "A tall friend staggers through the crowd for 8 seconds, stunning regular foes with shoulder charges.",
  ],
] as const;
export const drunkMoves = [
  ["ふざっけんなよ", "Back off!"],
  ["お尻ペン！", "Smack!"],
  ["千鳥足", "Stumble"],
  ["年上はどう？", "Meet her!"],
  ["いけるって！", "You got this!"],
] as const;
export const chiPaths = [
  {
    key: "voice",
    id: shout,
    name: ["声量勝負", "Full volume"],
    effect: ["笑い声と掛け声の範囲＋35%", "Laugh and shout radius +35%"],
    skills: [laugh, shout],
  },
  {
    key: "sport",
    id: race,
    name: ["体育会系", "Athlete"],
    effect: [
      "槍・ラクロス・競馬の威力＋40%",
      "Spear, lacrosse and racing damage +40%",
    ],
    skills: [spear, lacrosse, race],
  },
  {
    key: "party",
    id: wineParty,
    name: ["まだ飲める！", "Another bottle"],
    effect: ["ワイン会の間隔を40%短縮", "Wine night cooldown −40%"],
    skills: [wineParty, karaoke],
  },
] as const;
export const chiFeatured = [
  shout,
  wineParty,
  spear,
  lacrosse,
  soda,
  karaoke,
  race,
  pilates,
  romance,
  boxer,
  stumbler,
];
export const chiFrames = [
  [34, 31],
  [35],
  [4, 5],
  [6, 7],
  [8, 9],
  [10, 11],
  [12, 13, 33],
  [16, 17, 18, 19],
  [20, 21],
  [22, 23],
  [14],
  [30, 15],
  [24, 25, 26, 27],
  [28],
  [29],
];
export function chiCell(frame: number) {
  const sheet = frame >= 32 ? "chi-base" : frame >= 16 ? "chi-extra" : "chi";
  const columns = sheet === "chi-base" ? 2 : 4;
  return { sheet, columns, index: frame % 16 };
}
export function chiIcon(id: number) {
  if (id === stumbler) return { sheet: "chi-stumbler", columns: 3, index: 0 };
  if (id === boxer) return { sheet: "chi-boxer", columns: 3, index: 0 };
  const frames = chiFrames[id - laugh];
  return chiCell(frames[frames.length - 1]);
}
export const cooldown = [3, 4, 4, 5, 6, 9, 19, 14, 10, 14, 20, 19];
const duration = [
  0.72, 0.58, 0.62, 0.64, 0.82, 1, 1.65, 2.3, 1, 1.1, 0.75, 0.65, 1.25, 1, 1,
];
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const pink = "#ff89b4",
  gold = "#ffce62";
type Action = {
  index: number;
  start: number;
  target: Guest;
  face: number;
  fired: boolean;
  hit: Set<Guest>;
};
export class Chi {
  path?: (typeof chiPaths)[number];
  action?: Action;
  ally?: ChiBoxer;
  tallFriend?: ChiStumbler;
  boostUntil = 0;
  private nextDrunk = 0;
  private drunkIndex = 0;
  private cursor = 0;
  private ready = chiMenu.map(() => 0);
  drunk(s: Shift) {
    return s.spotlight.active || s.spotlight.charge >= 50;
  }
  power(s: Shift) {
    return (this.drunk(s) ? 1.3 : 1) * (s.time < this.boostUntil ? 1.35 : 1);
  }
  get riding() {
    return this.action?.index === 7;
  }
  frame(s: Shift) {
    const a = this.action;
    if (!a) return s.moving ? [0, 1, 2, 3][Math.floor(s.time * 9) % 4] : 32;
    const frames = chiFrames[a.index],
      age = s.time - a.start;
    return a.index === 7
      ? 16 + (Math.floor(age * 11) % 4)
      : frames[
          Math.min(
            frames.length - 1,
            Math.floor((age / duration[a.index]) * frames.length),
          )
        ];
  }
  beat(s: Shift, source: number, combo = false) {
    const at = combo ? (s.guests.find((g) => g.hp > 0) ?? s.p) : s.p;
    s.floor.burst(
      s,
      at,
      combo ? 124 : 170,
      combo ? 2.6 : 1.8,
      "ふざっけんなよ！",
      pink,
      source,
    );
  }
  private scoreIndex(i: number) {
    return i < soloCount ? i : chiMenu.length + i - soloCount;
  }
  private voiceRadius(s: Shift, i: number, level: number) {
    const bonus = i === 0 && level >= 2 && s.upgrades[lemon] >= 2 ? 50 : 0;
    return ((i ? 150 : 140) + level * 10 + bonus) * (this.path?.key === "voice" ? 1.35 : 1);
  }
  private summon(s: Shift, source: number, id: number) {
    const i = id - laugh, level = s.upgrades[id];
    if (!level || s.time < this.ready[i] ||
        !s.guests.some((g) => g.hp > 0 && distance(s.p, g) <= 210)) return false;
    this.ready[i] = s.time + personalSkill.chiDelay(cooldown[i], level);
    s.cast(source + i);
    return true;
  }
  tick(s: Shift, source: number) {
    const t = s.time;
    if (!this.ally && this.summon(s, source, boxer)) {
      this.ally = new ChiBoxer(s);
      s.sound("bell");
    }
    if (!this.tallFriend && this.summon(s, source, stumbler)) {
      this.tallFriend = new ChiStumbler(s);
      s.sound("glass");
    }
    if (this.ally && !this.ally.tick(s, source + boxer - laugh)) this.ally = undefined;
    if (this.tallFriend && !this.tallFriend.tick(s, source + stumbler - laugh))
      this.tallFriend = undefined;
    if (this.action && t - this.action.start >= duration[this.action.index])
      this.action = undefined;
    if (!this.action) {
      let target: Guest | undefined,
        d = Infinity;
      for (const g of s.guests)
        if (g.hp > 0 && distance(s.p, g) < d) {
          target = g;
          d = distance(s.p, g);
        }
      if (!target) return;
      let index = -1;
      if (
        this.drunk(s) &&
        t >= this.nextDrunk &&
        d <= [182, 90, 150, 230, 200][this.drunkIndex]
      ) {
        index = soloCount + this.drunkIndex;
        this.drunkIndex = (this.drunkIndex + 1) % drunkMoves.length;
        this.nextDrunk = t + 2.6;
      } else {
        for (let j = 0; j < soloCount; j++) {
          const i = (j + this.cursor) % soloCount,
            level = s.upgrades[laugh + i];
          if (
            !level ||
            t < this.ready[i] ||
            d >
              [
                this.voiceRadius(s, 0, level),
                this.voiceRadius(s, 1, level),
                220,
                290,
                235,
                220,
                Infinity,
                250,
                120,
                Infinity,
              ][i]
          )
            continue;
          index = i;
          this.cursor = (i + 1) % soloCount;
          this.ready[i] =
            t +
            personalSkill.chiDelay(cooldown[i],level) *
              (i === 6 && this.path?.key === "party" ? 0.6 : 1);
          break;
        }
      }
      if (index < 0) return;
      s.cast(source + this.scoreIndex(index));
      this.action = {
        index,
        start: t,
        target,
        face: target.x >= s.p.x ? 1 : -1,
        fired: false,
        hit: new Set(),
      };
    }
    const a = this.action,
      i = a.index,
      age = t - a.start;
    const level = i < soloCount ? s.upgrades[laugh + i] : 1,
      score = source + this.scoreIndex(i);
    const sport = this.path?.key === "sport" ? 1.4 : 1;
    if (i === 7) {
      s.hurt = Math.max(s.hurt, 0.12);
      for (const g of s.guests)
        if (g.hp > 0 && !a.hit.has(g) && distance(s.p, g) < 66) {
          a.hit.add(g);
          s.damage(g, s.power * (4 + level) * sport, score);
          s.fx(g, 30, gold, "!", 0.25);
        }
      return;
    }
    if (i === 8) s.hurt = Math.max(s.hurt, 0.12);
    if (
      a.fired ||
      age <
        duration[i] *
          (i === 12
            ? 0.75
            : i >= 13
              ? 0.4
              : chiFrames[i].length === 1
                ? 0
                : i === 6
                  ? 0.34
                  : 0.5)
    )
      return;
    a.fired = true;
    const at =
      a.target.hp > 0 ? a.target : (s.guests.find((g) => g.hp > 0) ?? a.target);
    a.target = at;
    a.face = at.x >= s.p.x ? 1 : -1;
    const angle = Math.atan2(at.y - s.p.y, at.x - s.p.x);
    const burst = (r: number, p: number, label: string, center: Point = s.p) =>
      s.floor.burst(s, center, r, p, label, pink, score);
    const heal = (hp: number) => {
      const gained = Math.min(hp, s.maxHp - s.hp);
      s.hp += gained;
      if (gained > 0) s.fx(s.p, 44, "#72ffbf", "+" + gained, 0.7);
    };
    const fizzy = i === 0 && level >= 2 && s.upgrades[lemon] >= 2;
    switch (i) {
      case 0:
      case 1:
        burst(
          this.voiceRadius(s, i, level),
          (1.55 + 0.55 * level) * (fizzy ? 1.5 : 1),
          i ? "しょっ！" : "あははは！",
        );
        break;
      case 2:
        s.fx(s.p, 48, gold, "ヤー！");
        for (const g of s.guests) {
          const x = g.x - s.p.x,
            y = g.y - s.p.y,
            along = x * Math.cos(angle) + y * Math.sin(angle);
          if (
            g.hp > 0 &&
            along >= -12 &&
            along <= 220 &&
            Math.abs(x * Math.sin(angle) - y * Math.cos(angle)) < 26 + g.r
          ) {
            s.damage(g, s.power * (3 + level) * sport, score);
            s.fx(g, 22, gold);
          }
        }
        break;
      case 3:
      case 4: {
        const count = i === 3 ? level + 2 : level * 2 + 7,
          speed = i === 3 ? 510 : 290;
        for (let j = 0; j < count; j++) {
          const theta =
            angle + (j - (count - 1) / 2) * (i === 3 ? 0.075 : 0.16);
          s.shots.push({
            ...s.p,
            vx: speed * Math.cos(theta),
            vy: speed * Math.sin(theta),
            life: 0.95,
            basic: i === 3 ? "lacrosse" : undefined,
            bubble: i === 4,
            pellet: i === 3 ? 1.45 * sport : 0.95,
            source: score,
          });
        }
        s.sound("throw");
        break;
      }
      case 5:
      case 9:
        if (i === 5 && level >= 2 && s.upgrades[laugh] >= 2)
          burst(150, 4 + level, "あはは！", at);
        if (i === 9) heal(4 + level * 2);
        for (const g of s.guests)
          if (
            g.hp > 0 &&
            distance(i === 5 ? at : s.p, g) < (i === 5 ? 96 : 145) + 12 * level
          ) {
            g.dazed = Math.max(
              g.dazed,
              (1.5 + 0.5 * level) * (g.kind === 4 ? 0.35 : 1),
            );
            s.fx(g, 24, pink, i === 5 ? "♪ …？" : "♥", 0.8);
          }
        break;
      case 6:
        heal(10 + level * 4);
        s.spotlight.gain(t, 24 + level * 6);
        s.sound("cheers");
        break;
      case 8:
        burst(120, 2 + level, "V！");
        break;
      case 10:
        burst(182, 3.2, drunkMoves[0][0]);
        break;
      case 11:
        if (distance(s.p, at) <= 110) {
          burst(65, 4.8, "ペン！", at);
          s.fx({ x: at.x + a.face * 10, y: at.y + 4 }, 23, gold, "✦", 0.32);
        }
        break;
      case 12:
        burst(150, 4, "ドテッ！");
        s.hurt = Math.max(s.hurt, 0.55);
        break;
      case 13:
        burst(116, 2.4, "♥", at);
        s.fx(s.p, 36, pink, drunkMoves[3][0], 0.9);
        at.dazed = Math.max(at.dazed, 2);
        break;
      case 14:
        this.boostUntil = t + 5;
        burst(150, 2, drunkMoves[4][0]);
        s.fx(s.p, 35, gold, "ATK +35%", 0.95);
        break;
    }
  }
}
