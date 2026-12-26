import { Naoto, rushNaoto, naotoMenu, naotoPaths } from "./naoto";
import { KaiGolf, golfMenu, driver, putter } from "./kaiGolf";
import { Comedy, comedyMenu, bandComedy, coupleComedy, soloComedy } from "./comedy";
import { armor, homer, toastMura, KaiPlays, kaiPlays } from "./kaiPlays";
import { countSlots, mealId, sharedLimit, personalLimit } from "./slots";
import { personalSkill, baseSkill, rankHp, rankPower } from "./growth";
import { cleanTier, luckyLifetime, luckyLimit, luckyTier, newBonuses, prices, speedTier, vipPrice } from "@/lib/arcadeBonus";
import { Rio, rioMenu, rioPaths, rioRiff, leadVoice, oddMeter, feedback, singBack, waterBreak } from "./rio";
import { Nana, nanaMenu, nanaPaths, danceStep, mixDeck, onMe, smokeBreak, bento, familyMeal, breakfast } from "./nana";
import { Mura, muraMenu, muraPaths, vintageWine, cardamom, bigFriend, kickOff, bilingual, bottomlessSake, businessTrip, pralines, mealPrep, nightcap, nightPercent } from "./mura";
import { Chi, chiMenu, chiPaths, chiFeatured, laugh, karaoke as forcedSong, drunkMoves } from "./chi";
import { houseCat, catCard } from "./pingCat";
import { rivalryCard, rivalry } from "./rivalry";
import { pinMenu, scatter } from "./pingPins";
import { Ping, dishShelf, pourOver, homeMenu, pingMenu, pingPaths, rifle } from "./ping";
import { Setlog, setlog, setlogCard } from "./setlog";
import { TomoPlayer, tomoMenu, tomoPaths, quickSake, bikeRush, rethink, host, wheel, climb, retort, room } from "./tomoPlayer";
import { KaiPlayer, kaiMenu, kaiPaths, squidThrow } from "./kaiPlayer";
import { GuestArrival } from "./guestArrival";
import { BarVisit } from "./leopard";
import { Owner } from "./owner";
import { addPatrons, type Patron } from "./izakaya";
import { Kai } from "./kai";
import type { Riverside } from "./riverside";
import { Fuji, ball, fujiMenu, fujiPaths, bath, unaju, eelPercent } from "./fuji";
import {
  Ten,
  tenPaths,
  companions,
  tenMenu,
  plush,
  kleiner,
  duel,
  tuna,
  dance,
  dream,
  drag,
  iqos,
  thumb,
  petToast,
} from "./ten";
import {
  Asa,
  asaMenu,
  asaPaths,
  vinyl,
  serve,
  smash,
  electric,
  curry,
  biryani,
} from "./asa";
import {
  Kawa,
  kawaMenu,
  kawaPaths,
  acoustic,
  karaoke,
  stomp,
  hug,
  cigarette,
  reconcile,
  spinAsa,
} from "./kawa";
import { Traits, traitSource } from "./traits";
import { Holdout, type Call } from "./holdout";
import { Counter } from "./counter";
import { causes, guestCause, hitAngle, type Cause, type Hit } from "./combat";
import { Regular } from "./regulars";
import { counts, firstExtra, profiles, extraSkins, type RegularType } from "./guests";
import { ultimates, superRecipe } from "./ultimate";
import { Spotlight, signature } from "./spotlight";
import { progress, unlockedGoal, goals, goalIds } from "./mastery";
import {
  Staff,
  staffMenu,
  staffPaths,
  toast,
  bike,
  shaker,
  mine,
  pachinko,
  boatRace,
  murmur,
} from "./staff";
import {
  MuneSkills,
  munePaths,
  ingredients,
  muneMenu,
  muneSource,
  vintage,
  mv,
  chai,
  levitate,
  riff,
  stir,
} from "./mune";
import { BarSkills, barMenu, squat, outburst, kiss, coverMune, coverMegu } from "./barSkills";
import { TomoDuel, last500, last500Card } from "./tomoDuel";
import { Tomo, moves as tomoMoves } from "./tomo";
import { Infusions, infusions } from "./infusions";
import { equipment } from "./ledger";
import { DjSkills, djMenu, djSource, sway, bass, slips } from "./djSkills";
import { SecretSkill } from "./secrets";
import { cleanStart, sales } from "../../../lib/sales";
import { clearSeats, aroundSeats, karaokeEntrance } from "./karaoke";
import { clearTables, approach } from "./tables";
import { Floor } from "./floor";
import { Encore, director, milestones, comboWindow, sssTarget } from "./encore";
import { Vault } from "./vault";
import { water, club } from "./walk";
import { Banter, lead } from "./story";
import { Overtime } from "./overtime";
import { Night, regulars } from "./night";
import { W, H, clamp } from "./field";
export { W, H, clamp } from "./field";
import {
  spiceRadius,
  Drinks,
  shot,
  tea,
  shirt,
  diva,
  mule,
  spice,
  round,
} from "./drinks";
import { Specials, lemon, fizz, wine } from "./specials";
export const kawaSource = traitSource + 1;
export const asaSource = kawaSource + kawaMenu.length;
export const tenSource = asaSource + asaMenu.length;
export const fujiSource = tenSource + tenMenu.length;
export const kaiSource = fujiSource + fujiMenu.length;
export const tomoSource = kaiSource + kaiMenu.length;
export const fireSource = tomoSource + tomoMenu.length;
export const setlogSource = fireSource + 1;
export const pingSource = setlogSource + 1;
export const muraSource = pingSource + pingMenu.length;
export const nanaSource = muraSource + muraMenu.length;
export const rioSource = nanaSource + nanaMenu.length;
export const pinSource = rioSource + rioMenu.length;
export const rivalrySource = pinSource + pinMenu.length;
export const catSource = rivalrySource + 1;
export const chiSource = catSource + 1;
export const last500Source = chiSource + chiMenu.length + drunkMoves.length;
export const barSource = last500Source + 1;
export const playSource = barSource + barMenu.length;
export const comedySource = playSource + kaiPlays.length;
export const golfSource = comedySource + comedyMenu.length;
export const naotoSource = golfSource + golfMenu.length;
export const linkSource = naotoSource + naotoMenu.length;
export const crew = {
  chi: { hp: 102, speed: 152, power: 15, delay: 0.67 },
  rio: { hp: 100, speed: 163, power: 15, delay: 0.63 },
  nana: { hp: 100, speed: 155, power: 15, delay: 0.65 },
  naoto: { hp: 155, speed: 116, power: 20, delay: 0.85 },
  mura: { hp: 100, speed: 148, power: 16, delay: 0.68 },
  ping: { hp: 96, speed: 149, power: 16, delay: 0.76 },
  tomo: { hp: 98, speed: 152, power: 15, delay: 0.62 },
  kai: { hp: 105, speed: 147, power: 16, delay: 0.72 },
  fuji: { hp: 100, speed: 150, power: 16, delay: 0.68 },
  ten: { hp: 98, speed: 158, power: 15, delay: 0.69 },
  asa: { hp: 92, speed: 154, power: 16, delay: 0.64 },
  kawa: { hp: 96, speed: 148, power: 17, delay: 0.68 },
  staff: { hp: 95, speed: 151, power: 17, delay: 0.67 },
  dj: { hp: 90, speed: 154, power: 17, delay: 0.66 },
  manager: { hp: 100, speed: 145, power: 18, delay: 0.66 },
};
// Wardrobe IDs predate the contiguous block of personal skills.
const isOutfit = (id: number) => id === shirt || id === diva || id === director;
export function canEquip(hero: keyof typeof crew, i: number) {
  if (i >= rushNaoto) return hero === "naoto";
  if (isOutfit(i)) return hero === "manager";
  if (i === bandComedy) return hero === "asa" || hero === "kawa";
  if (i === coupleComedy) return hero === "asa";
  if (i === soloComedy) return hero === "manager";
  if (i === driver || i === putter) return hero === "kai";
  if (i >= armor && i <= toastMura) return hero === "kai";
  if (i >= squat && i <= coverMegu) return i < coverMune ? hero === "staff" : hero === "tomo";
  if (i === last500) return hero === "tomo";
  if (i >= laugh) return hero === "chi";
  if (i >= dishShelf) return hero === "ping";
  if (i >= rioRiff) return hero === "rio";
  if (i >= danceStep) return hero === "nana";
  if (i >= vintageWine) return hero === "mura";
  if (i >= rifle) return hero === "ping";
  if (i === setlog) return hero === "asa" || hero === "kawa";
  if (i >= quickSake) return hero === "tomo";
  if (i >= squidThrow) return hero === "kai";
  if (i >= ball) return hero === "fuji";
  if (i >= plush) return hero === "ten";
  if (i >= vinyl) return hero === "asa";
  if (i >= acoustic) return hero === "kawa";
  if (i < sway) return true;
  if (i < toast) return hero === "dj";
  if (i < riff) return hero === "staff";
  return hero === "manager";
}

export const pathsByHero = {
  manager: munePaths, staff: staffPaths, dj: [], kawa: kawaPaths,
  asa: asaPaths, ten: tenPaths, fuji: fujiPaths, kai: kaiPaths,
  tomo: tomoPaths, ping: pingPaths, mura: muraPaths, nana: nanaPaths,
  rio: rioPaths, chi: chiPaths, naoto: naotoPaths,
} as const satisfies Record<keyof typeof crew, readonly unknown[]>;

export const startingSkill = {
  manager: riff,
  staff: toast,
  kawa: acoustic,
  asa: vinyl,
  ten: plush,
  fuji: ball,
  kai: squidThrow,
  chi: laugh,
  naoto: rushNaoto,
  rio: rioRiff,
  nana: danceStep,
  mura: vintageWine,
  ping: rifle,
  tomo: quickSake,
  dj: sway,
} satisfies Record<keyof typeof crew, number>;
export const isPersonal = (id: number) => id >= sway || isOutfit(id);
export const menu = [
  [
    "連投",
    "Double pour",
    "一度に投げる瓶が1本増える",
    "One more bottle per throw",
  ],
  [
    "早業",
    "Quick hands",
    "投げる間隔が15%短くなる",
    "15% shorter throw interval",
  ],
  ["原酒", "Overproof", "すべての攻撃力が35%上がる", "All damage +35%"],
  [
    "炭酸割り",
    "Fizz",
    "瓶が割れて周囲にもダメージ",
    "Add or expand splash damage",
  ],
  [
    "アイス",
    "On ice",
    "氷が1つ増え、周囲を回って客を弾く",
    "Add an orbiting ice cube",
  ],
  [
    "ベル",
    "Bell",
    "定期的に音波で周囲を一掃する",
    "Send out stronger shockwaves",
  ],
  ["千鳥足", "Quickstep", "移動速度が12%上がる", "Move 12% faster"],
  [
    "チップ回収",
    "Tip jar",
    "経験値を引き寄せる範囲が広がる",
    "Wider pickup range",
  ],
  ["まかない", "Staff meal", "今すぐ体力を35回復する", "Recover 35 HP now"],
  [
    "追いレモン",
    "Lemon relay",
    "レモンが近くの客へ次々に跳ねる",
    "Bounce lemon slices between guests",
  ],
  [
    "シャンパンコール",
    "Champagne pop",
    "泡の噴射で一直線に客を貫く",
    "Pierce a line of guests with a foamy jet",
  ],
  [
    "赤の飲みこぼし",
    "Wine trail",
    "歩いた跡に赤ワインが残り、踏んだ客にダメージ",
    "Leave damaging pools of wine behind you",
  ],
  [
    "イエガー",
    "Jäger",
    "近くの客にショットを振る舞い、ダメージと足止め",
    "Serve close guests a stunning shot",
  ],
  [
    "台湾茶割り",
    "Taiwan tea",
    "13秒ごとに体力を回復",
    "Recover HP every 13 seconds",
  ],
  [
    "暑くなってきた",
    "Lose a layer",
    "タンクトップ、上裸の順に攻撃力＋20%・移動＋8%",
    "Tank top then shirtless. +20% power and +8% speed per layer",
  ],
  [
    "ショータイム",
    "Showtime",
    "24秒ごとに7秒間変身し、全方向に星を放つ",
    "Fire stars for 7s now and every 24s",
  ],
  [
    "鬼モスコミュール",
    "Mule kick",
    "囲んできた客を一気に吹き飛ばす",
    "Blast nearby guests backwards",
  ],
  [
    "カルダモン焼酎",
    "Cardamom",
    "香りの中を歩く客の足が遅くなる",
    "Slow guests in a fragrant cloud",
  ],
  [
    "店長も一杯",
    "One for me",
    "一杯ごとに攻撃力＋25%。ふらつく。3杯で後半に泥酔覚醒",
    "Gain 25% power per drink and sway. 3 drinks unlock late Overdrive",
  ],
  [
    "映画監督",
    "Director",
    "20秒ごとに客を止め、再開時に全体攻撃",
    "Freeze the crowd every 20s, then hit everyone",
  ],
  ...djMenu,
  ...staffMenu,
  ...muneMenu,
  ...kawaMenu,
  ...asaMenu,
  ...tenMenu,
  ...fujiMenu,
  ...kaiMenu,
  ...tomoMenu,
  setlogCard,
  ...pingMenu,
  ...muraMenu,
  ...nanaMenu,
  ...rioMenu,
  ...homeMenu,
  ...pinMenu,
  rivalryCard,
  catCard,
  ...chiMenu,
  last500Card,
  ...barMenu,
  ...kaiPlays,
  ...comedyMenu,
  ...golfMenu,
  ...naotoMenu,
] as const;
export function skillTitle(id: number, hero: keyof typeof crew, en: boolean) {
  if (id === round && hero !== "manager")
    return en ? "A drink from Mune" : "店長からの一杯";
  return menu[id][en ? 1 : 0];
}

const basicRecipes = [
  {
    base: lemon,
    partner: shot,
    name: ["電撃イエガー", "Live Wire"],
    effect: [
      "レモンがさらに2人に跳ね、全員を足止め",
      "Two extra bounces that stun every target",
    ],
  },
  {
    base: fizz,
    partner: diva,
    name: ["シャンパンタワー", "Champagne Tower"],
    effect: ["泡が扇状に3方向へ噴射", "Spray three piercing jets in a fan"],
  },
  {
    base: wine,
    partner: spice,
    name: ["ホットサングリア", "Hot Sangria"],
    effect: [
      "ワインが広がり、踏んだ客を足止め",
      "Wider pools that trap guests",
    ],
  },
  {
    base: tea,
    partner: 4,
    name: ["氷結台湾茶", "Iced tea"],
    effect: [
      "6秒ごとに氷が砕け、周囲の客が凍る",
      "Shatter ice and freeze nearby guests every 6s",
    ],
  },
  {
    base: mule,
    partner: 2,
    name: ["ダブル・モスコ", "Double Mule"],
    effect: [
      "吹き飛ばした直後にもう一度衝撃波",
      "A second kick follows the first",
    ],
  },
  {
    base: shot,
    partner: 0,
    name: ["イエガーボム", "Jäger Bomb"],
    effect: ["配ったショットが弾けて周囲を巻き込む", "Shots burst on contact"],
  },
  {
    base: 3,
    partner: fizz,
    name: ["泡の大噴射", "Foam burst"],
    effect: ["シャンパンを前後に噴射", "Spray champagne in both directions"],
  },
  {
    base: 3,
    partner: lemon,
    name: ["追いレモンサワー", "Lemon soda"],
    effect: ["レモンが弾けてさらに3回跳ねる", "Three extra citrus bounces"],
  },
] as const;
export const caps = [
  4,
  5,
  8,
  4,
  5,
  5,
  3,
  4,
  Infinity,
  4,
  4,
  4,
  4,
  3,
  2,
  1,
  4,
  3,
  4,
  1,
  ...djMenu.map(() => 5),
  ...staffMenu.map(() => 5),
  ...muneMenu.map(() => 5),
  ...kawaMenu.map(() => 5),
  ...asaMenu.map(() => 5),
  ...tenMenu.map((_, i) =>
    i === 0 ? companions.length : plush + i === dream ? 1 : 5,
  ),
  ...fujiMenu.map((_, i) => (ball + i === bath ? 1 : 5)),
  ...kaiMenu.map(() => 5),
  ...tomoMenu.map((_,i) => quickSake+i===room ? 1 : 5),
  3,
  ...pingMenu.map(() => 5),
  ...muraMenu.map(() => 5),
  ...nanaMenu.map(() => 5),
  ...rioMenu.map(() => 5),
  ...homeMenu.map(() => 5),
  ...pinMenu.map(() => 5),
  5, // 仁義なき争い
  5, // 猫の手も借りたい
  ...chiMenu.map(() => 5),
  5, // ラスト500円
  ...barMenu.map(() => 5),
  ...kaiPlays.map(() => 5),
  ...comedyMenu.map(() => 5),
  ...golfMenu.map(() => 5),
  ...naotoMenu.map(() => 5),
];
export const duration = 600;
export const bottleEvolution = {
  name: ["ボトル・カスケード", "Bottle Cascade"],
  requires: [0, 3],
  level: 3,
} as const;
export const recipes = [
  ...basicRecipes.map((r) => ({ ...r, level: 1 })),
  ...infusions,
  ...signature,
  ...ultimates,
];
export const combos = [
  ...recipes,
  // These extra combos have no discovery bits.
  {
    base: pourOver, partner: tea, level: 2,
    name: ["珈琲と台湾茶", "Coffee and tea"] as const,
    effect: ["香りの範囲が広がり、コーヒーがさらに3秒続く", "Wider coffee aroma that lasts three extra seconds."] as const,
  },
  {
    base: laugh, partner: lemon, level: 2,
    name: ["弾ける笑い", "Zesty laugh"] as const,
    effect: ["高笑いの範囲が広がり、威力も1.5倍", "Wider laughter with 50% more damage."] as const,
  },
  {
    base: houseCat, partner: dishShelf, level: 2,
    name: ["大惨事", "Crockery chaos"] as const,
    effect: ["棚を置くと猫が皿を落として周囲を攻撃。棚は残る", "The cat knocks plates off each new shelf, damaging nearby guests."] as const,
  },
  {
    base: laugh, partner: forcedSong, level: 2,
    name: ["もらい笑い", "Contagious laughter"] as const,
    effect: ["カラオケの相手からも笑い声が広がる", "The karaoke target echoes your laugh for area damage."] as const,
  },
  {
    ...bottleEvolution,
    base: bottleEvolution.requires[0],
    partner: bottleEvolution.requires[1],
    effect: ["瓶が次の客へ連鎖する", "Bottles chain to nearby guests"] as const,
  },
];
export type Recipe = (typeof combos)[number];
export function remaining(r: Recipe, levels: readonly number[], id: number) {
  return id === r.base || id === r.partner
    ? Math.max(0, r.level - levels[id])
    : 0;
}
export function finishes(levels: readonly number[], id: number, amount = 1) {
  return combos.filter(
    ({ base, partner, level }) =>
      (id === base || id === partner) &&
      levels[id] < level &&
      levels[id] + amount >= level &&
      levels[id === base ? partner : base] >= level,
  );
}
export type Point = { x: number; y: number };
export type Guest = Point & {
  patron?: Patron;
  toastAt?: number;
  special?: Regular;
  vip?: boolean;
  hostileAt?: number;
  lucky?: { tier: number; until: number };
  swept?: number;
  burn?: { until: number; next: number; source: number };
  role?: number;
  acted?: boolean;
  lastHit?: Fx;
  regular?: number;
  rush?: boolean;
  skin: number;
  kind: number;
  hp: number;
  max: number;
  speed: number;
  flash: number;
  ice: number;
  dazed: number;
  r: number;
  seed: number;
  step: number;
};
type Bottle = Point & {
  pellet?: number;
  guided?: Guest;
  tequila?: boolean;
  pierced?: Guest[];
  fujiItem?: "ring" | "bracelet" | "mug" | "pixel" | "seek";
  tenItem?: "mini" | "stick" | "bowl";
  basic?:
    | "voice"
    | "lacrosse"
    | "rioPick"
    | "vinyl"
    | "redWine"
    | "highball"
    | "pellet"
    | "sake"
    | "squid"
    | "basketball"
    | "paw"
    | "bottle"
    | "smash"
    | "mug"
    | "note"
    | "corn"
    | "suzu"
    | "record";
  through?: Guest;
  bubble?: boolean;
  ember?: boolean;
  star?: boolean;
  source?: number;
  cascade?: boolean;
  vx: number;
  vy: number;
  life: number;
};
type Fx = Point & {
  total?: number;
  critical?: boolean;
  accent?: "bell" | "tea" | "kick" | "bills" | "champagne" | "coins";
  from?: Point;
  age: number;
  life: number;
  color: string;
  r: number;
  text: string;
};
export type Sound =
  | "asaBass"
  | "asaDrum"
  | "asaKeys"
  | "kawaVocal"
  | "electric"
  | "ping"
  | "phone"
  | "shriek"
  | "crazy"
  | "checkout"
  | "oldies"
  | "strum"
  | "slap"
  | "drumTom"
  | "drumCrash"
  | "slapEnd"
  | "mvLead"
  | "mvRhythm"
  | "mvEnd"
  | "stir"
  | "stop"
  | "cheers"
  | "rank"
  | "top"
  | "mix"
  | "burst"
  | "smash"
  | "jackpot"
  | "crit"
  | "bass"
  | "hit"
  | "regularKO"
  | "glass"
  | "xp"
  | "bell"
  | "level"
  | "fever"
  | "engine"
  | "hurt"
  | "boss"
  | "set" | "hut"
  | "zing"
  | "pop"
  | "shotgun"
  | "throw";
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const orbit = (t: number, i: number, n: number) =>
  t * 3.2 + (i * 2 * Math.PI) / n;
export class Shift {
  encore = new Encore();
  costume = false;
  hard = false;
  // HP is fixed at spawn. Damage and pursuit ramp live from minute 2 to 8.
  private get hardProgress() { return clamp((this.time - 120) / 360, 0, 1); }
  private get crowdHP() { return this.hard ? 2 + 1.25 * this.hardProgress : 1; }
  private get regularHP() { return this.hard ? 2.6 + 1.9 * this.hardProgress : 1; }
  get bossHP() { return this.hard ? 1.8 : 1; }
  get attackInterval() { return this.hard ? 0.7 : 1; }
  anniversary = false;
  endless = false;
  overtime?: Overtime;
  daily = 0;
  seed = 0;
  spotlight = new Spotlight();
  guestKOs = counts();
  secret = new SecretSkill();
  mune = new MuneSkills();
  choosingPath = false;
  readonly tomoDuel?: TomoDuel;
  barSkills = new BarSkills();
  readonly barSource = barSource;
  readonly playSource = playSource;
  tomoPlayer = new TomoPlayer();
  chi = new Chi();
  naoto = new Naoto();
  get isNaoto() { return this.id === "naoto"; }
  get isChi() { return this.id === "chi"; }
  rio = new Rio();
  get isRio() { return this.hero === crew.rio; }
  nana = new Nana();
  get isNana() { return this.hero === crew.nana; }
  mura = new Mura();
  get isMura() { return this.hero === crew.mura; }
  ping = new Ping();
  get isPing() { return this.hero === crew.ping; }
  get isTomo() { return this.hero === crew.tomo; }
  kaiPlayer = new KaiPlayer();
  golf = new KaiGolf();
  readonly golfSource = golfSource;
  kaiPlays = new KaiPlays();
  get isKai() { return this.hero === crew.kai; }
  fuji = new Fuji();
  get isFuji() {
    return this.hero === crew.fuji;
  }
  get paths() {
    return pathsByHero[this.id];
  }
  ten = new Ten();
  get isTen() {
    return this.hero === crew.ten;
  }
  comedy = new Comedy();
  setlog = new Setlog();
  asa = new Asa();
  get isAsa() {
    return this.hero === crew.asa;
  }
  kawa = new Kawa();
  get isKawa() {
    return this.hero === crew.kawa;
  }
  djSkills = new DjSkills();
  staff = new Staff();
  mastery = progress();
  earned = progress();
  settleMastery(base = this.mastery) {
    const next = { ...base };
    if (
      this.daily ||
      this.endless ||
      (this.mode !== "win" && this.mode !== "lost")
    )
      return next;
    if (this.isKawa || this.isAsa || this.isTen || this.isFuji || this.isKai || this.isTomo || this.isPing || this.isMura || this.isNana || this.isRio || this.isChi || this.isNaoto) return next;
    const hero = this.isStaff ? "staff" : this.isDj ? "dj" : "manager";
    for (const id of goalIds)
      if (goals[id][0] === hero) next[id] += this.earned[id];
    return progress(next);
  }
  get isStaff() {
    return this.hero === crew.staff;
  }
  traits = new Traits();
  river?: Riverside;
  readonly pinSource = pinSource;
  readonly catSource = catSource;
  readonly tomoSource = tomoSource;
  readonly last500Source = last500Source;
  readonly fujiSource = fujiSource;
  readonly report = {
    hits: 0, lost: 0, healed: 0, blocks: 0, walls: 0, pours: 0, pausedGuests: 0, specials: 0, biggest: 0, teams: 0,
    bySkill: new Map<number, { uses: number; hits: number; kos: number }>(),
    finisher: -1,
  };
  private skillStats(source: number) {
    let row = this.report.bySkill.get(source);
    if (!row) {
      row = { uses: 0, hits: 0, kos: 0 };
      this.report.bySkill.set(source, row);
    }
    return row;
  }
  cast(source: number) {
    this.skillStats(source).uses++;
  }
  totals = Array(linkSource + 1).fill(0) as number[];
  random() {
    if (!this.daily) return Math.random();
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  vault = new Vault();
  volley = 0;
  damageSum = 0;
  burstScore = { count: 0, amount: 0, until: 0 };
  nextImpact = 0;
  ticketKills = 0;
  hitStop = 0;
  rareChoice: number | null = null;
  volleys = 0;
  private movingThrows = 0;
  get isDj() {
    return this.hero === crew.dj;
  }
  cap?: Point & { age: number; start: Point; end: Point; struck: Set<Guest> };
  private spinCap(dt: number) {
    const b = this.cap;
    if (!b) return;
    const previous = b.age;
    b.age = Math.min(0.8, b.age + dt);
    if (previous < 0.4 && b.age >= 0.4) b.struck.clear();
    const returning = b.age >= 0.4;
    const start = returning ? this.p : b.start;
    const t = Math.sin((Math.PI * b.age) / 0.8);
    b.x = start.x + (b.end.x - start.x) * t;
    b.y = start.y + (b.end.y - start.y) * t;
    for (const g of this.guests) {
      if (g.hp <= 0 || b.struck.has(g) || dist(b, g) > g.r + 14) continue;
      b.struck.add(g);
      this.earned.cap++;
      this.damage(
        g,
        this.power * 1.25 * (unlockedGoal(this.mastery, "cap") ? 1.15 : 1),
      );
    }
    if (b.age >= 0.8) this.cap = undefined;
  }
  private basicAttack(): NonNullable<Bottle["basic"]> {
    if (this.isNaoto) return "mug";
    if (this.isChi) return "voice";
    if (this.isRio) return "rioPick";
    if (this.isNana) return "vinyl";
    if (this.isMura) return "redWine";
    if (this.isPing) return "pellet";
    if (this.isTomo) return "sake";
    if (this.isKai) return "squid";
    if (this.isFuji) return "basketball";
    if (this.isTen) return "paw";
    if (this.isStaff) return "mug";
    if (this.isAsa) return "suzu";
    if (this.isKawa) return this.moving ? "corn" : "note";
    if (this.isDj) return "record";
    if (this.moving && ++this.movingThrows === 3) {
      this.movingThrows = 0;
      this.traits.sip(this);
      this.fx(this.p, 31, "#ffc354", "♪", 0.3);
      return "smash";
    }
    return "bottle";
  }
  get cascade() {
    return bottleEvolution.requires.every(
      (id) => this.upgrades[id] >= bottleEvolution.level,
    );
  }
  get lastRound() {
    return this.time >= 510;
  }
  windowEnd = 0;
  drinks = new Drinks();
  night = new Night();
  banter = new Banter();
  get canTalk(): boolean {
    return (
      !this.intro &&
      !this.encore.finish &&
      !this.staff.remaining &&
      !this.kawa.remaining &&
      this.time >= this.spotlight.cutUntil &&
      this.time >= this.floor.receiptUntil &&
      this.time >= this.encore.cheersUntil &&
      !this.encore.evolution &&
      !this.encore.cut &&
      this.time >= this.night.until
    );
  }
  debuted = false;
  get discoveries() {
    return recipes.reduce(
      (mask, r, i) =>
        this.upgrades[r.base] >= r.level && this.upgrades[r.partner] >= r.level
          ? mask | (1 << i)
          : mask,
      0,
    );
  }

  counter = new Counter();
  floor = new Floor();
  specials = new Specials();
  infusions = new Infusions();
  hero: typeof crew.manager;
  p = { x: W / 2, y: 140 };
  time = 0;
  private health = 0;
  get hp() { return this.health; }
  set hp(value: number) {
    if (value > this.health) this.report.healed += value - this.health;
    this.health = value;
  }
  level = 1;
  xp = 0;
  need = 6;
  kills = 0;
  chain = 0;
  cleanChain = 0;
  cleanKOs = 0;
  cleanBurst = 0;
  cleanBurstAt = -1;
  peak = 0;
  comboTime = 0;
  hype = 0;
  fever = 0;
  get feverDuration() {
    return this.hero === crew.manager && unlockedGoal(this.mastery, "fever")
      ? 4.5
      : 4;
  }
  lastDamage?: Hit;
  hurt = 0;
  cool = 0;
  bell = 0;
  spawn = 0;
  boss = 0;
  holdout?: Holdout;
  kai?: Kai;
  tomo?: Tomo;
  get izakaya() { return this.street && !this.floor.tour; }
  get finaleAt() {
    // Leave a full pass of SIGNAL (83.76s) before closing in the karaoke bar.
    return this.floor.club ? duration - 84 : 560;
  }
  get bossArt() {
    if (this.floor.club || this.floor.tour) return "tomo" as const;
    if (this.hasTables) return "owner" as const;
    return this.street ? ("kai" as const) : ("holdout" as const);
  }
  get bossScene() {
    if (this.encore.finish) return 2;
    return this.holdout?.second || this.kai?.second || this.tomo?.encore
      ? 1
      : 0;
  }
  finale?: Guest;
  intro = 0;
  get headliner() {
    if (this.bossArt === "tomo") return this.tomo?.encore
      ? ["Tomo・ラストソング", "Tomo / Last song"]
      : ["Tomo・てか飲もー！", "Tomo / Let's drink!"];
    return this.street
      ? this.kai?.second ? ["Kai・人形使い", "Kai / Puppeteer"] : ["Kai・立ち飲み店員", "Kai / Izakaya"]
      : this.hasTables ? ["オーナー", "Owner"] : ["帰らない幹事", "The Holdout"];
  }
  nextMic = 10;
  visit?: BarVisit;
  arrival?: GuestArrival;
  get dualStaff() {
    return this.hasTables && !this.ping.fullBand && this.id !== "manager" && !this.isStaff && !this.isDj &&
      (this.arrival?.who === "rio" || this.time % 48 < 24);
  }
  private nextRegular = 35;
  private regularIndex = 0;
  private reinforcements = 0;
  private get regularLimit() {
    if (!this.hard || this.time < 120 || this.finale) return 1;
    return this.time < 240 ? 2 : 3;
  }
  private get regularCount() {
    // Reserve a slot until the entrance animation hands its guest to the floor.
    return this.guests.reduce((n, g) => n + Number(!!g.special && g.hp > 0),
      Number(!!this.arrival) + Number(!!this.visit));
  }
  private patronIndex = 0;
  private promoteRegular(g: Guest, index: 0 | 1) {
    g.role = firstExtra + index;
    g.skin = profiles[g.role].skin;
    g.special = new Regular(extraSkins.get(g.skin)!);
    // These two mid-bosses already received bossHP, not crowdHP.
    g.max = g.hp *= 2 * (this.regularHP / this.crowdHP);
    return profiles[g.role].name;
  }
  get heavyweightFighting() {
    return this.guests.some(g => g.hp > 0 && g.special?.type === "hoodie");
  }
  private get regularRotation() {
    // Keep side modes on their original rosters.
    return (this.hasTables || this.izakaya || (this.floor.club && !this.floor.tour)
      ? extraSkins.size : 2) - Number(this.isNaoto);
  }
  private get regularRole() {
    // Kai's first visitor remains the guitarist. Each role appears once per cycle.
    // The hoodie regular occupies slot zero in both lineups.
    const slot = this.isNaoto
      ? 1 + (this.regularIndex % this.regularRotation)
      : (this.regularIndex + (this.izakaya ? 1 : 0)) % this.regularRotation;
    // Keep the bar lineup independent of save indices. The knitter precedes the drummer.
    const barOrder = [0, 1, 10, 3, 11, 5, 14, 6, 7, 8, 9, 2, 4, 13, 12];
    return firstExtra + (this.hasTables ? barOrder[slot] ?? slot : slot);
  }
  private greetingFor(type?: RegularType) {
    if (this.floor.club) return undefined;
    return type === "rio" || (type === "nana" && this.hasTables) ? type : undefined;
  }
  private spawnRegular() {
    const role = this.regularRole;
    const index = this.regularIndex++;
    const rotation = this.regularRotation;
    const profile = profiles[role];
    const type = extraSkins.get(profile.skin)!;
    // Stagger each group, then leave a longer break after larger groups.
    const limit = this.regularLimit;
    const slots = limit - this.regularCount;
    this.reinforcements = Math.min(this.reinforcements || slots, slots) - 1;
    this.nextRegular = this.time + (this.reinforcements ? 2 : 26 + 10 * (limit - 1));
    const greeting = this.greetingFor(type);
    if (!greeting) this.night.announce(this, profile.name);
    const g = this.createGuest(2, undefined, true);
    g.hostileAt = this.time;
    g.special = new Regular(type, Math.floor(index / rotation) % 2 === 1);
    g.skin = profile.skin;
    g.role = role;
    g.speed = type === "hoodie" ? 68 : 58;
    g.max = g.hp *= type === "hoodie" || type === "mohawk" ? 18 : 15;
    if (greeting) {
      g.r = 14;
      g.hostileAt = undefined;
      this.arrival = new GuestArrival(g, greeting, this);
      return;
    }
    if (type === "leopard" && this.hasTables) {
      this.visit = new BarVisit(g);
      return;
    }
    g.r = type === "hoodie" || type === "heckler" ? 21 : type === "linebacker" ? 18 : 14;
    this.guests.push(g);
  }
  private updateVisit(dt: number, reduce: boolean) {
    const visit = this.visit;
    if (!visit) return;
    if (!this.hasTables) {
      this.visit = undefined;
      return;
    }
    if (!visit.tick(this, dt, reduce)) return;
    const g = visit.guest;
    g.hostileAt = this.time;
    g.x = visit.x;
    g.y = visit.y;
    this.guests.push(g);
    this.visit = undefined;
    this.fx(g, 32, "#ffaf51", "!!", 0.55);
  }
  hazards: (Point & { from: Point; age: number; r: number; call?: Call })[] =
    [];

  face = 1;
  stride = 0;
  throwing = 0;
  moving = false;
  shake = 0;
  mode: "booking" | "loot" | "play" | "pause" | "pick" | "win" | "lost" =
    "play";
  guests: Guest[] = [];
  shots: Bottle[] = [];
  drops: (Point & { value: number })[] = [];
  effects: Fx[] = [];
  // A new move granted by the path is free. An already owned starter still counts.
  pathGift?: number;
  get slots() {
    return countSlots(this.upgrades, combos, isPersonal, this.pathGift);
  }
  readonly skillOrder: number[] = [];
  upgrades = caps.map(() => 0);
  wardrobe = 0;
  get layers() {
    return this.wardrobe & 2 ? 2 : this.wardrobe & 1 ? 1 : 0;
  }
  get canDirect() {
    return !!(this.wardrobe & 4);
  }
  get canShow() {
    return !!(this.wardrobe & 8);
  }
  redraws = 2;
  choices: number[] = [];
  constructor(
    public rank = 0,
    readonly id: keyof typeof crew = "manager",
    public sound: (s: Sound) => void = () => {},
    public owned = 0,
    public street = false,
  ) {
    this.hero = crew[id];
    this.tomoDuel = TomoDuel.forHero(id);
    this.target = superRecipe(this);
    if (owned & 1) this.upgrades[0] = 1;
    if (owned & 2) this.upgrades[4] = 1;
    this.upgrades.forEach((level, id) => { if (level) this.skillOrder.push(id); });
    if (owned & 8) this.redraws += 2;
    this.health = this.maxHp;
  }
  equipStarter() {
    const skill = startingSkill[this.id];
    if (!this.upgrades[skill]) this.skillOrder.push(skill);
    this.upgrades[skill] = Math.max(1, this.upgrades[skill]);
  }
  get maxHp() {
    return this.hero.hp + rankHp(this.rank);
  }
  get power() {
    return (
      this.hero.power *
      (this.time < this.kaiPlays.boostedUntil ? 1.25 : 1) *
      (this.isNaoto && this.time < this.naoto.boostUntil ? 1.35 : 1) *
      (this.isChi ? this.chi.power(this) : 1) *
      (this.isPing && this.time < this.ping.sorrowUntil ? 1.5 : 1) *
      this.setlog.multiplier(this.time) *
      (this.time < this.tomoPlayer.intoxicatedUntil ? 1.8 : 1) *
      (this.tomoDuel?.power(this.time) ?? 1) *
      (this.isKawa && this.time < this.kawa.reconciliation.boostedUntil ? 1.3 : 1) *
      (this.river && this.time < this.river.fedUntil ? 1.2 : 1) *
      (this.time < this.counter.boostedUntil ? 1.2 : 1) *
      (this.time < this.mura.boostedUntil ? 1 + nightPercent(this.upgrades[nightcap]) / 100 : 1) *
      (this.time < this.fuji.eelUntil ? 1 + eelPercent(this.upgrades[unaju]) / 100 : 1) *
      (this.time < this.fuji.happyUntil ? 1.3 : 1) *
      (this.time < this.staff.rageUntil ? 1.5 : 1) *
      (this.time < this.traits.until ? 1.24 : 1 + 0.06 * this.traits.cups) *
      (this.spotlight.active && !this.isStaff && !this.isDj ? 1.35 : 1) *
      (this.floor.bonus.has(2) ? 1.15 : 1) *
      (1 + 0.2 * this.upgrades[shirt] + 0.25 * this.upgrades[round]) *
      baseSkill.power(this.upgrades[2]) *
      rankPower(this.rank) *
      (1 + 0.05 * this.vault.bonus)
    );
  }
  extend() {
    if (this.mode !== "win" || this.endless) return;
    this.paidTips = this.tips;
    this.endless = true;
    if (
      this.hasTables &&
      !this.daily &&
      !this.anniversary &&
      !this.floor.tour
    ) {
      this.overtime = new Overtime();
      this.overtime.tick(this, 0);
    }
    this.guestKOs.fill(0);
    this.mode = "play";
  }
  private regularTips = 0;
  paidTips = 0;
  readonly bonuses = newBonuses();
  get vipBonus() {
    return this.daily || this.endless ? 0 : this.bonuses.vip * vipPrice;
  }
  get iceCount() {
    const n = this.upgrades[4];
    return n && this.owned & equipment.ice ? n + 1 : n;
  }
  get hasDjBooth() {
    return !this.river && !this.floor.club && !this.izakaya;
  }
  get djRadius() {
    return this.owned & equipment.speakers ? 78 : 52;
  }
  get result() {
    return {
      kills: this.kills,
      peak: this.peak,
      cleanKOs: this.cleanKOs,
      grazes: this.floor.grazes,
      bonuses: this.bonuses,
      seconds: Math.floor(this.time - (this.endless ? duration : 0)),
      win: this.mode === "win",
    };
  }
  get revenue() {
    return this.daily || this.endless ? 0 : sales(this.result);
  }
  get tips() {
    return (
      this.regularTips +
      this.staff.raceTips +
      this.ten.dragTips +
      this.kawa.tips +
      Math.floor(this.kills / 15) +
      Math.floor(this.time / 30) +
      (this.mode === "win" || this.endless ? 40 : 0) -
      this.paidTips
    );
  }
  get toppled() {
    return this.hasTables && this.time >= 360;
  }
  get hasTables() {
    return !this.river && !this.street && !this.floor.club;
  }
  private clearFurniture(point: Point, body: number) {
    if (this.floor.club) clearSeats(point, body);
    else if (this.hasTables) clearTables(point, body, this.toppled);
  }
  add(kind: number, angle?: number) {
    this.guests.push(this.createGuest(kind, angle));
  }
  private luckyVisits = [0, 0, 0];
  private markLucky(start: number) {
    if (this.daily || this.endless) return;
    for (let i = start; i < this.guests.length; i++) {
      const g = this.guests[i];
      // Reuse the spawn roll without shifting combat or upgrade RNG.
      if (g.special) continue;
      const tier = luckyTier(g.seed / 6.28);
      if (tier !== undefined && this.luckyVisits[tier] < luckyLimit(tier, this.time)) {
        this.luckyVisits[tier]++;
        g.lucky = { tier, until: this.time + luckyLifetime };
      }
    }
  }
  private createGuest(kind: number, angle = this.random() * Math.PI * 2, regular = false): Guest {
    const elite = kind === 4;
    const baseHp = elite
      ? 600 + this.time * 7
      : [16, 10, 44, 24][kind] * (1 + this.time / 140 + (this.time / 128) ** 2);
    const scaledHp = this.anniversary
      ? Math.ceil(baseHp * 1.25)
      : !elite && this.overtime?.index === 2
        ? baseHp * 1.35
        : baseHp;
    const hp = scaledHp * (elite ? this.bossHP : regular ? this.regularHP : this.crowdHP);
    const x = this.p.x + Math.cos(angle) * 295,
      y = this.p.y + Math.sin(angle) * 295;
    const pos = { x: clamp(x, 12, W - 12), y: clamp(y, 12, H - 12) };
    if (dist(pos, this.p) < 185) {
      pos.x = this.p.x + (this.p.x < W / 2 ? 240 : -240);
    }
    const skins = [
      [4, 8, 9, 12, 14, water, club],
      [11, 12, 8, water],
      [10, 15, 6],
      [9, 14, 7, club],
      [13, 10, 15, 6, 13],
    ][kind];
    if (!this.hasDjBooth && skins.at(-1) === club) skins.pop();
    const skin = elite
      ? skins[(this.boss - 1) % skins.length]
      : skins[Math.floor(this.random() * skins.length)];
    const body = elite ? 23 : kind === 2 ? 15 : 11;
    this.clearFurniture(pos, body);
    if (this.floor.club && dist(pos, this.p) < 150) {
      pos.x = this.p.x < W / 2 ? W - 90 : 135;
      pos.y = H - 42;
    }
    this.spotlight.visitors++;
    return {
      ...pos,
      skin,
      hostileAt: elite ? this.time : undefined,
      regular: elite ? this.boss - 1 : undefined,
      kind,
      hp,
      max: hp,
      r: body,
      speed: [36, 68, 26, 46, 32][kind] + this.time * 0.14,
      flash: 0,
      ice: 0,
      dazed: 0,
      step: 0,
      seed: this.random() * 6.28,
    };
  }
  fx(
    p: Point,
    r: number,
    color: string,
    text = "",
    life = 0.32,
    accent?: Fx["accent"],
  ) {
    if (this.effects.length < 170 || life > 0.5)
      this.effects.push({
        x: p.x,
        y: p.y,
        age: 0,
        life,
        color,
        r,
        text,
        accent,
      });
  }
  ignite(g: Guest, source: number) {
    if (g.burn && g.burn.until > this.time) g.burn.until = this.time + 2;
    else g.burn = { until: this.time + 2, next: this.time, source };
  }
  entering(g: Guest) {
    return !!g.special && g.role !== undefined && g.hostileAt !== undefined &&
      this.time - g.hostileAt < 1.5;
  }
  // Trigger on a hit, resolve after the original attacks so a KO is only paid once.
  private nextLink = 0;
  private linkAt?: Point;
  private linkStrength = 0;
  get linkPower() { return this.linkStrength; }
  private refreshLink() {
    let trained = 0, extra = 0;
    for (let i = 0; i < this.upgrades.length; i++) {
      if (this.upgrades[i] >= 2 && isPersonal(i)) {
        trained++;
        extra += this.upgrades[i] - 1;
      }
    }
    this.linkStrength = trained >= 2 ? extra : 0;
  }
  private followUp() {
    const at = this.linkAt;
    if (!at) return;
    this.linkAt = undefined;
    const strength = this.linkStrength;
    const radius = 135 + Math.min(70, strength * 7);
    // Scale from invested personal levels, independent of Overproof and volley count.
    const power = this.hero.power * rankPower(this.rank) * (1.5 + strength * 0.75);
    this.cast(linkSource);
    // Ping covers the blind spot behind the shotgun while the forward volley travels.
    const center = this.isPing && dist(at, this.p) < radius ? this.p : at;
    this.fx(center, radius, "#72ffdd", "", 0.24);
    // Bosses resist weak chains. A full personal build can break through.
    const bossFactor = Math.min(4, (strength / 19) ** 3);
    for (const target of this.guests) {
      if (target.hp > 0 && dist(target, center) < radius)
        this.damage(target, power * (target.kind === 4 && this.hard ? bossFactor : 1), linkSource);
    }
  }
  damage(g: Guest, power: number, source = 0) {
    // Resolve the three-count before stray pellets can finish the pinned guest.
    if (this.isPing && this.ping.held === g) return;
    if (g === this.finale && this.tomo?.guarded(this.time)) return;
    if (g.hp <= 0 || (this.intro > 0 && this.tomo && g === this.finale))
      return;
    if (g === this.finale && this.kai &&
      (this.time < this.kai.changed + 0.9 || (!this.kai.second && g.hp <= g.max/2))) return;
    if (this.isPing) power *= this.ping.multiplier(g, this.time);
    if (source === muneSource || source === muneSource + 3) {
      const level = this.upgrades[source === muneSource ? riff : mv];
      power *= 1 + 0.75 * Math.max(0, level - 3);
    }
    const crit = source !== fireSource && (this.random() < 0.12 || this.floor.critical);
    if (source !== fireSource) this.floor.critical = false;
    const raw = Math.round(power * (crit ? 2 : 1));
    const amount = this.entering(g)
      ? Math.min(raw, Math.max(0, g.hp - Math.ceil(g.max * 0.1))) : raw;
    const dealt = this.kai && g === this.finale && !this.kai.second
      ? Math.min(Math.max(0,g.hp-g.max/2),amount) : Math.min(g.hp,amount);
    if (!dealt) return;
    const personalHit = (source >= djSource && source < muneSource + muneMenu.length) ||
      (source >= kawaSource && source < linkSource && source !== fireSource);
    if (this.linkStrength && this.time >= this.nextLink && !this.linkAt &&
      (source === 0 || personalHit)) {
      this.linkAt = { x: g.x, y: g.y };
      this.nextLink = this.time + Math.max(0.39, 0.96 - this.linkStrength * 0.032);
    }
    if (g === this.finale) this.tomo?.wake(this.time);
    this.totals[source] += dealt;
    this.report.biggest = Math.max(this.report.biggest, dealt);
    this.skillStats(source).hits++;
    if (this.time < this.windowEnd) {
      this.damageSum += dealt;
      if (this.volley >= 5 && this.burstScore.until === this.windowEnd + 0.75)
        this.burstScore.amount = this.damageSum;
    }
    if (crit && amount >= 80 && this.time >= this.nextImpact) {
      this.hitStop = Math.max(this.hitStop, 0.038);
      this.nextImpact = this.time + 0.65;
    }
    g.hp -= this.kai && g === this.finale ? dealt : amount;
    g.flash = 0.09;
    if (crit) this.sound("crit");
    let hit = g.lastHit;
    if (!hit || hit.age > 0.18) {
      hit = {
        x: g.x,
        y: g.y,
        age: 0,
        r: 0,
        life: 0.38,
        color: "#fff",
        text: "",
      };
      if (this.effects.length < 170) this.effects.push(hit);
      else hit.age = 1;
      g.lastHit = hit;
    }
    hit.total = (hit.total ?? 0) + amount;
    hit.critical ||= crit;
    hit.color = hit.critical ? "#ffdc34" : "#fff";
    hit.text = hit.total + (hit.critical ? "!" : "");
    if (g.hp > 0) {
      this.sound("hit");
      return;
    }
    if (this.tomo && g === this.finale) {
      this.tomo.reset();
      if (!this.tomo.encore) {
        this.tomo.encore = true;
        this.tomo.turn = tomoMoves.indexOf("song");
        this.tomo.next = this.time;
        g.hp = g.max = 20000 * this.bossHP;
        this.intro = 1.45;
        this.sound("boss");
        return;
      }
    }
    if (g.role === 11 && !g.acted) {
      g.acted = true;
      g.hp = Math.max(1, Math.round(g.max * 0.5));
      g.speed *= 1.35;
      this.fx(g, 32, "#ffe668", "ONE MORE!", 0.65);
      return;
    }
    const elite = g.kind === 4;
    this.skillStats(source).kos++;
    if (g.special && g.role !== undefined) this.report.specials++;
    if (g === this.finale) this.report.finisher = source;
    this.kills++;
    this.traits.recruit(this, g);
    if (this.isStaff) this.earned.ramen++;
    if (!this.endless && !this.daily) {
      if (g.vip) {
        this.bonuses.vip++;
        this.fx(g, 34, "#ffda72", "VIP +" + vipPrice, 0.72);
      } else if (g.lucky) {
        const tier = g.lucky.tier;
        this.bonuses.lucky[tier]++;
        this.fx(g, 0, "#ffdd65", "+¥" + prices.lucky[tier].toLocaleString("ja-JP"),
          0.95, (["bills", "champagne", "coins"] as const)[tier]);
      } else if (g.hostileAt !== undefined) {
        const key = elite ? "boss" : "regular";
        const tier = speedTier(elite, this.time - g.hostileAt);
        if (tier >= 0) {
          this.bonuses[key][tier]++;
          this.fx({ x: g.x, y: g.y - 36 }, 32, "#65ffcf",
            (elite ? "BOSS +¥" : "KO +¥") + prices[key][tier].toLocaleString("ja-JP"), 0.88);
        }
      }
    }
    this.floor.light(g);
    if (this.floor.bonus.has(5) && ++this.ticketKills % 160 === 0) {
      this.hp = Math.min(this.maxHp, this.hp + 5);
      this.fx(this.p, 42, "#53ffbd", "+5 HP", 0.6);
    }
    this.encore.onKO(this, g);
    if (this.time >= this.windowEnd) {
      this.volley = 0;
      this.windowEnd = this.time + 0.55;
      this.damageSum = dealt;
    }
    this.volley++;
    if (
      this.volley >= 5 &&
      (this.time >= this.burstScore.until ||
        this.volley >= this.burstScore.count)
    ) {
      this.burstScore = {
        count: this.volley,
        amount: this.damageSum,
        until: this.windowEnd + 0.75,
      };
    }
    if (this.volley === 50 || this.volley === 100) {
      this.hitStop = this.volley === 100 ? 0.22 : 0.14;
      this.shake = 0.28;
      this.sound(this.volley === 100 ? "checkout" : "crazy");
      this.fx(this.p, 280, "#ffdd65", "", 0.68);
    } else if ([5, 10, 25].includes(this.volley)) {
      if (this.volley >= 10) this.hitStop = this.volley >= 25 ? 0.085 : 0.045;
      this.fx(this.p, 48 + this.volley * 2, "#ffda62", "", 0.54);
      this.sound(
        this.volley === 5 ? "burst" : this.volley === 10 ? "smash" : "jackpot",
      );
      this.shake = Math.max(this.shake, this.volley >= 10 ? 0.24 : 0.065);
    }
    this.chain++;
    this.cleanChain++;
    if (this.cleanChain >= cleanStart && !this.daily && !this.endless) {
      this.cleanKOs++;
      const tier = cleanTier(this.cleanChain);
      this.bonuses.clean[tier]++;
      // Group a volley into one popup so it never covers the playfield.
      if (this.time - this.cleanBurstAt >= 0.15) {
        this.cleanBurstAt = this.time;
        this.cleanBurst = 0;
      }
      this.cleanBurst += prices.clean[tier];
    }
    if (g.role !== undefined) {
      this.spotlight.seen |= 1 << g.role;
      if (!this.daily) {
        this.guestKOs[g.role]++;
        if (g.role >= firstExtra) {
          const bonus = 3;
          this.regularTips += bonus;
          this.fx(g, 34, "#ffda72", "+" + bonus + " TIPS", 0.72);
        }
      }
    }
    this.spotlight.gain(
      this.time,
      this.isKawa ? 0 : this.isDj ? (this.chain >= 10 ? 1 : 0.4) : 0.28,
    );
    this.secret.onCombo(this.chain);
    this.encore.celebrate(this, g);
    this.peak = Math.max(this.peak, this.chain);
    this.comboTime = comboWindow;
    if (milestones.includes(this.chain) || this.cleanChain === sssTarget) {
      this.encore.rankUntil = this.time + 0.64;
      if (this.chain % 120 !== 0) this.sound(this.chain >= 40 ? "top" : "rank");
    }
    this.fx(g, elite ? 110 : 25, elite ? "#ffce42" : "#ff448b");
    this.sound(g.special && g.role !== undefined ? "regularKO" : "glass");
    if (!this.fever)
      this.hype += (this.chain >= 6 ? 2 : 1.25) / (1 + this.time / 115);
    if (this.hype >= 100) {
      this.hype = 0;
      const manager = this.hero === crew.manager;
      if (manager) {
        this.earned.fever++;
        if (this.upgrades[round]) {
          this.drinks.sip = 1.2;
          this.traits.sip(this);
          this.spotlight.gain(this.time, 5);
        }
      }
      this.fever = this.feverDuration;

      this.shake = 0.22;
      this.sound("fever");
      this.fx(this.p, 120, "#ff4182", "FEVER!", 1);
    }
    if (elite) {
      this.hp = Math.min(this.maxHp, this.hp + 25);
      this.shake = 0.24;
      this.vault.drop(g, this.time, g === this.finale ? 0.95 : this.random());
      if (g === this.finale) {
        if(this.kai) {this.kai.attacks=[];this.kai.locked=this.kai.slowed=0;}
        this.encore.finish = 1.25;
        this.hazards = this.hazards.filter((h) => !h.call);
        this.hurt = Math.max(this.hurt, 0.8);
        this.night.announce(this, ["大トリ撃破！", "BOSS DOWN!"]);
        this.sound("level");
      }
      this.redraws++;
      this.fx(g, 70, "#64fff6", "REDRAW +1", 1);
    }
    const value = elite ? 22 : g.rush ? 3 : g.kind === 2 ? 3 : 1;
    if (this.drops.length >= 300) this.drops[0].value += value;
    else this.drops.push({ x: g.x, y: g.y, value });
  }
  redraw() {
    if (this.choosingPath || this.mode !== "pick" || !this.redraws) return;
    if (this.offer(this.choices)) this.redraws--;
  }
  get recipeBook() {
    return combos.filter((r) =>
      [r.base, r.partner].every(
        (id) =>
          canEquip(this.id, id) &&
          (id !== diva || this.canShow || this.upgrades[id] >= r.level),
      ),
    );
  }
  target: Recipe | null;
  track(recipe: Recipe) {
    if (this.mode !== "pause" || !this.recipeBook.includes(recipe)) return;
    this.target = this.target === recipe ? null : recipe;
  }
  available(exclude: number[]) {
    const slots = this.slots;
    return caps
      .map((_, i) => i)
      .filter(
        (i) =>
          !exclude.includes(i) &&
          (i === mealId || this.upgrades[i] > 0 ||
            (isPersonal(i) ? slots.personal < personalLimit : slots.shared < sharedLimit)) &&
          canEquip(this.id, i) &&
          (i !== setlog || this.level >= 9) &&
          (i !== director || (this.canDirect && this.time >= 180)) &&
          (i !== diva || (this.canShow && this.time >= 300)) &&
          (i !== shirt ||
            (this.time >= 120 && this.upgrades[shirt] < this.layers)) &&
          this.upgrades[i] < caps[i] &&
          (i !== 8 || this.hp < this.maxHp),
      );
  }
  get canRedraw() {
    return (
      !this.choosingPath &&
      this.mode === "pick" &&
      this.redraws > 0 &&
      this.available(this.choices).length >= this.choices.length
    );
  }
  offer(exclude: number[] = []) {
    const pool = this.available(exclude);
    if (!pool.length || (exclude.length && pool.length < exclude.length))
      return false;
    this.mode = "pick";
    this.sound("level");
    const featured: Record<number, number[]> = {
      2: [0, 1, 3],
      3: [0, lemon, fizz],
      4: [1, 3, wine],
      5: [0, 2, 4],
      6: [shot, tea, round],
      7: [1, mule, spice],
    };
    if (this.hero === crew.manager) {
      featured[2] = [riff, 0, 1];
      featured[3] = [0, riff, fizz];
      featured[4] = [1, chai, wine];
      featured[5] = [0, 2, stir];
      featured[7] = [vintage, mule, spice];
      featured[8] = [mv, 0, 3];
      featured[10] = [levitate, 1];
    }
    if (this.isRio && this.level >= 2 && this.level <= 9)
      featured[this.level] = [[leadVoice,oddMeter,singBack,feedback,feedback,waterBreak,rioRiff,leadVoice][this.level-2], this.level % 4];
    if (this.isNana && this.level >= 2 && this.level <= 9)
      featured[this.level] = [[mixDeck,onMe,bento,smokeBreak,familyMeal,smokeBreak,breakfast,danceStep][this.level-2], this.level % 4];
    if (this.isMura && this.level >= 2 && this.level <= 12)
      featured[this.level] = [[bilingual,bottomlessSake,cardamom,bigFriend,kickOff,vintageWine,bigFriend,businessTrip,pralines,mealPrep,nightcap][this.level-2], this.level % 4];
    if (this.isPing && this.level === 19) featured[19] = [houseCat, 3];
    if (this.isPing && this.level === 18) featured[18] = [rivalry, 2];
    if (this.isPing && this.level >= 14 && this.level < 14 + pinMenu.length)
      featured[this.level] = [scatter + this.level - 14, this.level % 4];
    if (this.isPing && (this.level === 12 || this.level === 13))
      featured[this.level] = [this.level === 12 ? dishShelf : pourOver, this.level % 4];
    if (this.isPing && this.level >= 2 && this.level <= 11)
      featured[this.level] = [rifle + (this.level - 1) % pingMenu.length, this.level % 4];
    if (this.isTomo && this.level >= 2 && this.level <= 6)
      featured[this.level] = [quickSake + ((this.level - 1) % (bikeRush - quickSake)), this.level % 4];
    // Lv.5 and 6 are reserved for choosing and reinforcing a path.
    if (this.isTomo && this.level === 7) featured[7] = [bikeRush, 3];
    if (this.isTomo && this.level === 8) featured[8] = [rethink, 0];
    if (this.isKai && this.level >= 2 && this.level <= 10)
      featured[this.level] = [squidThrow + ((this.level - 1) % kaiMenu.length), this.level % 4];
    if (this.isFuji && this.level >= 2 && this.level <= fujiMenu.length + 1)
      featured[this.level] = [
        ball + ((this.level - 2) % fujiMenu.length),
        this.level % 4,
      ];
    if (this.isTen) {
      if (this.level >= 11 && (this.level - 11) % 3 === 0)
        featured[this.level] = [plush];
      [plush, kleiner, tuna, duel, dance, thumb, drag, iqos, dream].forEach(
        (id, i) => {
          featured[i + 2] = [id, i % 4, (i + 1) % 4];
        },
      );
      featured[3] = [kleiner, petToast, 0];
    }
    if (this.isAsa) {
      featured[2] = [0, 1, vinyl];
      featured[3] = [0, serve, fizz];
      featured[4] = [1, 3, smash];
      featured[5] = [0, 2, electric];
      featured[6] = [curry, tea, round];
      featured[7] = [biryani, mule, spice];
    }
    if (this.isKawa) {
      featured[2] = [0, 1, acoustic];
      featured[3] = [0, karaoke, fizz];
      featured[4] = [1, 3, stomp];
      featured[5] = [0, 2, hug];
      featured[6] = [cigarette, tea, round];
      featured[7] = [reconcile, mule, spice];
      featured[8] = [spinAsa, 0, 3];
    }
    if (this.isDj) {
      featured[2] = [0, 1, sway];
      featured[3] = [0, slips, fizz];
      featured[4] = [1, 3, bass];
    }
    if (this.isStaff) {
      featured[2] = [0, 1, toast];
      featured[3] = [0, bike, fizz];
      featured[4] = [1, 3, shaker];
      featured[5] = [0, 2, mine];
      featured[6] = [pachinko, 0, 1];
      featured[7] = [boatRace, 2, 3];
      featured[8] = [murmur, 0, 1];
      featured[9] = [squat, 2, 3];
      featured[10] = [outburst, 0, 1];
      featured[11] = [kiss, 2, 3];
    }
    this.choices = [];
    if (
      this.time >= 300 &&
      !this.debuted &&
      !exclude.length &&
      pool.includes(diva)
    ) {
      this.debuted = true;
      this.choices.push(...pool.splice(pool.indexOf(diva), 1));
    }
    if (
      !exclude.length &&
      this.time >= 180 &&
      !this.encore.offered &&
      pool.includes(director)
    ) {
      this.encore.offered = true;
      this.choices.push(...pool.splice(pool.indexOf(director), 1));
    }
    const path =
      this.staff.path ??
      this.mune.path ??
      this.kawa.path ??
      this.asa.path ??
      this.ten.path ??
      this.tomoPlayer.path ?? this.kaiPlayer.path ?? this.fuji.path ?? this.ping.path ?? this.mura.path ?? this.nana.path ?? this.rio.path ?? this.chi.path ?? this.naoto.path;
    if (path && this.level % 3 === 0) {
      const skill =
        path.skills.find(
          (id) => pool.includes(id) && (id === plush || !this.upgrades[id]),
        ) ?? path.skills.find((id) => pool.includes(id));
      const ingredient =
        path.key === "bar"
          ? ingredients.find((id) => !this.upgrades[id] && pool.includes(id))
          : undefined;
      if (skill !== undefined || ingredient !== undefined)
        featured[this.level] = [skill, ingredient].filter(
          (id): id is NonNullable<typeof id> => id !== undefined,
        );
    }
    if (this.isNaoto) {
      const offset = [2,3,4,6,7,8,9,10].indexOf(this.level);
      if (offset >= 0) featured[this.level] = [rushNaoto + offset + 1, ...(featured[this.level] ?? [])];
    }
    if (this.isChi && chiFeatured[this.level - 2] !== undefined)
      featured[this.level] = [chiFeatured[this.level - 2], ...(featured[this.level] ?? [])];
    if (this.isKai && this.level >= 7 && this.level <= 11) {
      const skill = [armor, homer, toastMura, driver, putter][this.level - 7];
      featured[this.level] = [skill, ...(featured[this.level] ?? [])];
    }
    if (this.isTomo && this.level >= 9 && this.level <= 16) {
      const skill = [host, wheel, climb, retort, room, last500, coverMune, coverMegu][this.level - 9];
      featured[this.level] = [skill, ...(featured[this.level] ?? [this.level % 4])];
    }
    if ((this.isAsa || this.isKawa) && this.level === 9)
      featured[9] = [setlog, ...(featured[9] ?? [])];
    if ((this.isAsa || this.isKawa) && this.level === 10) featured[10] = [bandComedy, ...(featured[10] ?? [])];
    if (this.isAsa && this.level === 11) featured[11] = [coupleComedy, ...(featured[11] ?? [])];
    if (this.id === "manager" && this.level === 9) featured[9] = [soloComedy, ...(featured[9] ?? [])];
    // A redraw excludes all previous cards. Respect story unlocks first.
    const scheduled = exclude.length ? [] : (featured[this.level] ?? []);
    const personal = pool.filter(isPersonal);
    if (personal.length) {
      const pick =
        scheduled.find((id) => personal.includes(id)) ??
        personal[Math.floor(this.random() * personal.length)];
      this.choices.push(...pool.splice(pool.indexOf(pick), 1));
    }
    // Give a second pick at an owned move before the roster fills.
    if (!this.linkStrength && this.level >= 3 && scheduled.length < 3 && this.choices.length === 1 &&
        !this.upgrades[this.choices[0]]) {
      const train = personal.find(id => pool.includes(id) && this.upgrades[id] === 1);
      if (train !== undefined) this.choices.push(...pool.splice(pool.indexOf(train), 1));
    }
    // Every fifth level offers a second build path, if it fits beside a common card.
    if (this.level % 5 === 0 && this.choices.length === 1) {
      const extra = pool.filter(isPersonal);
      if (extra.length) {
        const fresh = extra.filter((id) => !this.upgrades[id]);
        const options = fresh.length ? fresh : extra;
        const id = options[Math.floor(this.random() * options.length)];
        this.choices.push(...pool.splice(pool.indexOf(id), 1));
      }
    }
    for (const id of scheduled) {
      if (this.choices.length >= 3) break;
      const at = pool.indexOf(id);
      if (at >= 0) this.choices.push(...pool.splice(at, 1));
    }
    // Keep one core upgrade available on unscripted levels.
    if (this.choices.length < 3 && this.choices.every(isPersonal)) {
      const basics = pool.filter((i) => i < 4);
      const core = basics.length
        ? basics
        : pool.filter((id) => !isPersonal(id));
      if (core.length) {
        const id = core[Math.floor(this.random() * core.length)];
        this.choices.push(...pool.splice(pool.indexOf(id), 1));
      }
    }
    // Every fourth level, offer one missing part of this hero's super.
    if (this.level >= 8 && this.level % 4 === 0 && this.choices.length < 3) {
      const { base, partner, level } = superRecipe(this);
      const next = [base, partner]
        .filter((i) => pool.includes(i) && this.upgrades[i] < level)
        .sort((a, b) => this.upgrades[a] - this.upgrades[b])[0];
      if (next !== undefined)
        this.choices.push(...pool.splice(pool.indexOf(next), 1));
    }
    // Reserve one slot every third level for a drink one upgrade from evolving.
    if (this.level >= 9 && this.level % 3 === 0 && this.choices.length < 3) {
      const ready = pool.filter((id) =>
        finishes(this.upgrades, id).some((r) => r.level === 2),
      );
      if (ready.length) {
        const id = ready[Math.floor(this.random() * ready.length)];
        this.choices.push(...pool.splice(pool.indexOf(id), 1));
      }
    }
    if (this.choices.length < 3 && !this.choices.some(id => isPersonal(id) && this.upgrades[id])) {
      const learn = personal.find(id => pool.includes(id) && this.upgrades[id] === 1);
      if (learn !== undefined && this.level >= 4 && this.level % 2 === 0)
        this.choices.push(...pool.splice(pool.indexOf(learn), 1));
    }
    // Keep an upgrade within reach even when the featured cards are all new.
    if (this.choices.length < 3 && !this.choices.some(id => this.upgrades[id])) {
      const owned = pool.filter(id => this.upgrades[id]);
      if (owned.length) {
        const id = owned[Math.floor(this.random() * owned.length)];
        this.choices.push(...pool.splice(pool.indexOf(id), 1));
      }
    }
    while (pool.length && this.choices.length < 3)
      this.choices.push(
        ...pool.splice(Math.floor(this.random() * pool.length), 1),
      );
    this.rareChoice = null;
    if (this.level >= 5 && this.random() < 0.12) {
      const eligible = this.choices.filter(
        (id) =>
          ((isPersonal(id) && !isOutfit(id)) ||
            id < 8 ||
            id === lemon ||
            id === fizz ||
            id === wine) &&
          this.upgrades[id] + 2 <= caps[id],
      );
      this.rareChoice =
        eligible[Math.floor(this.random() * eligible.length)] ?? null;
    }
    return true;
  }
  pick(i: number) {
    if (this.mode !== "pick" || !this.choices.includes(i)) return;
    if (this.choosingPath) {
      if (this.hero === crew.manager) {
        this.mune.path = munePaths.find((p) => p.id === i);
        this.mune.transform(i, this.time);
      } else if (this.isKawa)
        this.kawa.path = kawaPaths.find((p) => p.id === i);
      else if (this.isAsa) this.asa.path = asaPaths.find((p) => p.id === i);
      else if (this.isStaff)
        this.staff.path = staffPaths.find((p) => p.id === i);
      else if (this.isNaoto) this.naoto.path = naotoPaths.find(p => p.id === i);
      else if (this.isChi) this.chi.path = chiPaths.find(p => p.id === i);
      else if (this.isRio) this.rio.path = rioPaths.find((p) => p.id === i);
      else if (this.isNana) this.nana.path = nanaPaths.find((p) => p.id === i);
      else if (this.isMura) this.mura.path = muraPaths.find((p) => p.id === i);
      else if (this.isPing) this.ping.path = pingPaths.find((p) => p.id === i);
      else if (this.isTomo) this.tomoPlayer.path = tomoPaths.find((p) => p.id === i);
      else if (this.isKai) this.kaiPlayer.path = kaiPaths.find((p) => p.id === i);
      else if (this.isFuji) this.fuji.path = fujiPaths.find((p) => p.id === i);
      else this.ten.path = tenPaths.find((p) => p.id === i);
      if (!this.upgrades[i]) this.pathGift = i;
      this.choosingPath = false;
      if (this.upgrades[i] < caps[i]) this.upgrade(i);
      if (this.offer()) return;
      this.mode = "play";
      return;
    }
    this.upgrade(i);
    if (i === this.rareChoice && this.upgrades[i] < caps[i]) {
      this.upgrade(i);
      this.fx(this.p, 125, "#ffd862", "DOUBLE UP!", 0.9);
      this.sound("zing");
    }
    this.rareChoice = null;
    this.mode = "play";
    this.cool = 0;
    this.fx(this.p, 65, "#51fff4");
  }
  upgrade(i: number) {
    if (i === 8) {
      this.hp = Math.min(this.maxHp, this.hp + 35);
      return;
    }
    const completed = finishes(this.upgrades, i);
    if (!this.upgrades[i]) this.skillOrder.push(i);
    this.upgrades[i]++;
    if (isPersonal(i)) this.refreshLink();
    for (const { name, base, partner, level } of completed) {
      this.encore.announceRecipe(this, name, level > 1);
      if (base === mule && level === 2) this.drinks.nextKick = 0;
      this.specials.reset(base);
      this.specials.reset(partner);
    }
    this.specials.reset(i);
    this.drinks.reset(this, i);
  }
  // Knockouts and recovery animations both interrupt the current frame.
  takeHit(amount: number, immunity: number, shake: number, cause: Cause = causes.contact, origin?: Point, angle = hitAngle(this.p,origin)) {
    if (this.isTomo && this.tomoPlayer.guard(this)) { this.cast(tomoSource + rethink - quickSake); this.report.blocks++; return false; }
    this.cleanChain = 0;
    this.floor.chain = 0;
    const loss = Math.min(this.hp, this.hard ? Math.ceil(amount * (1.8 + 0.45 * this.hardProgress)) : amount);
    this.report.hits++;
    this.report.lost += loss;
    this.hp -= loss;
    this.lastDamage = { ...cause, amount: loss, at: this.time, immunity, angle };
    this.hurt = immunity;
    this.shake = shake;
    this.sound("hurt");
    if (this.isFuji && this.fuji.startBath(this)) return true;
    if (this.isTen && this.ten.recover(this)) return true;
    if (this.isKawa && !this.kawa.rested && this.hp <= 0.3 * this.maxHp) {
      this.kawa.startRest(this);
      return true;
    }
    if (this.hp) return false;
    if (this.isStaff && this.staff.recovery && !this.staff.spent) {
      this.staff.beginRecovery(this);
    } else {
      this.sound("stop");
      this.mode = "lost";
    }
    return true;
  }
  tick(dt: number, x: number, y: number, reduce = false) {
    if (this.mode !== "play") return;
    if (this.fuji.soaking > 0) {
      this.fuji.soaking = Math.max(0, this.fuji.soaking - dt);
      if (!this.fuji.soaking) this.fuji.hairDown = true;
      return;
    }
    if (this.ten.sleeping > 0) {
      this.ten.sleeping = Math.max(0, this.ten.sleeping - dt);
      if (!this.ten.sleeping)
        this.night.announce(this, ["……夢か。", "Just a dream."]);
      return;
    }
    if (this.kawa.remaining > 0) {
      this.kawa.rest(this, dt);
      return;
    }
    if (this.staff.remaining > 0) {
      this.staff.recover(this, dt);
      return;
    }
    if (this.encore.finish > 0) {
      this.encore.finish = Math.max(0, this.encore.finish - dt);
      // Slow the final impact without advancing the clock or any hitboxes.
      if (!reduce) for (const effect of this.effects)
        effect.age = Math.min(effect.life, effect.age + dt * 0.2);
      return;
    }
    if (this.intro > 0) {
      this.intro = Math.max(0, this.intro - dt);
      return;
    }
    if (this.holdout?.change(this, reduce)) return;
    if (
      this.kai &&
      !this.kai.second &&
      this.finale &&
      this.finale.hp > 0 &&
      this.finale.hp <= this.finale.max / 2
    ) {
      this.kai.change(this.time);
      this.intro = reduce ? 0.85 : 1.45;
      this.nextMic = this.time + 0.55;
      this.hazards.length = 0;
      this.sound("boss");
      return;
    }
    if (this.night.house.ring(this, dt)) return;
    if (this.isTomo && this.tomoPlayer.visit(this, dt)) return;
    const clockStep = dt;
    this.time += clockStep;
    if (!this.endless && this.time >= duration) {
      this.time = duration;
      this.mode = this.finale && this.finale.hp <= 0 ? "win" : "lost";
      return;
    }
    const p = this.p,
      u = this.upgrades;
    this.hurt = Math.max(0, this.hurt - dt);
    this.throwing = Math.max(0, this.throwing - dt);
    this.shake = Math.max(0, this.shake - dt);
    this.fever = Math.max(0, this.fever - dt);
    if (this.hitStop > 0) {
      this.hitStop = Math.max(0, this.hitStop - dt);
      if (!reduce) dt *= 0.26;
    }
    for (const g of this.guests) {
      if (g.lucky && this.time >= g.lucky.until) g.hp = 0;
    }
    this.comboTime -= dt;
    if (this.comboTime <= 0) this.chain = this.cleanChain = 0;
    this.effects = this.effects.filter((f) => (f.age += dt) < f.life);
    this.encore.tick(this, clockStep);
    this.secret.tick(this);
    this.spotlight.tick(this);
    const carLevel = this.hero === crew.manager ? u[vintage] : 0;
    const ride = this.isFuji ? this.fuji.drive(this, x, y) : undefined;
    if (ride) {
      x = ride.x;
      y = ride.y;
    }
    const locked = this.time < (this.kai?.locked ?? this.tomo?.locked ?? 0);
    const skipping = this.isPing && this.ping.action?.rivalry?.skipping(this.time);
    if (skipping && !x && !y) {
      const guest = this.ping.target(this);
      if (guest) {
        x = guest.x - p.x;
        y = guest.y - p.y;
      }
    }
    if (locked || this.time < this.mura.lostUntil) x = y = 0;
    const throttle = this.isChi && this.chi.riding ? 2.1 : this.isTomo ? this.tomoPlayer.ride(this, !!(x || y)) : ride
      ? 2.25
      : this.time < this.fuji.sleepyUntil
        ? 0.58
        : this.time < this.fuji.tipsyUntil
          ? 1.18
          : this.isStaff
            ? this.staff.drive(this, !!(x || y))
            : carLevel
              ? this.mune.car.drive(this, !!(x || y), carLevel)
              : 1;
    const speed =
      (throttle * (skipping ? 1.6 : 1) *
        (this.time < (this.kai?.slowed ?? this.tomo?.slowed ?? 0) ? 0.45 : 1) *
        (this.isDj && this.time < this.spotlight.rest ? 0.78 : 1) *
        (this.time < this.encore.slow ? 0.28 : 1) *
        (this.hero.speed * (1 + 0.08 * u[shirt]) * baseSkill.speed(u[6]) * dt)) /
      Math.max(1, Math.hypot(x, y));
    const sway = (this.isRio ? this.rio.sway(this) : 0) + (this.time < this.tomoPlayer.intoxicatedUntil ? .54*Math.sin(this.time*5) : 0) +
      (this.time < this.traits.until
        ? 0.72
        : this.night.rushUntil > this.time
          ? 0
          : (this.isTen ? 0 : u[round]) +
            this.traits.cups * 0.28 +
            (this.encore.sway > this.time ? 2 : 0)) *
      0.145 *
      Math.sin(this.time * 4.3);
    const forward = Math.cos(sway),
      side = Math.sin(sway);
    const dash = this.isNaoto && !locked ? this.naoto.step(this, clockStep) : this.mura.flight ? this.mura.flightStep(this, clockStep) : this.isFuji ? this.fuji.wanderStep(this) : this.isTomo ? this.tomoPlayer.wallStep(this) : this.isAsa && !locked ? this.asa.smashStep(this.time) : undefined;
    const pull = locked ? this.tomo?.pull(this,dt) : undefined;
    const dx = pull ? pull.x : dash ? dash.x : (x * forward - y * side) * speed;
    const dy = pull ? pull.y : dash ? dash.y : (y * forward + x * side) * speed;
    const oldX = p.x,
      oldY = p.y;
    p.x = clamp(p.x + dx, 15, W - 15);
    p.y = clamp(p.y + dy, 15, H - 15);
    if (!this.tomoPlayer.jump || this.time-this.tomoPlayer.climbAt>=1.1) this.clearFurniture(p, 13);
    this.moving = !!dash || !!(x || y);
    if (this.moving) this.stride += dt * 13;
    if (dash && this.isAsa) this.face = this.asa.face;
    else if (this.mura.flight) this.mura.flyThrough(this, oldX, oldY);
    else if (x && !this.fuji.wandering) this.face = Math.sign(x);
    if (
      carLevel &&
      this.mune.car.tick(this, p.x - oldX, p.y - oldY, carLevel, muneSource + 2)
    )
      return;
    if (this.toppled && this.time - clockStep < 360) {
      this.night.announce(this, ["ドラム缶が倒れた！", "BARREL DOWN!"]);
      this.sound("smash");
    }
    if (this.canTalk) this.banter.tick(clockStep);
    this.night.tick(this, clockStep);
    this.floor.tick(this);
    if (this.river?.tick(this, dt, fireSource)) return;
    if (this.counter.tick(this, reduce)) return;
    this.overtime?.tick(this, this.time - duration);
    if (this.time === dt) for (let i = 0; i < 5; i++) {
      this.add(0, i * 1.256);
      if(this.izakaya)this.guests[this.guests.length-1].patron=([0,1,0,2,3] as const)[i];
    }
    this.updateVisit(dt, reduce);
    if (this.arrival?.tick(this, dt)) {
      const { guest } = this.arrival;
      guest.hostileAt = this.time;

      this.clearFurniture(guest, guest.r);
      this.guests.push(guest);
      this.arrival = undefined;
      this.night.announce(this, profiles[guest.role!].name);
    }
    this.spawn -= dt;
    if (this.spawn <= 0 && this.guests.length < 160) {
      const t = this.time,
        roll = this.random();
      const start = this.guests.length;
      let arrivals=1;
      if (
        !this.visit && !this.arrival && t >= this.nextRegular &&
        !((this.mura.helper || (this.izakaya && this.spotlight.izakaya.helper)) && extraSkins.get(profiles[this.regularRole].skin) === "hoodie") &&
        !this.encore.cut &&
        !this.night.waveRemaining &&
        this.regularCount < this.regularLimit
      )
        this.spawnRegular();
      else {
        const kind = t > 45 && roll < 0.18
            ? 2
            : t > 15 && roll < 0.4
              ? 1
              : t > 80 && roll > 0.75
                ? 3
                : 0;
        if (this.izakaya) arrivals=addPatrons(this,kind,this.patronIndex++);
        else this.add(kind);
      }
      if (t % 45 > 37 && t > 60 && this.guests.length < 156) {
        this.add(0);
        if (t > 240) this.add(1);
      }
      this.markLucky(start);
      // Ease the opening crowd while hard-mode players still have only their starter.
      const opening = this.hard && !this.daily ? 1 + 0.35 * Math.max(0, 1-t/60) : 1;
      this.spawn =
        opening * arrivals * (this.anniversary ? 0.78 : (this.overtime?.interval ?? 1)) /
        (2.0 + t * 0.019 + (t % 45 > 37 ? 3 : 0));
    }
    if (this.time >= [90, 210, 360, 480, this.finaleAt][this.boss]) {
      this.boss++;
      this.add(4);
      this.sound("boss");
      if (this.boss === 5) {
        const boss = this.guests[this.guests.length - 1];
        this.finale = boss;
        if (this.izakaya) {
          this.counter.served = undefined;
          this.kai = new Kai();
          this.kai.next = this.time + 0.55;
          this.hazards.length = 0;
        }
        if (this.hasTables) {
          this.holdout = new Holdout();
          boss.special = new Owner();
          this.hazards.length = 0;
        }
        boss.skin = this.street ? 15 : 13;
        const base = this.hasTables ? 71040 : this.izakaya ? 76800 : 51000;
        boss.hp = boss.max = Math.round(this.bossHP * (this.floor.club ? 79000 : base * (this.anniversary ? 1.25 : 1)));
        if (this.floor.club) {
          boss.x = karaokeEntrance.x;
          boss.y = karaokeEntrance.y;
          if (dist(boss, p) < 185) boss.x = p.x < W / 2 ? W - 90 : 220;
          this.tomo = new Tomo();
          this.tomo.next = this.time + 0.45;
          this.hazards.length = 0;
        }
        boss.r = 29;
        this.clearFurniture(boss, boss.r);
        this.intro = reduce ? 1.2 : 2.1;
        this.nextMic = this.time + 0.65;
        return;
      }
      // At capacity the scheduled mid-boss keeps its standard mic attack.
      if (this.hasTables && (this.boss === 2 || this.boss === 4) &&
          (!this.hard || this.regularCount < this.regularLimit)) {
        const guest = this.guests[this.guests.length - 1];
        if (this.boss === 4) this.mura.helper = undefined;
        this.night.announce(this, this.promoteRegular(guest, this.boss === 2 ? 1 : 0));
      } else {
        this.night.announce(this, regulars[this.boss - 1]);
        this.banter.start(lead(this), this.boss - 1, this.floor.club);
      }
      this.nextMic = this.time;
    }
    if (this.kai && this.finale && this.finale.hp > 0 && !this.encore.cut &&
        this.kai.tick(this,this.finale)) return;
    // Commit to a location before the throw. Killing the guest won't erase a flying mic.
    if (this.floor.club) {
      if (this.tomo && this.finale) {
        if (this.encore.cut) {
          this.tomo.start += clockStep;
          this.tomo.next += clockStep;
        } else if (this.finale.hp > 0 && this.tomo.tick(this, this.finale)) return;
      }
      if (!this.hp || this.staff.remaining > 0 || this.kawa.remaining > 0)
        return;
    }
    if (
      !(this.floor.club && this.finale) && !this.kai &&
      !this.encore.cut &&
      this.time >= this.nextMic
    ) {
      const singer =
        (this.overtime?.boss && this.overtime.boss.hp > 0
          ? this.overtime.boss
          : undefined) ??
        (this.finale && this.finale.hp > 0 ? this.finale : undefined) ??
        this.guests.find((g) => g.hp > 0 && g.kind === 4) ??
        this.guests.find((g) => g.hp > 0 && g.skin === 14);
      if (singer) {
        const vip = singer.kind === 4;
        this.nextMic =
          this.time + (vip ? 2.6 * this.attackInterval : Math.max(3, 6 - this.time / 140));
        const enraged = singer === this.finale && singer.hp <= singer.max / 2;
        if (enraged) this.nextMic = this.time + 1.85 * this.attackInterval;
        const pattern = [
          [
            [0, 0],
            [-95, 0],
            [95, 0],
          ],
          [
            [0, 0],
            [0, -95],
            [0, 95],
          ],
          [
            [0, 0],
            [-85, 85],
            [85, -85],
          ],
          [
            [0, 0],
            [-82, -82],
            [82, 82],
          ],
          [
            [0, 0],
            [-110, 0],
            [110, 0],
            [0, -110],
            [0, 110],
          ],
        ];
        const holdout = singer === this.finale ? this.holdout : undefined;
        if (holdout) pattern[4] = holdout.volley();
        else if (singer === this.finale && this.street !== enraged) {
          pattern[4] = [
            [0, 0],
            [-78, -78],
            [-78, 78],
            [78, -78],
            [78, 78],
          ];
        }
        // Lock in the approach vector when the warning appears. A turn dodges it.
        if (singer === this.finale && this.moving && !holdout) {
          const lead = Math.min(218, (speed / Math.max(dt, 0.0001)) * 1.02);
          const aim = Math.atan2(y, x);
          for (const angle of [aim - 0.34, aim, aim + 0.34]) {
            const tx = clamp(p.x + lead * Math.cos(angle), 15, W - 15);
            const ty = clamp(p.y + lead * Math.sin(angle), 15, H - 15);
            if (
              pattern[4].every(
                ([a, b]) => Math.hypot(tx - p.x - a, ty - p.y - b) > 50,
              )
            )
              pattern[4].push([tx - p.x, ty - p.y]);
          }
        }
        for (const [dx, dy] of this.overtime?.boss === singer
          ? this.overtime.volley()
          : (pattern[singer.regular ?? -1] ?? [[0, 0]]))
          this.hazards.push({
            x: p.x + dx,
            y: p.y + dy,
            from: { x: singer.x, y: singer.y },
            age: 0,
            r: vip ? 46 : 35,
            call: holdout?.call,
          });
        this.sound("bell");
      }
    }
    if (!this.encore.cut) for (const h of this.hazards) h.age += dt;
    // Retire warnings before a hit can interrupt the frame for recovery.
    const hazards = this.hazards;
    this.hazards = hazards.filter((h) => h.age < 1.1);
    for (const h of hazards) {
      if (h.age < 1.1) continue;
      if (this.isPing && this.ping.shelf) {
        const dx = h.x - h.from.x, dy = h.y - h.from.y;
        const wall = this.ping.shelf;
        const u = clamp(((wall.x - h.from.x) * dx + (wall.y - h.from.y) * dy) / (dx*dx + dy*dy || 1), 0, 1);
        if (this.ping.block(this, {x: h.from.x + u*dx, y: h.from.y + u*dy})) continue;
      }
      this.fx(h, h.r, "#e11959");
      if (
        this.moving &&
        !this.hurt &&
        dist(p, h) >= h.r &&
        dist(p, h) < h.r + 14 &&
        !hazards.some(
          (other) => other.age >= 1.1 && dist(p, other) < other.r,
        )
      )
        this.floor.dodge(this);
      if (dist(p, h) < h.r && !this.hurt) {
        this.floor.chain = 0;
        if (this.takeHit(17, 0.78, 0.16, causes.mic, h.from)) return;
      }
    }
    this.traits.tick(this, clockStep);
    if (this.isStaff) this.staff.tick(this, dt);
    if (this.isAsa || this.isKawa) this.setlog.tick(this, setlogSource);
    if (this.isAsa || this.isKawa || this.id === "manager") this.comedy.tick(this, comedySource);
    this.drinks.tick(this, dt);
    this.specials.tick(this, dt);
    this.infusions.tick(this, dt);
    this.cool -= dt * this.comedy.fireRate(this.time);
    this.bell -= dt;
    if (
      this.night.rushUntil > this.time &&
      Math.floor(this.time * 3) !== Math.floor((this.time - dt) * 3)
    ) {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 + this.time;
        this.shots.push({
          ...p,
          vx: Math.cos(a) * 380,
          vy: Math.sin(a) * 380,
          life: 0.72,
        });
      }
    }
    if (
      this.cool <= 0 &&
      !this.naoto.sleeping && !this.ping.held && !skipping &&
      !this.fuji.wandering && this.time >= this.fuji.taxiUntil &&
      !this.mura.flight && this.time >= this.mura.lostUntil &&
      ((this.isPing && this.ping.lock(this)) || this.guests.some((g) => g.hp > 0 && dist(g, p) < 220))
    ) {
      const targets = this.guests
        .filter((g) => g.hp > 0)
        .sort((a, b) => dist(a, p) - dist(b, p));
      const basic = this.basicAttack();
      this.cast(basic === "pellet" ? pingSource : basic === "voice" ? chiSource :
        basic === "rioPick" ? rioSource : basic === "vinyl" ? nanaSource :
        basic === "redWine" ? muraSource : 0);
      if (basic === "mug" && this.staff.invited.length) {
        // Focus the weakest invitees while the toast window is open.
        const invited = new Set(this.staff.invited);
        targets.sort(
          (a, b) =>
            Number(invited.has(b)) - Number(invited.has(a)) ||
            (invited.has(a) ? a.hp - b.hp : 0),
        );
      }
      const count = baseSkill.volley(u[0]) + (this.fever ? 1 : 0);
      this.volleys++;
      if (this.isKawa && this.volleys % 7 === 0) this.kawa.sip(this);
      if (this.isDj && this.volleys % 4 === 0 && !this.cap) {
        const angle = Math.atan2(targets[0].y - p.y, targets[0].x - p.x);
        this.cap = {
          ...p,
          age: 0,
          start: { ...p },
          end: {
            x: p.x + 230 * Math.cos(angle),
            y: p.y + 230 * Math.sin(angle),
          },
          struck: new Set(),
        };
      }
      const bonus = this.lastRound && this.volleys % 4 === 0 ? 8 : 0;
      for (let i = 0; i < bonus; i++) {
        const angle = (i * Math.PI * 2) / bonus + this.time;
        this.shots.push({
          ...p,
          vx: 450 * Math.cos(angle),
          vy: 450 * Math.sin(angle),
          life: 0.76,
          cascade: true,
        });
      }
      const locked = this.isPing ? this.ping.lock(this) : undefined;
      if (this.isPing) this.ping.fired = this.time;
      for (let i = 0; i < count; i++) {
        const g = locked ?? targets[i % targets.length],
          a = Math.atan2(g.y - p.y, g.x - p.x);
        if (basic === "pellet") {
          const pellets = personalSkill.pellets(u[rifle]);
          for (let j = 0; j < pellets; j++) {
            const offset = j === 0 ? 0 : Math.ceil(j / 2) * (j % 2 ? 0.15 : -0.15);
            this.shots.push({
              ...p, basic, guided: locked, pellet: j ? 0.39 : 1,
              vx: Math.cos(a + offset) * 530, vy: Math.sin(a + offset) * 530,
              life: 0.64, cascade: !j && this.cascade, source: pingSource,
            });
          }
        } else {
          this.shots.push({
            ...p, vx: Math.cos(a) * 400, vy: Math.sin(a) * 400,
            life: 0.78, cascade: this.cascade, basic,
          });
        }
        if (!i) {
          // A backwards volley must not flip Mune's car or interrupt a solo.
          if (this.hero === crew.manager)
            this.mune.throwFace = Math.sign(g.x - p.x) || this.face;
          else this.face = g.x > p.x ? 1 : -1;
        }
      }
      this.sound(this.isPing ? "shotgun" : "throw");
      this.cool =
        this.hero.delay *
        (this.mura.morning ? 0.65 : 1) *
        (this.time < this.fuji.tipsyUntil ? 0.66 : 1) *
        (this.spotlight.active && !this.isStaff && !this.isDj ? 0.52 : 1) *
        (this.floor.percent >= 10 ? 0.92 : 1) *
        (this.floor.bonus.has(0) ? 0.9 : 1) *
        0.92 *
        baseSkill.interval(u[1]) *
        (this.night.beats ? 0.72 : 1) *
        (this.fever ? 0.76 : 1) *
        (this.lastRound ? 0.65 : 1);
      this.throwing =
        this.hero === crew.manager ? Math.min(0.16, this.cool * 0.45) : 0.16;
    }
    if (u[5] && this.bell <= 0) {
      const radius = 95 + u[5] * 23;
      this.fx(p, radius, "#ffc255", "", 0.48, "bell");
      this.sound("bell");
      for (const g of this.guests)
        if (dist(p, g) < radius)
          this.damage(g, this.power * (1 + u[5] * 0.45), 5);
      this.cast(5);
      this.bell = baseSkill.bell(u[5]);
    }
    this.followUp();
    this.spinCap(dt);
    this.tomoDuel?.tick(this);
    if (this.isNaoto) this.naoto.tick(this, naotoSource);
    else if (this.isChi) this.chi.tick(this, chiSource);
    else if (this.isRio) this.rio.tick(this, rioSource);
    else if (this.isNana) this.nana.tick(this, nanaSource);
    else if (this.isMura) this.mura.tick(this, dt, muraSource);
    else if (this.isPing) this.ping.tick(this, dt, pingSource);
    else if (this.isTomo) this.tomoPlayer.tick(this, tomoSource);
    else if (this.isKai) this.kaiPlayer.tick(this, kaiSource);
    else if (this.isFuji) this.fuji.tick(this, dt, fujiSource);
    else if (this.isDj) this.djSkills.tick(this, dt);
    else if (this.isTen) this.ten.tick(this, dt, tenSource);
    else if (this.isAsa) this.asa.tick(this, asaSource);
    else if (this.isKawa) this.kawa.tick(this, kawaSource);
    else if (!this.isStaff) this.mune.tick(this, dt);
    this.shots = this.shots.filter((b) => {
      if (b.guided && b.guided.hp > 0) {
        const a = Math.atan2(b.guided.y - b.y, b.guided.x - b.x);
        b.vx = 530 * Math.cos(a);
        b.vy = 530 * Math.sin(a);
      }
      if (b.fujiItem === "seek") {
        let closest: Guest | undefined;
        for (const a of this.guests)
          if (a.hp > 0 && (!closest || dist(a, b) < dist(closest, b)))
            closest = a;
        if (closest) {
          const angle = Math.atan2(closest.y - b.y, closest.x - b.x);
          b.vx = 390 * Math.cos(angle);
          b.vy = 390 * Math.sin(angle);
        }
      }
      b.x += dt * b.vx;
      b.y += dt * b.vy;
      b.life -= dt;
      const hit = this.guests.find(
        (g) => (!b.guided || b.guided.hp <= 0 || g === b.guided) && g !== b.through && !b.pierced?.includes(g) && g.hp > 0 && dist(b, g) < g.r + 6,
      );
      if (!hit) return b.life > 0;
      if (b.basic === "voice" || b.basic === "redWine") this.spotlight.gain(this.time, 2);
      if (b.basic === "pellet") this.spotlight.gain(this.time, 1);
      if (b.basic === "sake") this.spotlight.gain(this.time, 2);
      if (b.basic === "squid") this.spotlight.gain(this.time, 2);
      if (b.basic === "basketball") this.spotlight.gain(this.time, 3);
      if (b.fujiItem === "mug") {
        this.floor.burst(this, hit, 60, 0.65, "ICE", "#98ebff", b.source);
      }
      if (b.tenItem === "stick" && b.source !== undefined)
        this.ignite(hit, b.source);
      if (b.ember && b.source !== undefined) this.ignite(hit, b.source);
      const bottle =
        b.source === undefined && this.hero === crew.manager && !b.star;
      if (bottle) this.earned.bottle++;
      const slowed =
        b.basic === "suzu" &&
        this.asa.slow(this, dist(p, hit), hit.kind === 4) < 1;
      if (b.basic === "suzu") this.spotlight.gain(this.time, slowed ? 6 : 3);
      const invited = b.basic === "mug" && this.staff.invited.includes(hit);
      if (
        this.isKawa &&
        b.source === undefined &&
        !b.star &&
        !b.cascade &&
        hit.kind !== 4
      ) {
        hit.dazed = Math.max(hit.dazed, 0.13);
        if (this.volleys % 5 === 1)
          this.fx(
            hit,
            20,
            "#ffe475",
            b.basic === "note" ? "♪" : "まずっ！",
            0.42,
          );
      }
      this.damage(
        hit,
        this.power *
          (b.basic === "voice" ? 1 + .18 * u[laugh] : 1) *
          (b.basic === "rioPick" ? this.rio.strength(this) : 1) *
          (b.basic === "vinyl" ? this.nana.strength(this) : 1) *
          (b.basic === "redWine" ? 1 + 0.18 * u[vintageWine] : 1) *
          (b.pellet ?? 1) *
          (b.tenItem === "mini" ? 0.48 : b.tenItem === "bowl" ? 0.76 : 1) *
          (b.basic === "sake" ? 1 + 0.2 * u[quickSake] : 1) *
          (b.basic === "squid" && hit.kind === 4 ? 1.25 : 1) *
          (invited ? 1.5 : b.through ? 0.65 : 1) *
          (hit.role === 9 ? 0.45 : 1) *
          (bottle && unlockedGoal(this.mastery, "bottle") ? 1.1 : 1),
        b.source ?? (b.basic === "voice" ? chiSource : b.basic === "rioPick" ? rioSource : b.basic === "vinyl" ? nanaSource : b.basic === "redWine" ? muraSource : b.star ? diva : 0),
      );
      if (b.basic === "smash" || b.basic === "record") {
        const smash = b.basic === "smash";
        const radius = smash ? 68 : 36 + this.traits.groove * 9;
        this.fx(
          b,
          radius,
          smash ? "#ffc354" : "#6cffff",
          smash ? "♫" : "",
          0.24,
        );
        for (const a of this.guests)
          if (a !== hit && a.hp > 0 && dist(b, a) <= radius)
            this.damage(a, this.power * (smash ? 0.65 : 0.35), 0);
      }
      if (slowed) {
        let next: Guest | undefined,
          reach = 125;
        for (const a of this.guests) {
          if (a === hit || a.hp <= 0) continue;
          const distance = dist(hit, a);
          if (distance < reach) {
            next = a;
            reach = distance;
          }
        }
        if (next) {
          if (this.effects.length < 170)
            this.effects.push({
              x: next.x,
              y: next.y,
              from: { x: hit.x, y: hit.y },
              life: 0.2,
              age: 0,
              r: 18,
              color: "#63eaff",
              text: "",
            });
          this.damage(next, this.power * 0.7, 0);
        }
      }
      if (u[3] && (b.source === undefined || b.pellet === 1)) {
        const r = baseSkill.splash(u[3]) * (this.floor.bonus.has(1) ? 1.35 : 1);
        if (!b.star) this.specials.pop(this, b, r);
        this.fx(b, r, "#38ffc4", "", 0.22);
        for (const g of this.guests)
          if (g !== hit && dist(g, b) < r) this.damage(g, this.power * 0.65, 3);
      }
      if (b.cascade) {
        let from = hit;
        const struck = new Set([hit]);
        for (let jump = 0; jump < 3; jump++) {
          const target = this.guests.find(
            (g) => g.hp > 0 && !struck.has(g) && dist(g, from) < 104,
          );
          if (!target) break;
          if (this.effects.length < 170) {
            this.effects.push({
              x: target.x,
              y: target.y,
              from: { x: from.x, y: from.y },
              age: 0,
              life: 0.19,
              color: "#ffb746",
              r: 32,
              text: "",
            });
          }
          this.damage(target, this.power * 0.9);
          struck.add(target);
          from = target;
        }
      }
      if (b.basic === "squid") {
        (b.pierced ??= []).push(hit);
        return b.life > 0 && b.pierced.length <= u[squidThrow];
      }
      if (b.basic === "note" && !b.through && !b.cascade) {
        b.through = hit;
        return b.life > 0;
      }
      return false;
    });
    // Local buckets keep the crowd spread out without comparing every pair.
    const cells = new Map<number, Guest[]>();
    for (const g of this.guests) {
      if (g.hp <= 0) continue;
      if (g.burn) {
        if (this.time >= g.burn.until) g.burn = undefined;
        else if (this.time >= g.burn.next) {
          g.burn.next = this.time + 0.5;
          this.damage(g, this.power * 0.4, g.burn.source);
          if (g.hp <= 0) continue;
        }
      }
      g.flash -= dt;
      g.ice -= dt;
      g.dazed -= dt;
      const d = dist(g, p) || 1;
      if (this.isPing && this.ping.held === g) continue;
      const smelling = this.isPing && this.ping.smelling(g, this.time);
      if (!smelling) this.encore.act(this, g, d);
      const specialHit = g.special?.tick(this, g, dt) ?? 0;
      if(g.toastAt!==undefined && this.time>=g.toastAt+0.65 && !this.encore.cut){
        g.toastAt=undefined;
        g.hp=Math.min(g.max,g.hp+Math.ceil(g.max*0.15));
        g.speed*=1.15;
        this.fx(g,18,"#ffcf71","乾杯!",0.45);
      }
      const acting = (g === this.finale && this.tomo && this.tomo.busy(this.time)) ||
        (g.toastAt!==undefined && this.time>=g.toastAt) || (g.special && g.special.action !== "walk") ||
        (g === this.finale && this.kai && (this.time < this.kai.changed + 0.9 || d < (this.kai.second ? 160 : 92)));
      const rush = (this.time + g.seed) % 3.6;
      const speed =
        (this.floor.club && g.kind !== 4 && this.time < this.spotlight.karaoke.slowUntil ? 0.45 : 1) *
        (this.isNana ? this.nana.slow(this, g) : 1) *
        (this.isAsa ? this.asa.slow(this, d, g.kind === 4) : 1) *
        (g.skin === water && rush > 2.85
          ? 0.35
          : g.skin === club
            ? 1 + 0.24 * Math.sin(this.time * 6 + g.seed)
            : g.skin === 12 && rush > 3
              ? 2.25
              : 1) *
        (acting || this.encore.cut || g.dazed > 0
          ? 0
          : d < spiceRadius(u[spice])
            ? 0.65 - 0.1 * u[spice]
            : 1) *
        (g.kind === 4 ? 1 : (this.overtime?.pace ?? 1)) *
        (this.hard && g.special && g !== this.finale ? 1.3 + 0.3 * this.hardProgress : 1) *
        g.speed *
        dt *
        (g.kind === 4 && g.hp < g.max / 2 ? 1.8 : 1);
      const rival=this.tomo?.rival(g);
      const goal = rival ?? this.mune.scent(g, this.time) ?? p;
      let a =
        Math.atan2(goal.y - g.y, goal.x - g.x) +
        (g.kind === 3 || g.skin === 9 || g.skin === club
          ? 0.8 * Math.sin(this.time * 4 + g.seed)
          : 0);
      if (this.floor.club) a = aroundSeats(g, goal, g.r, a);
      else if (this.hasTables) a = approach(g, goal, g.r, a, this.toppled);
      g.step =
        (g.step + Math.min(dt * 10, speed / (g.kind === 4 ? 12 : 7))) % 4;
      g.x += speed * Math.cos(a);
      g.y += speed * Math.sin(a);
      if (!acting && !smelling) {
        const key = Math.floor(g.y / 32) * 64 + Math.floor(g.x / 32);
        for (let j = -1; j <= 1; j++)
          for (let i = -1; i <= 1; i++) {
            const group = cells.get(key + i + j * 64);
            if (group && !this.encore.cut)
              for (const other of group) {
                const delta = dist(g, other),
                  overlap = (g.r + other.r) * 0.92 - delta;
                if (overlap <= 0) continue;
                const push = (overlap * 0.32) / (delta || 1),
                  dx = delta ? (g.x - other.x) * push : 2,
                  dy = (g.y - other.y) * push;
                g.x += dx;
                g.y += dy;
                other.x -= dx;
                other.y -= dy;
                this.clearFurniture(other, other.r);
              }
          }
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key)!.push(g);
      }
      if (g.ice <= 0 && d < 100)
        for (let i = 0; i < this.iceCount; i++) {
          const angle = orbit(this.time, i, this.iceCount);
          if (
            Math.hypot(
              p.x + Math.cos(angle) * 64 - g.x,
              p.y + Math.sin(angle) * 64 - g.y,
            ) <
            g.r + 9
          ) {
            this.damage(g, this.power * 0.8, 4);
            g.ice = 0.32;
            if (this.encore.cut) break;
            g.x -= Math.cos(a) * 13;
            g.y -= Math.sin(a) * 13;
            break;
          }
        }
      if (this.isPing && g.special?.action !== "jump") this.ping.repel(g);
      if (g.special?.action !== "jump" && !(g === this.finale && this.tomo?.airborne(this.time))) this.clearFurniture(g, g.r);
      if (
        g.hp > 0 &&
        !this.encore.cut &&
        !this.hurt &&
        !this.staff.riding &&
        !this.mune.car.riding &&
        !this.tomo?.rivals.includes(g) &&
        !(this.greetingFor(g.special?.type) && this.entering(g)) &&
        !(this.isKawa && this.kawa.held === g && g.dazed > 0) &&
        (specialHit ||
          (!smelling && (!acting || (g.special?.action === "dash" && g.dazed <= 0)) &&
            dist(p, g) < g.r + 8))
      ) {
        if (this.traits.counter(this)) { this.report.blocks++; continue; }
        if (
          this.takeHit(
            specialHit || (g.kind === 4 ? 25 : g.special?.action !== "dash" ? 10
              : g.special.type === "linebacker" ? 24 : 16),
            0.78,
            0.15,
            g === this.finale ? (specialHit ? causes.owner : {
              ...causes.contact, name: [this.headliner[0]+"・接触", this.headliner[1]+" · Contact"],
            }) : guestCause(g, !!specialHit),
            g,
            specialHit && g.special?.impact ? g.special.impact.angle + Math.PI : undefined,
          )
        )
          return;
      }
    }
    this.floor.resolveShot(this);
    this.guests = this.guests.filter((g) => g.hp > 0);
    // Let the full crew finish their checkout cut-in before opening the reward.
    const checkingOut =
      this.burstScore.count >= 100 && this.burstScore.until > this.time;
    if (!checkingOut && this.vault.collect(this, dt)) return;
    this.drops = this.drops.filter((g) => {
      const d = dist(g, p);
      if (d < 14) {
        this.xp += g.value;
        this.sound("xp");
        return false;
      }
      if (
        d < baseSkill.pickup(u[7]) + (this.floor.bonus.has(3) ? 60 : 0) ||
        this.fever ||
        this.night.beats ||
        this.vault.magnet ||
        this.night.events.rewardUntil > this.time ||
        this.time < this.infusions.leavesUntil
      ) {
        const t = Math.min(1, (dt * 320) / d);
        g.x += (p.x - g.x) * t;
        g.y += (p.y - g.y) * t;
      }
      return true;
    });
    // Bank XP through the chest flight and the opening volley.
    if (
      checkingOut ||
      this.encore.finish ||
      this.vault.drops.length ||
      this.vault.magnet > 0.5
    )
      return;
    if (
      this.id === "manager" &&
      this.canShow &&
      this.time >= 300 &&
      !this.debuted &&
      !u[diva] &&
      this.xp < this.need &&
      this.slots.personal < personalLimit
    ) {
      this.offer();
      return;
    }
    if (this.xp >= this.need) {
      this.xp -= this.need;
      this.level++;
      this.need += this.level >= 10 ? 15 : 8;
      if (
        (this.isNaoto || this.isChi || this.isRio || this.isNana || this.isMura || this.isPing || this.isTomo || this.isKai || this.isFuji ||
          this.isTen ||
          this.isStaff ||
          this.isAsa ||
          this.isKawa ||
          this.hero === crew.manager) &&
        !this.staff.path &&
        !this.mune.path &&
        !this.kawa.path &&
        this.level === 5 &&
        !this.naoto.path &&
        !this.chi.path &&
        !this.rio.path &&
        !this.nana.path &&
        !this.mura.path &&
        !this.ping.path &&
        !this.tomoPlayer.path &&
        !this.kaiPlayer.path &&
        !this.fuji.path &&
        !this.ten.path &&
        !this.asa.path
      ) {
        this.choosingPath = true;
        this.choices = this.paths.map((p) => p.id);
        this.mode = "pick";
        this.rareChoice = null;
        this.sound("level");
        return;
      }
      this.offer();
    }
  }
}
