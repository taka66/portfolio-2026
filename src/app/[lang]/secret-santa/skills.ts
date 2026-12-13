import type { Character } from "@/lib/santa/avatars";
import { theme } from "./field";
import type { Fight } from "./fight";

export type Fighter = Character | "bar" | "royal";
type Move = {
  name: [string, string];
  angles?: number[];
  speed?: number;
  size?: number;
  boost?: number;
  guard?: number;
  refill?: boolean;
  lob?: boolean;
  reload?: number;
};
export const moves: Record<Fighter, Move> = {
  royal: {
    name: ["皇帝パレード", "Royal parade"],
    guard: 1.2,
    boost: 3,
    refill: true,
  },
  santa: {
    name: ["空から速達", "Air mail"],
    lob: true,
    angles: [-0.16, 0, 0.16],
  },
  deer: { name: ["そり特急", "Sleigh rush"], boost: 4, guard: 0.7 },
  snow: { name: ["かまくらバリア", "Igloo guard"], guard: 2.5 },
  penguin: {
    name: ["氷のつぶて", "Ice flurry"],
    angles: [-0.13, 0, 0.13],
    speed: 285,
  },
  fox: {
    name: ["九尾返し", "Nine tails"],
    angles: [-0.92, -0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66, 0.92],
    speed: 196,
  },
  bear: { name: ["雪崩注意", "Avalanche"], size: 17, speed: 214 },
  cat: { name: ["猫パンチ連打", "Quick paws"], refill: true, reload: 2.3 },
  rabbit: {
    name: ["月面ジャンプ", "Moon jump"],
    boost: 2.5,
    lob: true,
    size: 10,
  },
  pigeon: { name: ["終電ダッシュ", "Last train"], boost: 5, refill: true },
  toast: {
    name: ["こんがり三枚", "Triple toast"],
    angles: [-0.19, 0, 0.19],
    speed: 235,
    size: 6,
  },
  capy: { name: ["いい湯だな", "Spa break"], guard: 1.5, refill: true },
  sushi: {
    name: ["回転ずし食べ放題", "Sushi wheel"],
    angles: Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6),
    speed: 212,
  },
  alien: {
    name: ["未確認飛行物体", "UFO swarm"],
    angles: [-0.35, 0, 0.35],
    speed: 172,
  },
  radish: { name: ["弾丸キック", "Rocket kick"], speed: 410, size: 8 },
  pudding: {
    name: ["特盛ぷるぷる", "Jelly quake"],
    angles: [-0.23, 0, 0.23],
    size: 9,
  },
  shrimp: {
    name: ["全員おごり！", "On the house"],
    angles: [-0.38, -0.19, 0, 0.19, 0.38],
    speed: 182,
  },
  bar: {
    name: ["ラストオーダー", "Last orders"],
    angles: [-0.32, -0.16, 0, 0.16, 0.32],
    speed: 203,
    boost: 3,
  },
};
export function award(s: Fight, i: number, en: boolean) {
  const p = s.players[i],
    n = p.closes;
  if (n >= 2)
    return en ? `Dodge legend · ${n} close calls` : `神回避 · CLOSE ${n}回`;
  if (p.score === 5 && !s.players[1 - i].score)
    return en ? "Perfect game · 5–0" : "完全勝利 · 5対0";
  if (p.hits >= 2 && p.hits * 2 >= p.shots)
    return en
      ? `Sharpshooter · ${p.hits} hits`
      : `雪玉の名手 · ${p.shots}投で${p.hits}点`;
  if (p.cover > Math.max(3, s.time * 0.38))
    return en
      ? `Bank camper · ${Math.floor(p.cover)}s`
      : `引きこもり職人 · 雪棚の陰に${Math.floor(p.cover)}秒`;
  if (p.shots >= 8 && p.score * 5 < p.shots)
    return en
      ? `Snow spender · ${p.shots} throws`
      : `雪玉の無駄遣い · ${p.shots}投`;
  if (p.used)
    return en
      ? `Showstopper · ${p.used} specials`
      : `見せ場の主役 · 必殺技${p.used}回`;
  if (n) return en ? "Narrow escape · 1 close call" : "間一髪 · CLOSE 1回";
  return !p.shots
    ? en
      ? "Snow watcher"
      : "雪見の達人"
    : en
      ? `Snow pitcher · ${p.shots} throws`
      : `雪のピッチャー · ${p.shots}投`;
}
export const descriptions: Record<Fighter, [string, string]> = {
  royal: ["全補充して加速、短いバリア", "Refill, boost and guard"],
  santa: ["山なり3球", "3 lobs"],
  deer: ["加速と短いバリア", "Sprint + guard"],
  snow: ["2.5秒間バリア", "2.5s guard"],
  penguin: ["速球3連", "Triple fastball"],
  fox: ["9方向に反射球", "9 ricochets"],
  bear: ["巨大な雪玉", "Giant snowball"],
  cat: ["全補充して高速連投", "Refill + rapid fire"],
  rabbit: ["大玉を山なりに投げて加速", "Big lob + sprint"],
  pigeon: ["全補充して5秒加速", "Refill + 5s sprint"],
  toast: ["加速する3球", "3 accelerating shots"],
  capy: ["全補充とバリア", "Refill + guard"],
  sushi: ["全方向に12球", "12-way volley"],
  alien: ["追尾する3球", "3 homing shots"],
  radish: ["超速の大玉", "Supersonic shot"],
  pudding: ["波打つ大玉3球", "3 wavy boulders"],
  shrimp: ["残弾を使わず5球", "5 free shots"],
  bar: ["5本投げて3秒間大暴れ", "5 bottles + sprint"],
};

export function unlocksBar(s: Fight, preview: boolean) {
  return s.boss && !preview && s.players[0].score > s.players[1].score;
}

export function rewardForWin(s: Fight, solo: boolean, preview: boolean) {
  if (!solo || preview || s.players[0].score <= s.players[1].score) return null;
  if (unlocksBar(s, preview)) return "bar";
  return [5, 6].includes(theme(s.map)) ? "royal" : null;
}
