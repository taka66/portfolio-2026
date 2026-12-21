"use client";
import { KeepBottle } from "./KeepBottle";
import { ledgerKey as key, milestone, replaceLedger } from "./bottle";
import { amount } from "@/lib/arcadeBonus";
import { fieldZoom, tomoDensity } from "./field";
import { acoustic, kawaMenu } from "./kawa";
import { asaMenu, vinyl } from "./asa";
import { kaiRoster } from "./kaiPose";
import { rioMenu } from "./rio";
import { nanaMenu } from "./nana";
import { chiMenu, drunkMoves } from "./chi";
import { muraMenu } from "./mura";
import { catCard } from "./pingCat";
import { rivalryCard } from "./rivalry";
import { pinMenu } from "./pingPins";
import { pingMenu } from "./ping";
import { barMenu } from "./barSkills";
import { last500Card } from "./tomoDuel";
import { tomoMenu } from "./tomoPlayer";
import { comedyMenu } from "./comedy";
import { golfMenu } from "./kaiGolf";
import { kaiPlays } from "./kaiPlays";
import { kaiMenu } from "./kaiPlayer";
import { fujiMenu } from "./fuji";
import { companions, plush, tenMenu, petToast, toastDuration } from "./ten";
import { karaokeStart } from "./karaoke";
import { StageSelect } from "./StageSelect";
import { personalLimit, sharedLimit, countSlots, slotRows, mealId } from "./slots";
import { caps, combos, linkSource, golfSource, comedySource, playSource, barSource, last500Source, chiSource, catSource, rivalrySource, pinSource, rioSource, nanaSource, muraSource, pingSource, setlogSource, fireSource, tomoSource, kaiSource, fujiSource, tenSource, asaSource, kawaSource } from "./game";
import {
  goals,
  goalIds,
  mergeProgress,
  unlockedGoal,
  recoveryChoice,
  type Goal,
} from "./mastery";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  looks,
  readLook,
  type StaffLook,
  type Recovery,
  staffMenu,
  staffSource,
  toast as staffToast,
  murmur,
  bike,
  shaker,
  mine,
} from "./staff";
import { saveSlip } from "./slip";
import { superRecipe } from "./ultimate";
import { traitSource } from "./traits";
import { spotlightSource } from "./spotlight";
import { FrameBudget } from "./combat";
import { GuestSprite, GuestBook, skillProgress } from "./GuestBook";
import { profiles, roles, mergeCounts, addCounts } from "./guests";
import {
  muneArt,
  ingredients,
  type MuneLook,
  muneMenu,
  muneSource,
  riff,
  stir,
  vintage,
} from "./mune";
import { djMenu, djSource, sway, slips, bass } from "./djSkills";
import { secrets, secretSource, equipped } from "./secrets";
import { achievements, badges, dailySeed, director, sssTarget } from "./encore";
import { spice, shirt, diva, round } from "./drinks";
import { infusions } from "./infusions";
import {
  Shift,
  startingSkill,
  isPersonal,
  menu,
  skillTitle,
  duration,
  remaining,
  finishes,
} from "./game";
import { art, draw, type Stick } from "./draw";
import {
  cleanStart,
  cleanRate,
  grazeRate,
  crewNames,
  type Hero,
} from "@/lib/sales";
import { events as barEvents } from "./happenings";
import { lead, stories, voice } from "./story";
import { Opening } from "./Opening";
import { tickets } from "./floor";
import { Jukebox } from "./Jukebox";
import { Ranking, beginRun, type Run } from "./Ranking";
import { checkoutPreview, tap } from "./house";
import { Mixer, isRewardScreen } from "./audio";
import {
  balance,
  buy,
  fittings,
  activeFittings,
  setFittings,
  equipment,
  wardrobe,
  wardrobeMask,
  settle,
  restore,
  venues,
  labels,
  releasedStages,
  mergeBestKOs,
  bestKO,
  type ReleasedStage,
  unlockAfter,
  hardUnlocked,
  playableHeroes,
  staffUnlocked,
  djUnlocked,
  recruit,
  recruitPrices,
  mergePurchases,
  type Ledger,
} from "./ledger";
import { Marquee } from "./Marquee";
import { Treasure } from "./Treasure";
import { arcadeClasses } from "./arcadeFonts";
import { SkillGuide } from "./SkillGuide";
import { available,firstMinute,introKey,newPlayer,unlockNames,unlockStage } from "./onboarding";
import {rankFromTips,rankHp,rankPower,maxRank,tipsPerRank} from "./growth";
import {crew} from "./game";
import { activeRecipes, skillGrowth } from "./guideData";
import { ScrollHint } from "./ScrollHint";
import { SkillIcon } from "./SkillIcon";
import css from "./game.module.css";
const ringKey = "lastcall.rings";
const defaultRings = { shots: false, feet: false };
const muneLookKey = "lastcall.mune.look";
const muneLooks = [
  ["ivory", "白シャツ", "White shirt"],
  ["plum", "紫シャツ＋サングラス", "Plum shirt + shades"],
] as const;
const firstCrew = playableHeroes
  .filter(id => unlockStage(id)===1)
  .map(id => crewNames[id]);
const rioLookKey = "lastcall.rio.look";
const rioLooks = [["bare","帽子なし","No hat"],["cap","耳当て帽","Trapper hat"]] as const;
const tenLookKey = "lastcall.ten.look";
const tenLooks = [
  ["knit", "ニット", "Knit"],
  ["hoodie", "白パーカー", "White hoodie"],
] as const;
const fujiLookKey = "lastcall.fuji.look";
const fujiLooks = [
  ["jacket", "シャツジャケット", "Shirt jacket"],
  ["shorts", "ロンT＋短パン", "Long tee & shorts"],
] as const;

function OutfitPicker<T extends string>({
  label,
  options,
  selected,
  onSelect,
  storageKey,
  en,
}: {
  label: string;
  options: readonly (readonly [T, string, string])[];
  selected: T;
  onSelect: (id: T) => void;
  storageKey: string;
  en: boolean;
}) {
  return (
    <div className={css.venues} role="group" aria-label={label}>
      {options.map(([id, ja, english]) => (
        <button
          key={id}
          aria-pressed={selected === id}
          onClick={() => {
            onSelect(id);
            try {
              localStorage.setItem(storageKey, id);
            } catch {
              // Storage may be unavailable in private browsing.
            }
          }}
        >
          {en ? english : ja}
        </button>
      ))}
    </div>
  );
}

const lookKey = "lastcall.staff.look";

const clock = (n: number) =>
  [Math.floor(n / 60), Math.floor(n % 60)]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
function preview() {
  return process.env.NODE_ENV === "development"
    ? new URLSearchParams(location.search).get("preview")
    : null;
}
function eventPreview() {
  return barEvents.find((id) => preview() === "event-" + id);
}
function storyPreview() {
  switch (preview()) {
    case "story-mune":
      return "manager";
    case "story-megu":
      return "staff";
    case "story-tai":
      return "dj";
  }
}
const evolutionPreviews = ["sparkling", "mule", "tea"];
function isStaffPreview() {
  return preview() === "staff" || preview() === "staff-revive";
}
const teamPreviews = ["team-toast", "team-live", "team-water", "team-all"];
function bossPreview() {
  return ["owner", "holdout", "kai", "queen", "tomo"].includes(preview() ?? "");
}
const losses = {
  chi: [100, "……昨日、私なにした？", "What did I do last night?"],
  rio: [100, "まだ、一杯目……", "That was my first drink…"],
  nana: [100, "……お弁当、詰めたっけ？", "Did I pack lunch…?"],
  mura: [100, "……最後の一杯、覚えてへん。", "I don’t remember that last one…"],
  ping: [100, "……いい式だったね。", "What a beautiful wedding…"],
  tomo: [100, "……俺もう帰ります。", "I’m going home…"],
  kai: [100, "……今日は早仕舞い。", "Closing early tonight."],
  fuji: [100, "……銭湯寄って帰ろ。", "Bathhouse on the way home."],
  ten: [100, "……夢の中でも飲んでた。", "Even in my dreams…"],
  asa: [100, "……針、上げといて。", "…Lift the needle for me."],
  kawa: [100, "……もう一曲だけ。", "…Just one more song."],
  manager: [
    0,
    "あと5分だけ……仕込みは、それから。",
    "Five more minutes… then I’ll prep.",
  ],
  staff: [50, "替え玉……まだ、いける……", "One more bowl… I’ve got room…"],
  dj: [100, "……俺、水で。", "Just water for me…"],
} as const;
function lossPreview() {
  return [
    "lost-asa",
    "lost-kawa",
    "lost-mune",
    "lost-megu",
    "lost-tai",
  ].includes(preview() ?? "");
}
function demo() {
  return (
    preview() === "asa" ||
    preview() === "kawa-rest" ||
    preview() === "kawa" ||
    [
      "super-asa",
      "super-kawa",
      "super-mune",
      "super-megu",
      "super-tai",
    ].includes(preview() ?? "") ||
    teamPreviews.includes(preview() ?? "") ||
    preview() === "booking" ||
    preview() === "checkout" ||
    preview() === "barrel" ||
    preview() === "overtime" ||
    !!eventPreview() ||
    !!storyPreview() ||
    evolutionPreviews.includes(preview() ?? "") ||
    preview() === "aroma" ||
    preview() === "toast" ||
    ["service", "awake", "jackpot", "service-tai"].includes(preview() ?? "") ||
    preview() === "dj" ||
    preview() === "vibes" ||
    preview() === "skills" ||
    preview() === "impact" ||
    preview() === "sss" ||
    preview() === "royal" ||
    preview() === "guide" ||
    preview() === "mix" ||
    preview() === "director" ||
    lossPreview() ||
    preview() === "items" ||
    preview() === "beer-item" ||
    preview() === "beer" ||
    preview() === "closing" ||
    preview() === "showtime" ||
    preview() === "vault" ||
    preview() === "rush" ||
    isStaffPreview() ||
    preview() === "staff-skills" ||
    preview() === "mune-car" ||
    preview() === "mune-skills" ||
    preview() === "dj-skills" ||
    preview() === "dj-player" ||
    bossPreview() ||
    preview() === "boss" ||
    preview() === "lemon"
  );
}
function navigateCrew(event: React.KeyboardEvent<HTMLDivElement>) {
  const { key, currentTarget } = event;
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key))
    return;
  event.preventDefault();
  event.stopPropagation();
  const cards = Array.from(currentTarget.querySelectorAll("button"));
  const index = cards.findIndex((card) => card === event.target);
  if (index < 0) return;
  const current = cards[index];
  const step = key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
  let next = cards[(index + step + cards.length) % cards.length];
  if (key === "ArrowUp" || key === "ArrowDown") {
    const row = cards.filter((card) => card.offsetTop === current.offsetTop);
    const rows = [...new Set(cards.map(card => card.offsetTop))];
    const target = rows[(rows.indexOf(current.offsetTop) + step + rows.length) % rows.length];
    if (rows.length > 1) {
      const other = cards.filter(card => card.offsetTop === target);
      // Keep the outer columns paired when five cards wrap into 3 + 2.
      const position = row.indexOf(current) / Math.max(1, row.length - 1);
      next = other[Math.round(position * (other.length - 1))];
    }
  }
  next.focus();
  next.click();
}

function read() {
  try {
    const a = JSON.parse(localStorage.getItem(key) || "{}");
    return restore(a);
  } catch {
    return restore(null);
  }
}
function summary(g: Shift) {
  return {
    hp: g.hp, maxHp: g.maxHp,
    target: g.target,
    hasDjBooth: g.hasDjBooth,
    recipeBook: g.recipeBook,
    anniversary: g.anniversary,
    isStaff: g.isStaff,
    izakaya: g.izakaya,
    karaoke: g.floor.club,
    hero: g.id,
    who: crewNames[lead(g)],
    loss: losses[lead(g)],
    events: g.night.events.attempts,
    cleared: g.night.events.cleared,
    guests: g.spotlight.visitors,
    shots: g.spotlight.shots,
    awakenings: g.spotlight.count,
    teams: g.spotlight.team,
    ending: stories[lead(g)].closing,
    earned: { ...g.earned },
    gains: goalIds.filter(
      (id) =>
        !g.daily &&
        !g.endless &&
        !demo() &&
        g.earned[id] > 0 &&
        !unlockedGoal(g.mastery, id),
    ),
    rareChoice: g.rareChoice,
    revenue: g.revenue,
    vipBonus: g.vipBonus,
    grazeBonus: g.endless ? 0 : amount(g.bonuses, "graze") + amount(g.bonuses, "shot"),
    grazes: g.floor.grazes,
    cleanBonus: g.endless ? 0 : amount(g.bonuses, "clean"),
    quickBonus: g.endless ? 0 : amount(g.bonuses, "regular") + amount(g.bonuses, "boss"),
    luckyBonus: g.endless ? 0 : amount(g.bonuses, "lucky"),
    overtime: g.endless,
    lastDamage: g.lastDamage,
    bossLeft: g.finale && g.finale.hp > 0 ? Math.ceil(100*g.finale.hp/g.finale.max) : 0,
    timedOut: g.mode === "lost" && g.time === duration && !g.endless,

    offer: g.night.house.offer,
    prizes: g.vault.prizes,
    choices: [...g.choices],
    slots: g.slots,
    skillOrder: [...g.skillOrder],
    pathGift: g.pathGift,
    linkPower: g.linkPower,
    paths: g.choosingPath ? g.paths : null,
    staffPath: g.staff.path,
    munePath: g.mune.path,
    bestShot: g.mune.bestShot,
    mods: g.mune.car.mods,
    kawaPath: g.kawa.path,
    fans: g.kawa.fans,
    liveTips: g.kawa.tips,
    karaokeScore: g.kawa.score,
    asaPath: g.asa.path,
    rally: g.asa.rally,
    layers: g.asa.layers,
    diners: g.traits.buddies.length,
    tenPath: g.ten.path,
    rioPath: g.rio.path,
    nanaPath: g.nana.path,
    chiPath: g.chi.path,
    muraPath: g.mura.path,
    pingPath: g.ping.path,
    fujiPath: g.fuji.path,
    tomoPath: g.tomoPlayer.path,
    kaiPath: g.kaiPlayer.path,
    evolved: g.ten.evolved,
    rounds: g.ten.rounds,
    redraws: g.redraws,
    canRedraw: g.canRedraw,
    upgrades: [...g.upgrades],
    level: g.level,
    time: g.time,
    kills: g.kills,
    peak: g.peak,
    tips: g.tips,
    stats: { ...g.report },
    total: g.totals.reduce((sum,n)=>sum+n,0),
    rows: Array.from(g.report.bySkill, ([i,row])=>({i,v:g.totals[i],...row})).sort((a,b)=>b.v-a.v),
    skill: secrets.find((a) => a.id === g.secret.id),
  };
}
// Each source ID has a stable label, including partner attacks outside the upgrade menu.
const skillLabels = new Map<number, readonly [string, string]>();
for (const [start, cards] of [
  [0, menu], [20, [["DJ","DJ"],["STAFF","STAFF"],["乾杯リレー","Cheers"]]],
  [djSource,djMenu], [staffSource,staffMenu], [muneSource,muneMenu],
  [spotlightSource, [["覚醒","Awakening"],["連携","Team"],["合成","Fusion"]]],
  [kawaSource,kawaMenu], [asaSource,asaMenu], [tenSource,tenMenu],
  [fujiSource,fujiMenu], [kaiSource,kaiMenu], [tomoSource,tomoMenu],
  [fireSource, [["焚き火","Campfire"]]], [setlogSource,[["Setlog","Setlog"]]],
  [pingSource,pingMenu], [muraSource,muraMenu], [nanaSource,nanaMenu],
  [rioSource,rioMenu], [pinSource,pinMenu], [rivalrySource,[rivalryCard]],
  [catSource,[catCard]], [chiSource,[...chiMenu,...drunkMoves]],
  [last500Source, [last500Card]], [barSource, barMenu], [playSource, kaiPlays], [comedySource, comedyMenu], [golfSource, golfMenu],
] as const) {
  cards.forEach((card,i)=>skillLabels.set(start+i,[card[0],card[1]]));
}
const basics: Record<string,readonly [string,string]> = {
  Chi: [chiMenu[0][0],chiMenu[0][1]], Rio: [rioMenu[0][0],rioMenu[0][1]],
  Nana: [nanaMenu[0][0],nanaMenu[0][1]], Mura: [muraMenu[0][0],muraMenu[0][1]],
  Ping: [pingMenu[0][0],pingMenu[0][1]], Tomo: [tomoMenu[0][0],tomoMenu[0][1]],
  Kai: ["イカ直送","Squid express"], Fuji: ["直球","Basketball"], Ten: ["肉球","Paw prints"],
  Asa: ["Suzuの水割り","Suzu"], Kawa: ["ウィスキーと音符","Whiskey & notes"],
  Megu: ["生ビール","Draft beer"], Tai: ["レコード","Records"], Mune: ["ボトル","Bottle"],
};
function skillName(s: ReturnType<typeof summary>, i: number, en: boolean) {
  if (i === round) return skillTitle(i, s.hero, en);
  if (i === linkSource) return en ? "Skill chain" : "固有追撃";
  if (i === 0) return (basics[s.who] ?? basics.Mune)[+en];
  if (i === secretSource) return s.skill?.name[+en] ?? (en ? "Secret skill" : "隠しスキル");
  if (i === traitSource) return (s.who === "Mune" ? ["酔拳","Drunken fist"] :
    s.who === "Megu" ? ["飲み友達","Drinking buddies"] : ["フロア支配","Floor control"])[+en];
  return skillLabels.get(i)?.[+en] ?? (en ? "Other" : "その他");
}

function Loadout({ s, en }: { s: ReturnType<typeof summary>; en: boolean }) {
  const { fused } = s.slots;
  const rows = slotRows(s.upgrades, combos, isPersonal, s.skillOrder, s.pathGift);
  const held = [...rows.personal.flat(), ...rows.shared.flat()];
  if (s.pathGift !== undefined) held.push(s.pathGift);
  const trained = held.filter(id => isPersonal(id) && s.upgrades[id] >= 2).length;
  function box(ids: number[] | undefined, index: number) {
    if (!ids) return <span key={"empty" + index} className={css.emptyBox} aria-hidden="true" />;
    const label = ids.map(id => skillTitle(id, s.hero, en) + " Lv." + s.upgrades[id]).join(" ＋ ");
    return (
      <span key={ids.join("-")} className={css.skillBox} data-pair={ids.length === 2}
        role="img" aria-label={label} title={label}>
        {ids.map(id => <SkillIcon key={id} id={id} level={s.upgrades[id]} />)}
        <small>{ids.map(id => s.upgrades[id]).join("+")}</small>
      </span>
    );
  }
  return (
    <details className={css.loadout} key={s.level}>
      <summary>
        {(["personal", "shared"] as const).map(kind => {
          const own = kind === "personal";
          const limit = own ? personalLimit : sharedLimit;
          return (
            <span key={kind} className={css.boxRow} data-kind={kind}>
              <b>{own ? (en ? "Personal" : "固有") : (en ? "Shared" : "共通")}
                <strong>{rows[kind].length}/{limit}</strong>
              </b>
              {Array.from({length: limit}, (_, i) => box(rows[kind][i], i))}
            </span>
          );
        })}
        <span className={css.boxFooter}>
          <b>{en ? "Chain" : "追撃"} {s.linkPower ? "＋" + s.linkPower : trained + "/2"}</b>
          {s.pathGift !== undefined && (
            <span className={css.giftBox}>
              {en ? "FREE" : "枠外"}{box([s.pathGift], 0)}
            </span>
          )}
          <span>{en ? "Skill details" : "技の詳細"}</span>
        </span>
      </summary>
      {[true, false].map(kind => (
        <div key={String(kind)}>
          {held.filter(id => isPersonal(id) === kind).map(id => (
            <span key={id}><SkillIcon id={id} level={s.upgrades[id]} />
              {skillTitle(id, s.hero, en)} Lv.{s.upgrades[id]}{s.pathGift === id && (en ? " (free)" : "（枠外）")}
            </span>
          ))}
        </div>
      ))}
      <p>{en ? "Two personal skills at Lv.2 unlock follow-up hits. Train them to increase damage and frequency."
        : "固有技2つをLv.2にすると命中時に追撃。固有技を強化するほど威力と頻度が上がります。"}</p>
      <p>{en ? "Evolving two slotted skills of the same type frees one slot per pair. Freed: " + fused
        : "同じ種類の枠を使う2技を進化させると1枠空きます。解放済み " + fused + "枠"}</p>
    </details>
  );
}

export default function Game({ en }: { en: boolean }) {
  const t = (ja: string, eng: string) => (en ? eng : ja);
  const board = useRef<HTMLCanvasElement>(null),
    game = useRef<Shift | null>(null),
    stick = useRef<Stick | null>(null),
    audio = useRef<Mixer | null>(null);
  const [mode, setMode] = useState<
    Shift["mode"] | "title" | "opening" | "loading" | "error"
  >("title");
  const [progress, setProgress] = useState(0);
  const leaveDialog = useRef<HTMLDialogElement>(null);
  const [openingHero, setOpeningHero] =
    useState<keyof typeof stories>("manager");
  const [shorts, setShorts] = useState(false);
  const [selectedHero, setHero] = useState<Hero>("manager");
  const hero = playableHeroes.includes(selectedHero) ? selectedHero : "manager";
  const traitDescription = (name: string) =>
    name === "Chi"
      ? t("酔い度50％で記憶が飛び、攻撃力＋30％と酔った時の5技が解禁。高笑いとしょっ！をLv.2にすると10連撃。","At 50% spirit, black out for +30% power and five extra moves. Big laugh and Sho! Lv.2 unlock a ten-hit combo.")
      : name === "Rio"
      ? t("激しいロックを歌う小柄なギターボーカル。一杯で足元がふらつく。リフと歌声をLv.2で10連撃。","Petite rock singer and guitarist. One drink leaves her unsteady. Riff and vocals at Lv.2 unlock ten hits.")
      : name === "Nana"
      ? t("飲むほどレコードが強くなる酒豪。ステップとDJをLv.2にすると10連ビート。酔っても家族のご飯は忘れない。","Each drink boosts vinyl shots. Step and DJ Lv.2 unlock ten beats. Even tipsy, she cooks for the family.")
      : name === "Mura"
      ? t("酔い度50%で英語から関西弁に。朝4時から飲む速さが倍に！ ワインとカルダモンをLv.2で乾杯10連発。","At 50% spirit, English turns to Kansai dialect. Drinks twice as fast from 4 AM. Wine and Cardamom Lv.2 unlock ten toasts.")
      : name === "Ping"
      ? t("Asaの妻。猟銃と罠で狩る。おじさんに威力＋35%、女性に−20%。猟銃と夫婦の呼吸をLv.2で夫婦の十連奏！ ドラムでAsaとセッションし、最終的に4人バンドへ。","Asa’s wife. Hunt with a shotgun and traps. +35% vs older men, −20% vs women. Raise Hunting gun and In sync to Lv.2 for a duet! Drum with Asa and build a four-piece band.")
      : name === "Tomo"
      ? t("日本酒を速投。Meguとのパチンコ勝負に勝つと10秒間攻撃力＋30%。速投と弾き語りをLv.2にしてラストソング！", "Toss sake fast. Beat Megu at pachinko for +30% power for 10s. Raise First round and Acoustic solo to Lv.2 for Last song!")
      : name === "Kai"
      ? t("イカが敵を貫通。剣先で近くを薙ぎ払い、濃いめの一杯で足止め。イカ直送とケースの住人をLv.2にすると人形10連撃！", "Pierce with squid, sweep nearby guests and stun groups with drinks. Raise Squid express and Pocket pals to Lv.2 for a ten-doll combo!")
      : name === "Fuji"
      ? t(
          "近くに直球、遠くに3P。静止でスマホを開き開発加速。ハイボールで加速、日本酒で威力アップ。ワインは眠気か記憶喪失覚醒！",
          "Shoot straight up close and arc threes from range. Stand still to code faster. Highballs boost speed, sake boosts power, wine brings sleepiness or a blackout!",
        )
      : name === "Ten"
        ? t(
            "服から最大6匹を召喚。酔うほど目が閉じ、満タンで6秒間覚醒。酔ってもふらつかない。小鉢と日本舞踊をLv.2にするとネギトロ魔法陣が完成。",
            "Summon up to six pets. Eyes close as you drink, then awaken for 6s. Never stagger. Raise Tuna bowls and Fan dance to Lv.2 to cast Tuna constellation.",
          )
        : name === "Asa"
          ? t(
              "レコードで客を減速。そこに水割りを当てると近くの客に跳ね、曇りが倍たまる。満タンで6秒間、威力と連投速度が上がる。",
              "Hit a slowed guest to bounce Suzu and build double fog. Fill the gauge for 6s of faster, stronger throws.",
            )
          : name === "Kawa"
            ? t(
                "歩くとウィスキー、止まると2人を貫く音符。7連投で一杯。3杯で6秒間、怒鳴り声で攻撃。止まると遠くまで響く。瀕死で一度だけ一服して回復。",
                "Move to throw whiskey. Stop to hit two with a note. Drink every 7 volleys. After 3 drinks, shout for 6s with extra reach when still. Rest once at low HP.",
              )
            : name === "Mune"
              ? t(
                  "移動中に3回投げるごとに瓶が炸裂して一杯。3杯で6秒間の酔拳。移動中に客に触れると自動で反撃する。",
                  "Every third moving volley bursts and earns a drink. After 3 drinks, counter on contact while moving for 6s.",
                )
              : name === "Megu"
                ? t(
                    "乾杯に誘った客を優先してジョッキで狙う。威力は1.5倍。乾杯で倒した一般客は7秒間、飲み友達として一緒に戦う。最大3人。",
                    "Mugs target invited guests first for 1.5× damage. Defeat regulars during a toast to recruit up to 3 buddies for 7s.",
                  )
                : t(
                    "レコードが当たると周囲も攻撃。4拍ごとの音波に客3人かボスを巻き込むと、音波が強くなりレコードの攻撃範囲も広がる。",
                    "Records hit nearby guests too. Catch 3 guests or a boss in the four-beat pulse to boost its power and widen record blasts.",
                  );
  const [bottle, setBottle] = useState(false);
  const [suggestBackup, setSuggestBackup] = useState(false);
  const [guide, setGuide] = useState<Hero>();
  const [selection, setSelection] = useState<"title" | "stage" | "crew">("title");
  const choosing = selection === "crew";
  const selecting = selection !== "title";
  const [rioLook,setRioLook] = useState<"bare"|"cap">("bare");
  const [tenLook, setTenLook] = useState<"knit" | "hoodie">("knit");
  const [preferredMuneLook, setMuneLook] = useState<MuneLook>("ivory");
  const [preferredLook, setLook] = useState<StaffLook>(looks[0][0]);
  const [preferredRecovery, setRecovery] = useState<Recovery>("ramen");
  const rescue = useRef<HTMLDialogElement>(null);
  const [staffPreview, setStaffPreview] = useState(false);
  const fitting = useRef<HTMLDialogElement>(null);
  const [jukebox, setJukebox] = useState(false);
  const [shop, setShop] = useState(false),
    [hard, setHard] = useState(false),
    [venue, setVenue] = useState<ReleasedStage>("bar"),
    [unsaved, setUnsaved] = useState(false);
  const [record, setRecord] = useState(restore(null)),
    [sound, setSound] = useState(true),
    [blocked, setBlocked] = useState(false);
  const crewUnlocked = staffUnlocked(record);
  const hireDialog = useRef<HTMLDialogElement>(null);
  const [joined, setJoined] = useState<Hero>();
  const hirePrice = available(hero, record) ? undefined : recruitPrices[hero];
  const tipsLeft = balance(record);
  const muneLook = crewUnlocked ? preferredMuneLook : "ivory";
  const openGoal = (id: Goal | "staff-floor") =>
    staffPreview || unlockedGoal(record.mastery, id);
  const look = openGoal(preferredLook) ? preferredLook : "staff-floor";
  const recovery = staffPreview
    ? preferredRecovery
    : recoveryChoice(record.mastery, preferredRecovery);
  const [rewards, setRewards] = useState<Goal[]>([]);
  const hint = (id: Goal) =>
    goals[id][en ? 3 : 2] + " " + record.mastery[id] + "/" + goals[id][1];
  const [hud, setHud] = useState({
    moved:false,
    hard: false,
    seconds: 600,
    kills: 0,
    chain: 0,
    hp: 100,
    canRevive: false,
    max: 100,
    xp: 0,
    level: 1,
    fever: 0,
    hype: 0,
    drinks: 0,
  });
  const session = useRef(record);
  const save = useCallback((a: Ledger) => {
    const persisted = read(),
      prev = session.current;
    a = {
      guestKOs: mergeCounts(persisted.guestKOs, prev.guestKOs, a.guestKOs),
      seen: (persisted.seen ?? 0) | (a.seen ?? 0),
      overtimeBest: Math.max(persisted.overtimeBest ?? 0, a.overtimeBest ?? 0),
      anniversaryBest: Math.max(
        persisted.anniversaryBest ?? 0,
        a.anniversaryBest ?? 0,
      ),
      mastery: mergeProgress(persisted.mastery, prev.mastery, a.mastery),
      unlocked: Math.max(prev.unlocked, persisted.unlocked, a.unlocked),
      best: Math.max(persisted.best, a.best),
      bestKOs: mergeBestKOs(persisted.bestKOs, a.bestKOs),
      revenue:
        Math.max(prev.revenue, persisted.revenue) + (a.revenue - prev.revenue),
      clears:
        Math.max(prev.clears, persisted.clears) + (a.clears - prev.clears),
      tips: Math.max(prev.tips, persisted.tips) + (a.tips - prev.tips),
      badges: persisted.badges | a.badges,
      secret: a.secret,
      book: persisted.book | a.book,
      owned: a.owned,
      recruited: a.recruited,
      vipOff: a.vipOff,
      fittingsOff: a.fittingsOff,
    };
    a = { ...a, ...mergePurchases(persisted, a) };
    if (milestone(prev, a)) setSuggestBackup(true);
    session.current = a;
    setRecord(a);
    try {
      localStorage.setItem(key, JSON.stringify(a));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }, []);
  const rank = rankFromTips(record.tips);
  const [tutorial,setTutorial]=useState(false);
  const [coaching,setCoaching]=useState(false);
  const [firstLoss,setFirstLoss]=useState(false);
  const firstRun=useRef(false);
  const moved=useRef(false);
  const [showEquipment,setShowEquipment]=useState(false);
  const hintText=coaching ? firstMinute(duration-hud.seconds,hud.moved,hud.kills,hud.level,en) : "";
  const activeEquipment = activeFittings(record);
  const nextItem=fittings.find((_,i)=>!(record.owned & (1<<i)));
  const [lightMode,setLightMode] = useState(false);
  const lightRef = useRef(false);
  const [rings, setRings] = useState(defaultRings);
  const ringRef = useRef(defaultRings);
  function toggleRing(key: keyof typeof defaultRings) {
    const next = { ...ringRef.current, [key]: !ringRef.current[key] };
    ringRef.current = next;
    setRings(next);
    try {
      localStorage.setItem(ringKey, JSON.stringify(next));
    } catch { /* Session only. */ }
  }
  const [retryShop,setRetryShop] = useState(false);
  const openEquipment=()=>{
    setRetryShop(true);
    game.current=null;
    setShowEquipment(true);
    setMode("title");
    setShop(true);
  };
  const playing = mode === "play";
  const menuOpen =
    !playing && mode !== "loot" && mode !== "loading" && mode !== "booking";
  const [s, show] = useState<ReturnType<typeof summary> | null>(null);
  const daily = false;
  const [costume, setCostume] = useState(false);
  useEffect(() => {
    if (
      mode !== "title" ||
      jukebox ||
      !sound ||
      preview() === "guests" ||
      preview() === "jukebox"
    )
      return;
    const mixer = (audio.current ??= new Mixer());
    mixer.onBlocked = setBlocked;
    mixer.enabled = true;
    mixer.opening();
    return () => {
      mixer.onBlocked = undefined;
    };
  }, [mode, sound, jukebox]);
  const playTheme = () => {
    if (!sound) return;
    audio.current ??= new Mixer();
    audio.current.opening();
  };
  const finishOpening = useCallback(() => {
    audio.current?.battle();
    setMode("loading");
  }, []);
  const ticket = useRef<Run["ticket"] | null>(null);
  const [run, setRun] = useState<Run>();
  const [newGuests, setNewGuests] = useState(0);
  const [previewBook, setPreviewBook] = useState(false);
  const [newSkills, setNewSkills] = useState(0);
  const [earned, setEarned] = useState(0);
  const [newStage, setNewStage] = useState(0);
  const start = (retry = false) => {
    setJoined(undefined);
    const selected = releasedStages.indexOf(venue) <= record.unlocked ? venue : "bar";
    setRetryShop(false);
    setProgress(0);
    setSelection("title");
    setBlocked(false);
    setNewStage(0);
    setSuggestBackup(false);
    setEarned(0);
    setRewards([]);
    setNewGuests(0);
    setNewSkills(0);
    setRun(undefined);

    setVenue(selected);
    audio.current ??= new Mixer();
    audio.current.toggle(sound);
    game.current = new Shift(
      daily ? 0 : rank,
      !daily && !demo() && available(hero, record) && !staffPreview ? hero :
            preview() === "asa" ||
              preview() === "super-asa" ||
              preview() === "lost-asa"
            ? "asa"
            : preview() === "super-kawa" ||
                preview() === "kawa" ||
                preview() === "kawa-rest" ||
                preview() === "lost-kawa"
              ? "kawa"
              : storyPreview() === "staff" ||
                  preview() === "lost-megu" ||
                  preview() === "team-water" ||
                  preview() === "super-megu" ||
                  preview() === "service" ||
                  isStaffPreview() ||
                  preview() === "staff-skills"
                ? "staff"
                : storyPreview() === "dj" ||
                    preview() === "lost-tai" ||
                    preview() === "super-tai" ||
                    preview() === "service-tai" ||
                    preview() === "dj-skills" ||
                    preview() === "dj-player"
                  ? "dj"
                  : "manager",
      audio.current.fx,
      daily ? 0 : activeFittings(record),
      selected === "street",
    );
    audio.current.stopBattle(true);
    const shift = game.current;
    const teach = !retry && tutorial && !hard && selected==="bar" && !demo() && !daily;
    moved.current=false;
    setFirstLoss(false);
    setCoaching(teach);
    setTutorial(false);
    shift.hard = hard && hardUnlocked(record.unlocked, selected) && !daily && !demo();
    shift.fuji.shorts = shorts;
    shift.equipStarter();
    if (shift.isDj) shift.traits.musicPhase = () => audio.current?.beatPhase();
    ticket.current =
      !daily && !demo() ? beginRun(lead(shift), selected) : null;
    if (!daily && !demo()) shift.mastery = record.mastery;
    shift.staff.recovery = recovery;
    shift.staff.outfitRow = looks.findIndex(([id]) => id === look);
    if (!daily && !demo())
      shift.secret.id = equipped(record.secret, record.badges);
    shift.wardrobe =
      shift.isDj ||
      shift.isStaff ||
      shift.isKawa ||
      shift.isAsa ||
      shift.isTen ||
      shift.isChi || shift.isRio || shift.isNana || shift.isMura || shift.isPing || shift.isTomo || shift.isKai || shift.isFuji
        ? 0
        : demo()
          ? 15
          : daily
            ? 0
            : wardrobeMask(record);
    shift.floor.club = !daily && selected === "club";
    if (shift.floor.club) shift.p = { ...karaokeStart };
    const recipeIndex = evolutionPreviews.indexOf(preview() ?? "");
    if (recipeIndex >= 0) {
      const r = infusions[recipeIndex];
      shift.street = shift.floor.club = shift.floor.tour = false;
      shift.need = 500;
      shift.upgrades[r.base] = 2;
      shift.upgrades[r.partner] = 1;
      shift.upgrade(r.partner);
      shift.cool = 2;
      for (let i = 0; i < 12; i++) {
        shift.add(2);
        const a = (i * Math.PI) / 6;
        Object.assign(shift.guests[i], {
          x: shift.p.x + 105 * Math.cos(a),
          y: shift.p.y + 105 * Math.sin(a),
          hp: 240,
        });
        if (recipeIndex === 2)
          shift.drops.push({
            x: shift.p.x + 230 * Math.cos(a),
            y: shift.p.y + 230 * Math.sin(a),
            value: 1,
          });
      }
      if (recipeIndex === 0)
        for (let i = 5; i >= 1; i--)
          shift.specials.pools.push({
            x: shift.p.x - 30 * i,
            y: shift.p.y + Math.sin(i) * 25,
            age: 1,
            life: 2,
            r: 28,
            angle: 0,
            hot: false,
          });
    }
    if (preview() === "kawa" || preview() === "asa") {
      shift.street = shift.floor.club = shift.floor.tour = false;
      shift.need = 999;
      shift.hurt = 60;
      if (shift.isAsa) {
        asaMenu.forEach((_, i) => (shift.upgrades[vinyl + i] = 1));
        shift.spotlight.charge = 60;
      } else kawaMenu.forEach((_, i) => (shift.upgrades[acoustic + i] = 1));
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        shift.add(0, a);
        Object.assign(shift.guests.at(-1)!, {
          skin: 10,
          hp: 10000,
          max: 10000,
          speed: 12,
          x: shift.p.x + Math.cos(a) * (70 + i * 7),
          y: shift.p.y + Math.sin(a) * (70 + i * 7),
        });
      }
    }
    if (preview() === "items") {
      shift.street =
        shift.floor.club =
        shift.floor.tour =
        shift.anniversary =
          false;
      shift.p = { x: 252, y: 118 };
      shift.hp -= 21;
      shift.night.house.tapReady = 0;
      shift.encore.magnet = { x: 250, y: 50 };
      shift.spawn = 15;
      shift.need = 999;
      for (let i = 0; i < 10; i++)
        shift.drops.push({ x: 130 + i * 26, y: 200, value: i % 2 ? 4 : 1 });
      shift.night.house.nextBall = 6;
    }
    if (preview() === "beer-item") {
      shift.street = shift.floor.club = shift.floor.tour = false;
      shift.anniversary = false;
      shift.p = { x: tap.x + 75, y: tap.y + 40 };
      shift.night.house.tapReady = 0;
      shift.spawn = 10;
    }
    if (preview() === "beer") {
      shift.street = shift.floor.club = shift.floor.tour = false;
      shift.floor.nextEvent = 0.3;
      shift.owned |= equipment.beer;
      shift.need = 999;
    }
    if (preview() === "aroma") {
      shift.upgrades[spice] = 2;
      shift.floor.nextEvent = 2;
      shift.need = 100;
      shift.street = shift.floor.club = shift.floor.tour = false;
      for (let i = 0; i < 6; i++) {
        shift.add(0);
        Object.assign(shift.guests[i], {
          x: shift.p.x + Math.cos(i) * 150,
          y: shift.p.y + Math.sin(i) * 150,
          hp: 150,
        });
      }
    }
    if (
      [
        "super-asa",
        "super-kawa",
        "super-mune",
        "super-megu",
        "super-tai",
      ].includes(preview() ?? "")
    ) {
      shift.spotlight.rest = 2; // Let the selected recordings decode before the preview.
      const r = superRecipe(shift);
      shift.upgrades[r.base] = shift.upgrades[r.partner] = 2;
      shift.need = 999;
      for (let i = 0; i < 24; i++) {
        shift.add(0);
        const a = (i * Math.PI) / 12,
          radius = 140 + (i % 3) * 34;
        Object.assign(shift.guests[i], {
          x: shift.p.x + Math.cos(a) * radius,
          y: shift.p.y + Math.sin(a) * radius,
          hp: 180,
          max: 180,
        });
      }
    }
    const teamIndex = teamPreviews.indexOf(preview() ?? "");
    if (teamIndex >= 0) {
      shift.street = shift.floor.club = shift.floor.tour = false;
      const team = [0, 1, 0, 2][teamIndex];
      shift.spotlight.team = team;
      shift.spotlight.nextTeam = 1.2;
      shift.kills = (team + 1) * 180;
      shift.peak = shift.chain = 40;
      shift.comboTime = 4;
      shift.spawn = 5;
      shift.need = 999;
      shift.hurt = 4;
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        shift.add(0, a);
        const hp = teamIndex === 3 ? 170 : teamIndex === 1 ? 88 : 50;
        Object.assign(shift.guests[i], {
          x: shift.p.x + Math.cos(a) * 170,
          y: shift.p.y + Math.sin(a) * 130,
          hp,
          max: hp,
          speed: 20,
        });
      }
    }
    if (preview() === "awake") {
      shift.spotlight.charge = 100;
      shift.add(2);
      shift.guests[0].hp = 1000;
    }
    if (preview() === "jackpot") shift.vault.drop(shift.p, 0, 0.999);
    if (preview() === "service" || preview() === "service-tai") {
      shift.p = { x: 590, y: 32 };
      shift.street = shift.floor.club = shift.floor.tour = false;
    }
    if (preview() === "dj" || preview() === "toast") {
      shift.time = preview() === "toast" ? 30 : 6;
      shift.p = { x: 548, y: 154 };
      shift.spawn = Infinity;
      shift.street = shift.floor.club = shift.floor.tour = false;
    }
    if (preview() === "vibes" && !shift.floor.club && !shift.floor.tour) {
      shift.floor.vibes = true;
      for (let i = 0; i < 155; i++) shift.floor.light(shift.p);
      shift.floor.nextEvent = 2;
      for (const i of [0, 1, 3, 9, 10, 11]) shift.upgrades[i] = 2;
    }
    shift.costume = costume;
    if (daily) {
      const day = dailySeed();
      shift.daily = shift.seed = day;
      shift.street = false;
      shift.upgrades[[1, 3, 4, 5, 9, 10, 11][day % 7]] = 1;
    }
    if (preview() === "skills") shift.xp = shift.need;
    if (preview() === "royal") shift.vault.drop(shift.p, 0, 0.97);
    if (preview() === "impact") {
      shift.need = 500;
      shift.upgrades[5] = 3;
      shift.bell = 1.5;
      shift.cool = 2;
      for (let i = 0; i < 30; i++) {
        shift.add(0);
        const a = i * 2.4,
          r = 135 + (i % 4) * 11;
        Object.assign(shift.guests[i], {
          x: shift.p.x + r * Math.cos(a),
          y: shift.p.y + r * Math.sin(a),
          hp: 30,
        });
      }
    }
    if (preview() === "sss") {
      shift.chain = shift.peak = shift.cleanChain = sssTarget - 1;
      shift.comboTime = 2.5;
      shift.need = 100;
      shift.spawn = 3;
      for (let i = 0; i < 36; i++) {
        shift.add(0);
        const angle = (i * Math.PI) / 6,
          r = 115 + Math.floor(i / 12) * 44;
        Object.assign(shift.guests[i], {
          x: shift.p.x + r * Math.cos(angle),
          y: shift.p.y + r * Math.sin(angle),
          hp: 1,
        });
      }
    }
    if (preview() === "guide") {
      const r = superRecipe(shift);
      shift.level = 2;
      shift.upgrades[r.base] = 1;
      shift.upgrades[r.partner] = 2;
      shift.xp = shift.need;
    }
    if (preview() === "mix") {
      shift.upgrades[9] = shift.upgrades[10] = 1;
      shift.level = 1;
      shift.upgrades[3] = 0;
      shift.cool = 1;
      shift.specials.timers.fill(1);
      shift.xp = shift.need;
      shift.chain = shift.peak = 38;
      shift.comboTime = 2.5;
      shift.add(0, 0);
      shift.add(0, 0.2);
      shift.guests.forEach((a, i) =>
        Object.assign(a, { x: shift.p.x + 80, y: shift.p.y + i * 21, hp: 1 }),
      );
    }
    if (preview() === "director") {
      shift.time = 180;
      shift.boss = 1;
      shift.night.nextWave = 2;
      shift.upgrades[19] = 1;
      shift.need = 90;
    }
    if (preview() === "kawa-rest") {
      shift.street = shift.floor.club = shift.floor.tour = false;
      shift.takeHit(Math.ceil(shift.maxHp * 0.8), 0.78, 0);
    }
    if (lossPreview()) {
      shift.staff.spent = true;
      shift.kawa.rested = true;
    }
    if (
      lossPreview() ||
      preview() === "closing" ||
      preview() === "staff-revive"
    ) {
      shift.hp = 1;
      shift.add(2);
      Object.assign(shift.guests[0], shift.p, { hp: 500 });
    }
    if (preview() === "staff-skills") {
      shift.cool = 1.1;
      for (const id of [staffToast, bike, shaker, mine, murmur]) shift.upgrades[id] = 1;
      shift.time = 2;
      shift.hp -= 8;
      shift.need = 90;
      for (let i = 0; i < 9; i++) {
        const a = (i * Math.PI * 2) / 9;
        shift.add(2, a);
        Object.assign(shift.guests.at(-1)!, {
          hp: 32,
          max: 32,
          x: shift.p.x + Math.cos(a) * 122,
          y: shift.p.y + Math.sin(a) * 122,
        });
      }
      for (const side of [-1, 1]) {
        shift.add(2, 0);
        Object.assign(shift.guests.at(-1)!, {
          x: shift.p.x + 195 * side,
          y: shift.p.y,
          hp: 120,
        });
      }
      shift.staff.nextRide = 4;
      shift.staff.nextToss = 4.2;
    }
    if (preview() === "mune-car") {
      shift.time = 2;
      shift.need = 999;
      shift.upgrades[vintage] = 1;
      for (let i = 0; i < 10; i++) {
        shift.add(0, 0);
        Object.assign(shift.guests[i], {
          x: shift.p.x + (i - 4) * 70,
          y: shift.p.y + (i % 2 ? 36 : -35),
          hp: 120,
          max: 120,
        });
      }
      shift.mune.car.drive(shift, true, 1);
      shift.mune.car.trouble = shift.time + 2.9;
    }
    if (preview() === "dj-skills" || preview() === "mune-skills") {
      shift.time = 2;
      if (preview() === "mune-skills") {
        shift.upgrades[riff] = shift.upgrades[stir] = 2;
        shift.traits.cups = 2;
        shift.upgrade(round);
      } else
        shift.upgrades[sway] = shift.upgrades[slips] = shift.upgrades[bass] = 1;
      for (let i = 0; i < 10; i++) {
        const angle = (i * Math.PI) / 5;
        shift.add(2, angle);
        const guest = shift.guests[shift.guests.length - 1];
        guest.x = shift.p.x + Math.cos(angle) * 105;
        guest.y = shift.p.y + Math.sin(angle) * 105;
        guest.hp = guest.max = preview() === "mune-skills" ? 240 : 600;
      }
      if (shift.isDj) {
        shift.traits.groove = 2;
        shift.hurt = 10;
      }
      shift.djSkills.nextBass = 1 + shift.time;
      shift.djSkills.nextTickets = 1.7 + shift.time;
    }
    if (preview() === "vault") {
      const g = game.current;
      g.upgrades[11] = 1;
      g.need = 30;
      g.boss = 1;
      g.spawn = 3;
      g.add(4, 0);
      Object.assign(g.guests[0], { x: g.p.x + 115, y: g.p.y, hp: 1 });
    } else if (preview() === "lemon") {
      const g = game.current;
      g.upgrades[9] = 3;
      g.need = 50;
      g.cool = 2;
      for (let i = 0; i < 6; i++) {
        g.add(2);
        Object.assign(g.guests[i], {
          x: g.p.x + 125 * Math.cos(i),
          y: g.p.y + 125 * Math.sin(i),
        });
      }
    } else if (bossPreview()) {
      shift.street = preview() === "kai" || preview() === "queen";
      shift.floor.club = preview() === "tomo";
      shift.floor.tour = false;
      shift.boss = 4;
      shift.time = shift.finaleAt - 0.4;
      shift.night.nextWave = 5;
      shift.spawn =
        shift.encore.nextSpecial =
        shift.floor.nextEvent =
        shift.cool =
          Infinity;
      shift.need = 999;
      shift.hurt = 20;
      shift.debuted = true;
    } else if (preview() === "rush" || preview() === "boss") {
      const g = game.current;
      g.time = preview() === "boss" ? 559.5 : 509.5;
      if (preview() === "boss") {
        g.night.nextWave = 5;
        g.need = 120;
        g.upgrades[9] = 3;
      }
      g.debuted = true;
      g.boss = 4;
      if (preview() === "rush") g.night.nextWave = 4;
      g.upgrades[0] = 3;
      g.upgrades[1] = 3;
      g.upgrades[2] = 3;
      g.upgrades[3] = 3;
    } else if (preview() === "showtime") {
      const g = game.current;
      g.upgrades[diva] = 1;
      g.drinks.show = 7;
      g.drinks.nextStar = 0;
    }
    if (["booking", "checkout", "barrel"].includes(preview() ?? "")) {
      const barrel = preview() === "barrel";
      shift.street =
        shift.floor.club =
        shift.floor.tour =
        shift.anniversary =
          false;
      shift.time = barrel ? 363 : preview() === "checkout" ? 315 : 124.5;
      shift.boss = barrel ? 3 : shift.time > 300 ? 2 : 1;
      shift.night.nextWave = shift.time > 300 ? 3 : 1;
      shift.floor.nextEvent = shift.encore.nextSpecial = Infinity;
      shift.hurt = 30;
      shift.need = 99999;
      shift.debuted = true;
      if (preview() === "checkout") {
        checkoutPreview(shift);
      }
      if (barrel) {
        shift.night.house.nextBall = shift.time + 5;
        shift.p = { x: 292, y: 375 };
      }
    }
    const event = eventPreview();
    if (event) {
      shift.street = shift.floor.tour = shift.floor.club = false;
      shift.anniversary = false;
      shift.time = 58;
      shift.night.events.remaining = [event];
      shift.need = 999;
      shift.floor.nextEvent = Infinity;
    }
    if (preview() === "overtime") {
      shift.mode = "win";
      shift.time = duration;
      shift.boss = 5;
      shift.night.nextWave = 5;
      shift.upgrades.splice(0, 8, 3, 4, 6, 3, 4, 4, 2, 3);
      shift.need = 999;
      shift.extend();
      shift.time += 26;
      shift.hp = shift.maxHp;
    }
    if (storyPreview()) {
      shift.time = 88;
      shift.night.nextWave = 1;
      shift.floor.nextEvent = Infinity;
      shift.need = 999;
    }
    if (!retry && (!demo() || storyPreview())) {
      setOpeningHero(lead(shift));
      playTheme();
      setMode("opening");
    } else {
      audio.current.battle();
      setMode(retry ? "play" : "loading");
    }
  };
  const getAudio = useCallback(() => audio.current, []);
  const answer = useCallback((yes: boolean) => {
    const g = game.current;
    if (g?.mode !== "booking") return;
    g.night.house.answer(g, yes);
    setMode("play");
  }, []);
  const resumeLoot = useCallback(() => {
    const g = game.current;
    if (g?.mode !== "loot") return;
    g.vault.resume(g);
    setMode("play");
  }, []);
  const pause = () => {
    const g = game.current;
    if (!g) return;
    if (g.mode === "play") g.mode = "pause";
    else if (g.mode === "pause") g.mode = "play";
    show(summary(g));
    setMode(g.mode);
    stick.current = null;
  };
  const redraw = () => {
    const g = game.current;
    if (!g?.canRedraw) return;
    g.redraw();
    show(summary(g));
  };
  const pick = useCallback(
    (id: number) => {
      const g = game.current;
      if (!g) return;
      g.pick(id);
      if (g.mode === "pick") show(summary(g));
      if (
        (session.current.book | g.discoveries) !== session.current.book &&
        !demo()
      )
        save({
          ...session.current,
          book: session.current.book | g.discoveries,
        });
      setMode(g.mode);
    },
    [save],
  );
  useEffect(() => {
    const wake = (event: Event) => {
      // A touchend before the sound button's click must not flip PLAY to OFF.
      if (
        event.target instanceof Element &&
        event.target.closest("[data-audio-toggle]")
      )
        return;
      audio.current?.wake();
    };
    const events = ["touchend", "click", "visibilitychange", "keydown"];
    events.forEach((event) => document.addEventListener(event, wake, true));
    window.addEventListener("pageshow", wake);
    const init = requestAnimationFrame(() => {
      if (isStaffPreview() || preview() === "staff-skills") {
        setStaffPreview(true);
        setHero("staff");
      }
      try {
        if (localStorage.getItem(muneLookKey) === "plum") setMuneLook("plum");
        if (localStorage.getItem(rioLookKey) === "cap") setRioLook("cap");
        if (localStorage.getItem(tenLookKey) === "hoodie") setTenLook("hoodie");
        setShorts(localStorage.getItem(fujiLookKey) === "shorts");
        setLook(readLook(localStorage.getItem(lookKey)));
        const saved = JSON.parse(localStorage.getItem(ringKey) || "{}");
        ringRef.current = { shots: saved?.shots === true, feet: saved?.feet === true };
        setRings(ringRef.current);
      } catch {
        // Private browsing can disable storage.
      }
      if (preview() === "jukebox") {
        setJukebox(true);
        setSound(false);
      }
      if (preview() === "guests") {
        setPreviewBook(true);
        setShop(true);
        setSound(false);
      }
      session.current = read();
      setRecord(session.current);
      firstRun.current=newPlayer(session.current);
      try {
        if(localStorage.getItem(introKey))firstRun.current=false;
      } catch { /* Fall back to the current session. */ }
      setTutorial(firstRun.current);
    });
    return () => {
      events.forEach((event) =>
        document.removeEventListener(event, wake, true),
      );
      window.removeEventListener("pageshow", wake);
      cancelAnimationFrame(init);
      audio.current?.endOpening();
      audio.current?.stopBattle(true, true);
      void audio.current?.ctx?.close();
    };
  }, []);
  useEffect(() => {
    if (mode !== "play" && !isRewardScreen(mode)) audio.current?.stopBattle();
    if (!["title", "opening", "loading", "play"].includes(mode))
      audio.current?.endOpening();
  }, [mode]);
  const inShift = ["play", "pick", "pause", "booking", "loot"].includes(mode);
  useEffect(() => {
    if (!inShift) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [inShift]);
  const active = mode !== "opening" && mode !== "title" && mode !== "error";
  useEffect(() => {
    if (!active) return;
    const loading = new AbortController();
    const c = board.current!.getContext("2d")!;
    let dead = false,
      frame = 0,
      last = 0,
      acc = 0,
      next = 0;
    const budget = new FrameBudget();
    const down = new Set<string>();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clear = () => {
      down.clear();
      stick.current = null;
    };
    function blur() {
      clear();
      const g = game.current;
      if (g?.mode === "play" && frame) {
        g.mode = "pause";
        show(summary(g));
        setMode("pause");
      }
    }
    function keydown(e: KeyboardEvent) {
      if (document.querySelector("dialog[open]")) return;
      const k = e.key.toLowerCase();
      if (e.repeat) return;
      if (game.current?.mode === "booking") {
        if (k === "1" || k === "2" || k === "escape") {
          e.preventDefault();
          answer(k === "1");
        }
        return;
      }
      if ((k === " " || k === "enter") && e.target instanceof HTMLElement && e.target.closest("[data-scroll-hint]")) return;
      if (game.current?.mode === "loot") {
        if (k === " " || k === "enter") {
          e.preventDefault();
          resumeLoot();
        }
        return;
      }
      if (k === "escape" || k === "p") {
        if (frame) pause();
        return;
      }
      const g = game.current;
      if (k === "r" && g?.mode === "pick") return redraw();
      if (g?.mode === "pick" && g.choices[+k - 1] !== undefined) {
        pick(g.choices[+k - 1]);
        return;
      }
      if (k.startsWith("arrow")) e.preventDefault();
      down.add(k);
    }
    function up(e: KeyboardEvent) {
      down.delete(e.key.toLowerCase());
    }
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    screen.orientation?.addEventListener("change", blur);
    window.addEventListener("orientationchange", blur);
    document.addEventListener("visibilitychange", blur);
    const toast = preview() === "toast";
    const service = preview() === "service" || preview() === "service-tai";
    const showBoss = bossPreview();
    const autoPop = preview() === "checkout";
    const watchDj = preview() === "dj" || toast;
    art(
      !!game.current?.isDj,
      game.current?.isStaff ? look : undefined,
      game.current?.bossArt,
      game.current?.isKawa,
      game.current?.isAsa,
      muneLook,
      game.current?.isTen,
      game.current?.isFuji,
      tenLook === "hoodie",
      !!game.current?.river,
      game.current?.isKai,
      game.current?.isTomo,
      game.current?.isPing,
      game.current?.isMura,
      game.current?.isNana,
      game.current?.isRio,
      rioLook === "cap",
      game.current?.isChi,
      setProgress, loading.signal,
    )
      .then((images) => {
        if (dead) return;
        setMode("play");
        function run(now: number) {
          const g = game.current;
          if (!g || dead) return;
          const canvas = c.canvas,
            k =
              1 /
              Math.max(
                1,
                Math.ceil(
                  Math.max(canvas.clientWidth, canvas.clientHeight) / 1440,
                ),
              );
          const w = Math.max(1, Math.round(canvas.clientWidth * k)),
            h = Math.max(1, Math.round(canvas.clientHeight * k));
          const density = g.tomo && g.finale && g.finale.hp > 0
            ? tomoDensity(w, h, window.devicePixelRatio || 1)
            : 1;
          const width = Math.round(w * density), height = Math.round(h * density);
          if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
          }
          if (last && g.mode === "play") budget.sample(now-last);
          acc += Math.min(0.1, (now - (last || now)) / 1000);
          last = now;
          const held = (a: string, b: string) =>
            Number(down.has(a) || down.has(b));
          const x =
            stick.current?.dx ??
            held("d", "arrowright") - held("a", "arrowleft");
          const y =
            stick.current?.dy ?? held("s", "arrowdown") - held("w", "arrowup");
          if (g.mode === "play") {
            if (x || y) moved.current=true;
            if (g.tomo) g.tomo.viewWidth = w / fieldZoom(w, h);
            while (acc >= 1 / 60) {
              if (service) g.time += 1 / 60;
              else if (watchDj)
                g.time =
                  g.time >= (toast ? 42 : 21)
                    ? toast
                      ? 30
                      : 6
                    : g.time + 1 / 60;
              else {
                if (autoPop && g.night.house.bottle)
                  g.tick(1 / 60, 0, g.time < 315.65 ? 0 : -1, reduced);
                else g.tick(1 / 60, x, y, reduced);
                if (
                  showBoss &&
                  g.mode === "play" &&
                  g.finale &&
                  g.finale.hp > 0 &&
                  !g.intro
                ) {
                  if (g.time >= (g.tomo ? 588 : 570)) g.damage(g.finale, g.finale.max);
                  else if (g.time >= (g.tomo ? 579.9 : 562.5)) {
                    if (g.floor.club) {
                      if (!g.tomo?.encore) g.damage(g.finale, g.finale.max);
                    } else
                      g.finale.hp = Math.min(g.finale.hp, g.finale.max / 2);
                  }
                }
              }
              acc -= 1 / 60;
            }
            audio.current?.music(g);
            if (g.mode !== "play") {
              clear();
              show(summary(g));
              setMode(g.mode);
              if (!demo()) {
                const stage = g.street ? "street" : g.floor.club ? "club" : "bar";
                if (
                  ticket.current &&
                  (!g.endless || g.time >= duration + 1) &&
                  (g.mode === "win" || g.mode === "lost")
                ) {
                  setRun({
                    stage,
                    ticket: ticket.current,
                    overtime: g.endless,
                    hero: lead(g),
                    result: g.result,
                  });
                  ticket.current = null;
                }
                const r = session.current,
                  book = r.book | g.discoveries;
                const unlocked =
                  g.mode === "win" && !g.daily && !g.floor.tour && !g.river
                    ? unlockAfter(
                        r.unlocked,
                        g.street ? "street" : g.floor.club ? "club" : "bar",
                      )
                    : r.unlocked;
                if (unlocked > r.unlocked) setNewStage(unlocked);
                if (g.mode === "win" || g.mode === "lost") {
                  if(firstRun.current){
                    firstRun.current=false;
                    setFirstLoss(g.mode==="lost");
                    try {localStorage.setItem(introKey,"1")} catch { /* Session only. */ }
                  }
                  const { revenue, clears, unlocks } = settle(
                    r,
                    g.revenue,
                    g.mode === "win" &&
                      !g.daily &&
                      g.hasTables &&
                      !g.floor.tour,
                  );
                  setEarned(unlocks);
                  const achieved = g.daily ? 0 : achievements(g);
                  setNewSkills(achieved & ~r.badges);
                  setNewGuests(g.daily ? 0 : g.spotlight.seen & ~(r.seen ?? 0));
                  const mastery = g.settleMastery(r.mastery);
                  setRewards(
                    goalIds.filter(
                      (id) =>
                        unlockedGoal(mastery, id) &&
                        !unlockedGoal(r.mastery, id),
                    ),
                  );
                  save({
                    ...r,
                    mastery,
                    guestKOs: addCounts(r.guestKOs, g.guestKOs),
                    seen: (r.seen ?? 0) | (g.daily ? 0 : g.spotlight.seen),
                    overtimeBest: Math.max(
                      r.overtimeBest ?? 0,
                      g.endless ? Math.floor(g.time - duration) : 0,
                    ),
                    revenue,
                    clears,
                    unlocked,
                    book,
                    badges: r.badges | achieved,
                    tips: r.tips + g.tips,
                    anniversaryBest: g.anniversary
                      ? Math.max(g.kills, r.anniversaryBest ?? 0)
                      : r.anniversaryBest,
                    bestKOs: g.daily || g.anniversary || g.endless || g.river || g.floor.tour
                      ? r.bestKOs
                      : mergeBestKOs(r.bestKOs, { [stage]: { [lead(g)]: g.kills } }),
                    best: g.anniversary ? r.best : Math.max(g.kills, r.best),
                  });
                } else if (book !== r.book) save({ ...r, book });
              }
            }
            if (now >= next || g.mode !== "play") {
              next = now + 65;
              setHud({
                moved:moved.current,
                hard: g.hard,
                seconds: Math.ceil(Math.abs(duration - g.time)),
                hp: g.hp,
                canRevive:
                  (g.isKawa && !g.kawa.rested) ||
                  (g.isStaff && !!g.staff.recovery && !g.staff.spent),
                max: g.maxHp,
                level: g.level,
                kills: g.kills,
                chain: g.chain,
                xp: Math.min(1, g.xp / g.need),
                fever: g.fever / g.feverDuration,
                hype: g.hype,
                drinks: g.upgrades[round],
              });
            }
          } else {
            acc = 0;
            if (isRewardScreen(g.mode)) audio.current?.music(g);
          }
          c.save();
          c.scale(width / w, height / h);
          draw(
            c,
            g,
            images,
            stick.current,
            reduced,
            en,
            audio.current?.beats,
            watchDj,
            { width: w, height: h },
            lightRef.current || budget.light,
            ringRef.current,
          );
          c.restore();
          frame = requestAnimationFrame(run);
        }
        frame = requestAnimationFrame(run);
      })
      .catch(() => {
        loading.abort();
        if (!dead) setMode("error");
      });
    return () => {
      dead = true;
      loading.abort();
      cancelAnimationFrame(frame);
      clear();
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      screen.orientation?.removeEventListener("change", blur);
      window.removeEventListener("orientationchange", blur);
      document.removeEventListener("visibilitychange", blur);
    };
  }, [answer, active, en, pick, save, resumeLoot, look, muneLook, tenLook, rioLook]);
  const title = mode === "title";
  return (
    <main
      style={
        {
          "--mune-bottle":
            "url(/arcade/" + muneArt("keep-bottle", muneLook) + ".webp)",
          "--mune-skills":
            "url(/arcade/" + muneArt("mune-skills", muneLook) + ".webp)",
          "--mune-car":
            "url(/arcade/" + muneArt("mune-car", muneLook) + ".webp)",
          "--staff-atlas": "url(/arcade/" + look + ".webp)",
        } as React.CSSProperties
      }
      className={[css.shell, arcadeClasses].join(" ")}
      onContextMenu={(e) => e.preventDefault()}
    >
      {bottle && <KeepBottle en={en} record={record} close={() => setBottle(false)}
        load={title ? next => {
          replaceLedger(localStorage, record, next);
          session.current = next;
          setRecord(next);
          setUnsaved(false);
          firstRun.current = newPlayer(next);
          setTutorial(firstRun.current);
          if (!available(hero, next)) setHero("manager");
          if (releasedStages.indexOf(venue) > next.unlocked) setVenue("bar");
          setHard(false);
        } : undefined} />}
      {guide && <SkillGuide en={en} initial={guide} describe={traitDescription}
        current={mode === "pause" ? s : null} close={() => setGuide(undefined)} />}
      <div className={css.tools}>
        <button
          data-audio-toggle
          onClick={() => {
            audio.current ??= new Mixer();
            if (sound && blocked && mode === "title") {
              audio.current.wake();
              return;
            }
            audio.current.toggle(!sound);
            if (!sound && (title || mode === "opening"))
              audio.current.opening();
            else if (!sound) audio.current.fx("xp");
            setSound(!sound);
          }}
          aria-pressed={sound && !(blocked && mode === "title")}
        >
          {sound && blocked && mode === "title"
            ? t("♫ 再生", "♫ PLAY")
            : sound
              ? "♫ ON"
              : "♫ OFF"}
        </button>
        {title && !selecting && !shop && (
          <button
            onClick={() => {
              playTheme();
              setShop(true);
            }}
          >
            {t("店舗・図鑑", "SHOP")}
          </button>
        )}
        {mode === "title" && !selecting && !shop && !jukebox && (
          <>
            <button
              data-audio-toggle
              onClick={() => {
                audio.current?.endOpening();
                setJukebox(true);
              }}
            >
              {t("楽曲", "MUSIC")}
            </button>
            <button aria-haspopup="dialog" onClick={() => setGuide(hero)}>{t("技図鑑", "SKILLS")}</button>
            <button className={css.bottleLink} aria-haspopup="dialog" onClick={() => setBottle(true)}>
              {t("キープボトル", "BACKUP")}
            </button>
            {!guide && <Ranking en={en} mixer={getAudio} />}
          </>
        )}
        {playing && (
          <button aria-label={t("一時停止", "Pause")} onClick={pause}>
            Ⅱ
          </button>
        )}
      </div>
      {jukebox && mode === "title" && (
        <Jukebox
          en={en}
          record={
            preview() === "jukebox"
              ? { ...record, unlocked: venues.length - 1 }
              : record
          }
          close={() => {
            setJukebox(false);
          }}
        />
      )}
      {mode === "error" ? (
        <section className={css.overlay} role="alert">
          <article className={css.loading}>
            <h2>{t("読み込みエラー", "Loading failed")}</h2>
            <p>{t("画像を読み込めませんでした。通信状況を確認して再試行してください。","Check your connection and retry loading the artwork.")}</p>
            <button className={css.start} onClick={() => {setProgress(0);finishOpening();}}>
              {t("再試行", "Retry")}
            </button>
            <button className={css.back} onClick={() => {game.current=null;setMode("title");}}>
              {t("タイトルへ","Title")}
            </button>
          </article>
        </section>
      ) : mode === "opening" ? (
        <Opening
          hero={openingHero}
          bar={venue === "bar"}
          en={en}
          finish={finishOpening}
          audio={getAudio}
        />
      ) : title ? (
        <section
          className={css.title}
          onClickCapture={playTheme}
          onTouchEndCapture={playTheme}
          onKeyDown={playTheme}
        >
          <Marquee />
          {!shop && !selecting && (
            <div className={css.brand}>
              <span>✦</span> MIDNIGHT ARCADE
            </div>
          )}
          {shop ? (
            <div className={css.sheet}>
            <div className={css.overlay}>
              <ScrollHint en={en} />
              <article className={css.ledger}>
                <label>LAST CALL　/　BACK OFFICE</label>
                <button aria-haspopup="dialog" onClick={() => setGuide(hero)}>{t("キャラ別の技・組み合わせ", "Crew skills and combos")}<span>▶</span></button>
                <details className={css.facilities} open={showEquipment} onToggle={e=>setShowEquipment(e.currentTarget.open)}>
                  <summary>{t("店舗設備","Equipment")}　·　{balance(record)} TIPS　/　RANK {rank}</summary>
                  <p>{t("営業終了時に15 KOごと、30秒ごとに各1 TIPS。クリアでさらに40 TIPS。購入済みの設備は何度でも無料で切り替えられます。変更は次の営業から反映されます。","Earn 1 tip per 15 KOs and per 30 seconds, plus 40 per clear. Toggle purchased equipment for free. Changes apply next shift.")}</p>
                  <p>{t("累計","Total ")} {record.tips} TIPS　·　HP +{rankHp(rank)}　{t("攻撃力","Power")} +{Math.round((rankPower(rank)-1)*100)}%</p>
                  <p>{t("累計30 TIPSごとに最大HP＋5、攻撃力＋4%。使ってもRANKは下がりません。","Every 30 lifetime tips adds 5 max HP and 4% power. Spending keeps your rank.")}</p>
                  <strong>{rank===maxRank?"MAX RANK":t("次のRANKまであと","Next rank in ")+((rank+1)*tipsPerRank-record.tips)+" TIPS"}</strong>
                  {record.owned !== 0 && (
                    <div className={css.equipmentActions}>
                      <button
                        disabled={activeEquipment === record.owned}
                        onClick={() => save(setFittings(record, record.owned, true))}
                      >{t("すべてON", "All on")}</button>
                      <button
                        disabled={!activeEquipment}
                        onClick={() => save(setFittings(record, record.owned, false))}
                      >{t("すべてOFF", "All off")}</button>
                    </div>
                  )}
                  {fittings.map((f, i) => {
                    const bit = 1 << i;
                    const installed = !!(record.owned & bit);
                    const enabled = !!(activeEquipment & bit);
                    return (
                      <button
                        key={f.en}
                        aria-pressed={installed ? enabled : undefined}
                        disabled={!installed && balance(record) < f.price}
                        onClick={() => save(installed ? setFittings(record, bit, !enabled) : buy(record, i))}
                      >
                        <strong>{t(f.ja, f.en)}</strong>
                        <span className={installed ? css.equipmentSwitch : undefined}>
                          {installed ? (enabled ? "ON" : "OFF") : f.price + " TIPS"}
                        </span>
                        <small>{f.detail[+en]}</small>
                      </button>
                    );
                  })}
                </details>
                <GuestBook
                  en={en}
                  record={record}
                  fresh={newGuests}
                  sample={previewBook}
                />
                <h3>{t("キャラ別実績", "Crew mastery")}</h3>
                <p>
                  {t(
                    "勝敗を問わず営業終了時に集計。報酬は次の営業から。",
                    "Wins and losses count. Rewards apply next shift.",
                  )}
                </p>
                {(["manager", "staff", "dj"] as const).map((id) => {
                  const ids = goalIds.filter((k) => goals[k][0] === id);
                  const locked =
                    (id === "staff" && !staffUnlocked(record)) ||
                    (id === "dj" && !djUnlocked(record));
                  return (
                    <details
                      key={id}
                      className={css.mastery}
                      open={hero === id}
                    >
                      <summary>
                        {crewNames[id]}　
                        {id === "manager"
                          ? t("店長", "Manager")
                          : id === "staff"
                            ? t("店員", "Bartender")
                            : "DJ"}
                        　
                        {
                          ids.filter((k) => unlockedGoal(record.mastery, k))
                            .length
                        }
                        /{ids.length}
                      </summary>
                      {locked && (
                        <p>
                          {id === "staff"
                            ? t("店内クリアで参戦", "Clear the bar to play")
                            : t(
                                "カラオケバークリアで参戦",
                                "Clear the karaoke bar to play",
                              )}
                        </p>
                      )}
                      {ids.map((k) => (
                        <div key={k}>
                          <strong>{goals[k][en ? 5 : 4]}</strong>
                          <span>
                            {unlockedGoal(record.mastery, k)
                              ? t("達成！", "DONE")
                              : hint(k)}
                          </span>
                          <progress
                            aria-label={goals[k][en ? 3 : 2]}
                            value={record.mastery[k]}
                            max={goals[k][1]}
                          />
                        </div>
                      ))}
                    </details>
                  );
                })}
                <h3>{t("Muneの衣装", "Mune outfits")}</h3>
                <h3>
                  {t("累計売上", "Sales")} ¥
                  {record.revenue.toLocaleString("ja-JP")}　
                  {t("店内クリア", "Bar wins")} {record.clears}
                </h3>
                <div className={css.wardrobe}>
                  {wardrobe.map((w, i) => {
                    const open = !!(wardrobeMask(record) & (1 << i));
                    return (
                      <div key={w.art + i} data-open={open}>
                        <i
                          style={{
                            backgroundImage: "url(/arcade/" + w.art + ".webp)",
                            backgroundPosition: w.pos,
                            backgroundSize:
                              w.art === "manager"
                                ? "400% 300%"
                                : w.art === "costumes"
                                  ? "400% 200%"
                                  : "400% 100%",
                          }}
                        />
                        <strong>{w.name[+en]}</strong>
                        <small>
                          {open
                            ? t("解放済", "UNLOCKED")
                            : [
                                w.wins > record.clears
                                  ? t(
                                      "店内あと" +
                                        (w.wins - record.clears) +
                                        "勝",
                                      w.wins -
                                        record.clears +
                                        " bar win(s) left",
                                    )
                                  : "",
                                w.yen > record.revenue
                                  ? t("あと", "Need ") +
                                    "¥" +
                                    (w.yen - record.revenue).toLocaleString(
                                      "ja-JP",
                                    )
                                  : "",
                              ]
                                .filter(Boolean)
                                .join(" ＋ ")}
                        </small>
                      </div>
                    );
                  })}
                </div>
                <p>
                  {t(
                    "解放した衣装は次の営業から強化候補に登場。売上はゲームオーバーでも加算されます。",
                    "Unlocked looks enter the upgrade pool next shift. Sales are cumulative.",
                  )}
                </p>
                <h3>
                  {t("実績・隠しスキル", "SECRET SKILLS")}　
                  {skillProgress(record.badges)}
                </h3>
                <p>
                  {t(
                    "次の営業に1つ装備。自動で発動します。もう一度押すと解除。",
                    "Equip one automatic skill for the next shift. Tap again to remove.",
                  )}
                </p>
                {secrets.map((skill, i) => {
                  const open = !!(record.badges & (1 << i)),
                    active = record.secret === skill.id;
                  return (
                    <button
                      className={css.secret}
                      key={skill.id}
                      disabled={!open}
                      aria-pressed={active}
                      onClick={() =>
                        save({
                          ...record,
                          secret: active ? undefined : skill.id,
                        })
                      }
                    >
                      <strong style={{ color: open ? skill.color : undefined }}>
                        {open ? "★" : "☆"} {skill.name[+en]}
                      </strong>
                      <span>
                        {active
                          ? t("装備中", "ON")
                          : open
                            ? t("装備", "EQUIP")
                            : badges[i][+en]}
                      </span>
                      <small>{skill.detail[+en]}</small>
                    </button>
                  );
                })}
                {(record.badges & 1) !== 0 ? (
                  <button
                    className={css.back}
                    onClick={() => setCostume(!costume)}
                  >
                    {costume
                      ? t("紺ジャケットに戻す", "Wear navy")
                      : t("スカジャンを着る", "Wear souvenir jacket")}
                  </button>
                ) : (
                  <p>
                    {t(
                      "100人撃破でスカジャン解禁",
                      "100 KO unlocks a souvenir jacket",
                    )}
                  </p>
                )}
                <p>
                  {t("延長営業の最長記録", "Best overtime")}　
                  {clock(record.overtimeBest ?? 0)}
                </p>
                <h3>
                  {t("裏メニュー図鑑", "Recipe book")}　·　
                  {activeRecipes.filter(({index}) => record.book & (1 << index)).length}/
                  {activeRecipes.length}
                </h3>
                {activeRecipes.map(({recipe: r, index: i}) => (
                  <p key={i}>
                    {record.book & (1 << i) ? "✦ " + r.name[+en] : "？？？"}
                    　·　
                    <SkillIcon id={r.base} /> {menu[r.base][+en]} ＋{" "}
                    <SkillIcon id={r.partner} /> {menu[r.partner][+en]}
                    {r.level > 1 && t("（両方Lv.2）", " (both Lv.2)")}
                    {!!(record.book & (1 << i)) && (
                      <>
                        <br />
                        {r.effect[+en]}
                      </>
                    )}
                  </p>
                ))}
                {unsaved && (
                  <p role="alert">
                    {t(
                      "この端末に保存できませんでした",
                      "Could not save on this device",
                    )}
                  </p>
                )}
              </article>
            </div>
            <div className={css.dock}>
                <button
                  className={css.back}
                  onClick={() => {
                    setRetryShop(false);
                    setShowEquipment(false);
                    setShop(false);
                    setPreviewBook(false);
                    setNewGuests(0);
                  }}
                >
                  {t("戻る", "BACK")}
                </button>
                {retryShop && <button className={css.start} onClick={()=>{setShop(false);setShowEquipment(false);start(true)}}>{t("再挑戦","Retry")}</button>}
            </div>
            </div>
          ) : selection === "stage" ? (
            <StageSelect
              en={en}
              unlocked={record.unlocked}
              bestKOs={record.bestKOs}
              selected={venue}
              chooseCrew={crewUnlocked}
              unlocks={unlockNames(releasedStages.indexOf(venue)+1,record,en)}
              tutorial={tutorial}
              setTutorial={setTutorial}
              hard={hard}
              onHard={setHard}
              onSelect={stage => {
                if (stage !== venue) setHard(false);
                setVenue(stage);
              }}
              onBack={() => setSelection("title")}
              onConfirm={() => crewUnlocked ? setSelection("crew") : start()}
            />
          ) : (
            <div className={choosing ? css.crewScreen : css.passThrough}>
            <div className={choosing ? css.selectCrew : css.copy}>
              {choosing ? (
                <>
                  <ScrollHint en={en} />
                  <h1>{t("キャラ選択", "SELECT CREW")}{hard && " · HARD"}</h1>
                  <div
                    className={css.roster}
                    onKeyDown={navigateCrew}
                    role="group"
                    aria-label={t("キャラ選択", "Character")}
                  >
                    {playableHeroes
                      .filter(id => available(id, record) || (crewUnlocked && recruitPrices[id]))
                      .map((id) => (
                        <button
                          key={id}
                          data-hero={id}
                          data-locked={!available(id, record) || undefined}
                          aria-pressed={hero === id}
                          autoFocus={hero === id}
                          onClick={() => {
                            setJoined(undefined);
                            setHero(id);
                            audio.current?.fx("xp");
                          }}
                        >
                          <i
                            aria-hidden="true"
                            ref={id === "kai" ? kaiRoster : undefined}
                            style={{
                              backgroundImage:
                                "url(/arcade/" +
                                (id === "manager"
                                  ? muneArt("mune-walk", muneLook)
                                  : id === "dj"
                                    ? "dj-floor"
                                    : "select-" +
                                      (id === "staff"
                                        ? look
                                        : id === "rio" && rioLook === "cap" ? "rio-cap" : id === "ten" && tenLook === "hoodie"
                                          ? "ten-hoodie"
                                          : id === "fuji" && shorts
                                          ? "fuji-shorts"
                                          : id)) +
                                ".webp)",
                            }}
                          >
                            {id === "kawa" && <span />}
                          </i>
                          {crewNames[id]}
                          {!available(id, record) && (
                            <span className={css.crewPrice}>
                              <svg aria-hidden="true" width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                                <path fillRule="evenodd" d="M2 5V1h1V0h4v1h1v4h2v7H0V5zm2 0h2V2H4zm0 2v3h2V7z"/>
                              </svg>
                              {recruitPrices[id]} TIPS
                            </span>
                          )}
                        </button>
                      ))}
                  </div>
                  <p>{traitDescription(crewNames[hero])}{!hirePrice && `　BEST KO ${record.bestKOs?.[venue]?.[hero] ?? 0}`}</p>
                  {[2,3].map(stage=>{
                    const names=unlockNames(stage,record,en);
                    return names && <div key={stage} className={css.unlockNotice}>
                      <strong>{labels[stage-1][+en]}{t("クリアで解放"," · Clear to unlock")}</strong> {names}
                    </div>
                  })}
                </>
              ) : (
                <>
                  <div className={css.tag}>BAR SURVIVAL</div>
                  <h1>
                    LAST
                    <br />
                    <em>CALL</em>
                  </h1>
                  <p>
                    {t(
                      "ボスを倒して10分間生き残れ。",
                      "Beat the boss before closing.",
                    )}
                    <br />
                    {t(
                      "酔っ払いの波を、ひとりでさばけ。",
                      "One bartender against the whole bar.",
                    )}
                  </p>
                </>
              )}
              {(choosing || staffPreview) &&
                hero === "staff" &&
                !daily &&
                (staffPreview || staffUnlocked(record)) && (
                  <div className={css.venues}>
                    <button
                      className={css.lookButton}
                      aria-haspopup="dialog"
                      onClick={() => fitting.current?.showModal()}
                    >
                      <i aria-hidden="true" />
                      {t("着替える", "Outfit")}　
                      {looks.find(([id]) => id === look)?.[en ? 2 : 1]} ▸
                    </button>
                    <button
                      aria-haspopup="dialog"
                      onClick={() => rescue.current?.showModal()}
                    >
                      {t("復活", "Revive")} ·{" "}
                      {!recovery
                        ? t("未解放", "Locked")
                        : recovery === "ramen"
                          ? t("ラーメン", "Ramen")
                          : t("仮眠", "Nap")}{" "}
                      ▸
                    </button>
                    <dialog
                      ref={rescue}
                      className={css.fitting}
                      aria-label={t("復活方法", "Recovery")}
                    >
                      <ScrollHint en={en} />
                      <header>
                        <span>
                          {t("一度だけ自動復活", "One automatic revive")}
                        </span>
                        <button
                          aria-label={t("閉じる", "Close")}
                          onClick={() => rescue.current?.close()}
                        >
                          ×
                        </button>
                      </header>
                      <div
                        style={{
                          gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                        }}
                      >
                        {(["ramen", "nap"] as const).map((id) => (
                          <button
                            key={id}
                            disabled={!openGoal(id)}
                            aria-pressed={recovery === id}
                            onClick={() => {
                              setRecovery(id);
                              rescue.current?.close();
                            }}
                          >
                            <i
                              aria-hidden="true"
                              style={{
                                backgroundImage:
                                  "url(/arcade/staff-revive.webp)",
                                backgroundSize: "400% 300%",
                                backgroundPosition:
                                  (id === "ramen" ? "33.333% " : "66.667% ") +
                                  looks.findIndex(([v]) => v === look) * 50 +
                                  "%",
                                maxWidth: 160,
                              }}
                            />
                            {id === "ramen"
                              ? t("〆のラーメン", "Last bowl")
                              : t("一杯飲んで仮眠", "Drink & nap")}
                            <br />
                            {!openGoal(id)
                              ? hint(id)
                              : id === "ramen"
                                ? t("HP 50%・無敵3秒", "50% HP · 3s safe")
                                : t("HP 80%・無敵1.2秒", "80% HP · 1.2s safe")}
                          </button>
                        ))}
                      </div>
                    </dialog>
                    <dialog
                      ref={fitting}
                      className={css.fitting}
                      aria-label={t("Meguの衣装", "Megu outfits")}
                    >
                      <ScrollHint en={en} />
                      <header>
                        <span>Megu / {t("衣装選択", "WARDROBE")}</span>
                        <button
                          aria-label={t("閉じる", "Close")}
                          onClick={() => fitting.current?.close()}
                        >
                          ×
                        </button>
                      </header>
                      <div>
                        {looks.map(([id, ja, english]) => (
                          <button
                            key={id}
                            disabled={!openGoal(id)}
                            aria-pressed={look === id}
                            onClick={() => {
                              setLook(id);
                              try {
                                localStorage.setItem(lookKey, id);
                              } catch {
                                // Keep the choice for this session.
                              }
                              fitting.current?.close();
                            }}
                          >
                            <i
                              aria-hidden="true"
                              style={{
                                backgroundImage: "url(/arcade/" + id + ".webp)",
                              }}
                            />
                            {t(ja, english)}
                            {id !== "staff-floor" && !openGoal(id) && (
                              <div>{hint(id)}</div>
                            )}
                          </button>
                        ))}
                      </div>
                    </dialog>
                  </div>
                )}
              {choosing && crewUnlocked && hero === "manager" && !daily && !staffPreview && (
                  <OutfitPicker
                    label={t("Muneの衣装", "Mune outfits")}
                    options={muneLooks}
                    selected={muneLook}
                    onSelect={setMuneLook}
                    storageKey={muneLookKey}
                    en={en}
                  />
                )}
              {choosing && hero === "rio" && !daily && (
                <OutfitPicker label={t("Rioの帽子", "Rio’s hat")} options={rioLooks} selected={rioLook} onSelect={setRioLook} storageKey={rioLookKey} en={en}/>
              )}
              {choosing && hero === "ten" && !daily && (
                <OutfitPicker
                  label={t("Tenの衣装", "Ten outfits")}
                  options={tenLooks}
                  selected={tenLook}
                  onSelect={setTenLook}
                  storageKey={tenLookKey}
                  en={en}
                />
              )}
              {choosing && hero === "fuji" && !daily && (
                <OutfitPicker
                  label={t("Fujiの衣装", "Fuji outfits")}
                  options={fujiLooks}
                  selected={shorts ? "shorts" : "jacket"}
                  onSelect={(id) => setShorts(id === "shorts")}
                  storageKey={fujiLookKey}
                  en={en}
                />
              )}
              {!choosing && (
                <>
                  <button
                    className={css.start}
                    onClick={() => {
                      if (demo() || staffPreview) start();
                      else setSelection("stage");
                    }}
                  >
                    <span aria-hidden="true">▶</span>　
                    {t("営業開始", "OPEN BAR")}
                  </button>
                  <small>
                    {t(
                      "ドラッグ / WASD / 矢印で移動　攻撃は自動",
                      "Drag / WASD / arrows to move · Auto fire",
                    )}
                  </small>
                </>
              )}
            </div>
              {choosing && (
                <div className={css.crewDock}>
                <div className={css.selectedStats} aria-live="polite">
                  {joined === hero && <span className={css.joined}>
                    <svg aria-hidden="true" viewBox="0 0 36 18" width="44" height="22" shapeRendering="crispEdges">
                      {[0, 1].map(i => <g key={i} transform={i ? "translate(36 0) scale(-1 1)" : undefined}>
                        <path fill="#fff8d7" fillRule="evenodd" d="M5 3h11v14H5v-3H1V6h4zm0 5H3v4h2z"/>
                        <path fill="#ffb739" d="M7 7h7v8H7z"/><path fill="white" d="M8 8h1v5H8zM7 1h6v3H7z"/>
                      </g>)}
                    </svg>
                    {t("仲間になった！", "Joined!")}
                  </span>}
                  <strong>{crewNames[hero]}</strong> ★ {menu[startingSkill[hero]][+en]}
                  {crewUnlocked && <small>{t("残高", "Balance")} {tipsLeft} TIPS</small>}
                  <small>HP {crew[hero].hp+rankHp(rank)}　{t("移動","SPD")} {crew[hero].speed}　{t("基礎攻撃","ATK")} {crew[hero].power}</small>
                </div>
                <div className={css.confirmCrew}>
                  <button onClick={() => setSelection("stage")}>
                    {t("戻る", "BACK")}
                  </button>
                  <button className={css.guideLink} aria-haspopup="dialog" onClick={() => setGuide(hero)}>{t("技図鑑", "SKILLS")}</button>
                  {hirePrice ? (
                    <button className={css.start} disabled={tipsLeft < hirePrice}
                      aria-haspopup="dialog" onClick={() => hireDialog.current?.showModal()}>
                      {tipsLeft < hirePrice
                        ? t(`あと${hirePrice - tipsLeft} TIPS`, `Need ${hirePrice - tipsLeft} more TIPS`)
                        : t(`${hirePrice} TIPSで仲間にする`, `Recruit · ${hirePrice} TIPS`)}
                    </button>
                  ) : <button className={css.start} onClick={() => start()}>
                    ▶ {crewNames[hero]}
                    {t("で開始", " · START")}
                  </button>}
                  {hirePrice && <dialog ref={hireDialog} className={css.leave} aria-labelledby="hire-title">
                    <h3 id="hire-title">{t(`${crewNames[hero]}を仲間にしますか？`, `Recruit ${crewNames[hero]}?`)}</h3>
                    <p>{tipsLeft} TIPS → {tipsLeft - hirePrice} TIPS</p>
                    <button className={css.guideLink} onClick={() => hireDialog.current?.close()}>{t("キャンセル", "Cancel")}</button>
                    <button className={css.start} onClick={() => {
                      hireDialog.current?.close();
                      save(recruit(record, hero));
                      if (available(hero, session.current)) {
                        setJoined(hero);
                        audio.current?.fx("cheers");
                      }
                    }}>{t(`${hirePrice} TIPSで仲間にする`, `Recruit · ${hirePrice} TIPS`)}</button>
                  </dialog>}
                </div>
                </div>
              )}
            </div>
          )}
          {!selecting && (
            <footer>
              {labels[releasedStages.indexOf(venue)][+en]} BEST KO {bestKO(record.bestKOs, venue)}　 /　 TIPS　
              {tipsLeft}　 /　 RANK　{rank}
            </footer>
          )}
        </section>
      ) : (
        <>
          <header className={css.hud}>
            <div>
              HP {hud.hp}
              {hud.canRevive && (
                <span style={{ color: "var(--mint)" }}> ♥</span>
              )}
              <i>
                <b style={{ width: (hud.hp / hud.max) * 100 + "%" }} />
              </i>
            </div>
            <strong>{hud.hard && <span className={css.hardBadge}>HARD</span>}{clock(hud.seconds)}</strong>
            <div>
              KO {hud.kills}{" "}
              <i>
                <b
                  style={{
                    background: "#ffbd3f",
                    width: (hud.fever ? hud.fever * 100 : hud.hype) + "%",
                  }}
                />
              </i>
            </div>
          </header>
          <canvas
            ref={board}
            className={css.board}
            aria-label="Last Call"
            onPointerDown={(e) => {
              if (!playing || stick.current) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              const r = e.currentTarget.getBoundingClientRect();
              stick.current = {
                id: e.pointerId,
                x: e.clientX - r.left,
                y: e.clientY - r.top,
                dx: 0,
                dy: 0,
              };
            }}
            onPointerMove={(e) => {
              const j = stick.current;
              if (j?.id !== e.pointerId) return;
              const r = e.currentTarget.getBoundingClientRect(),
                dx = e.clientX - r.left - j.x,
                dy = e.clientY - r.top - j.y;
              const len = Math.max(34, Math.hypot(dx, dy));
              j.dx = dx / len;
              j.dy = dy / len;
            }}
            onLostPointerCapture={(e) => {
              if (stick.current?.id === e.pointerId) stick.current = null;
            }}
          />
          {playing && hintText && <aside className={css.coach}>
            <span aria-live="polite">{hintText}</span>
            <button aria-label={t("遊び方を非表示","Dismiss tips")} onClick={()=>setCoaching(false)}>×</button>
          </aside>}
          <div className={css.xp}>
            LV {hud.level}
            {hud.drinks > 0 && <span>🍺×{hud.drinks}</span>}
            <i>
              <b style={{ background: "#44efdd", width: hud.xp * 100 + "%" }} />
            </i>
            <span>
              {hud.fever
                ? "FEVER!"
                : hud.chain > 1
                  ? hud.chain + " COMBO"
                  : "LAST CALL"}
            </span>
          </div>
          {mode === "loading" && <div className={css.overlay}>
            <article className={css.loading}>
              <label htmlFor="art-progress">{t("開店準備中", "Loading artwork")}　{progress}%</label>
              <progress id="art-progress" max={100} value={progress} />
              <button className={css.back} onClick={()=>{game.current=null;setMode("title")}}>{t("タイトルへ","Title")}</button>
            </article>
          </div>}
          {s && mode === "loot" && (
            <Treasure
              hero={s.hero}
              prizes={s.prizes}
              en={en}
              resume={resumeLoot}
              audio={getAudio}
            />
          )}
          {s && mode === "booking" && (
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-title"
              className={css.overlay}
            >
              <ScrollHint en={en} />
              <article className={css.booking}>
                <label>☎　INCOMING CALL</label>
                <h2 id="booking-title">
                  {en
                    ? "Room for " + s.offer + "?"
                    : "今から" + s.offer + "人、入れる？"}
                </h2>
                <p>
                  {en
                    ? "Get " +
                      s.offer +
                      " KOs in 20s for " +
                      (s.offer === 30 ? 7 : 10) +
                      " upgrades."
                    : "20秒で" +
                      s.offer +
                      "人撃破 → 宝箱で" +
                      (s.offer === 30 ? 7 : 10) +
                      "つ強化"}
                </p>
                <p>
                  {en
                    ? "Gather guests in the ring, then touch the bottle."
                    : "金の輪に客を集めて、ボトルに触れて抜栓！"}
                </p>
                <div>
                  <button onClick={() => answer(true)}>
                    1　{en ? "Come in!" : "入れる！"}
                  </button>
                  <button onClick={() => answer(false)}>
                    2　{en ? "Pass" : "断る"}
                  </button>
                </div>
              </article>
            </section>
          )}
          {s && menuOpen && (
            <section className={css.sheet} key={mode + (s.paths ? "-path" : "")} role="dialog" aria-modal="true" aria-labelledby="shift-title">
              <div className={css.overlay}>
              <ScrollHint en={en} />
              <article className={mode==="pause" ? css.pauseCard : undefined}>
                <label>LAST CALL　 /　 LV {s.level}</label>
                {unsaved && <p role="alert">{t("この端末に記録を保存できませんでした。","Progress could not be saved on this device.")}</p>}
                <h2 id="shift-title">
                  {mode === "pick"
                    ? s.paths
                      ? t(s.who + " の分岐進化", s.who + "’s evolution")
                      : s.choices.includes(diva) && !s.upgrades[diva]
                        ? "SHOW TIME!"
                        : "LEVEL UP!"
                    : mode === "pause"
                      ? "PAUSE"
                      : mode === "win"
                        ? "CLOSED!"
                        : "GAME OVER"}
                </h2>
                {(mode === "pick" || mode === "pause") && <Loadout s={s} en={en} />}
                {mode==="pick" && coaching && s.level===2 && !s.paths &&
                  <p className={css.lesson}>{t("宝石でレベルアップ！ 時間は止まっています。技を1つ選んで再開しよう。","Level up! The clock is paused. Pick one upgrade to continue.")}</p>}
                {mode==="lost" && firstLoss && <section className={css.lesson}>
                  <strong>{t("初営業おつかれさま！","First shift complete!")}　+{s.tips} TIPS</strong>
                  <p>{s.level===1?t("次は客を倒したら宝石に近づいて、最初のレベルアップを狙おう。","Move near the gems after a KO to reach level 2."):t("次はポーズ中の技図鑑で、手持ちの技と組み合わせられる技を探そう。","Pause and check the guide for combos with your current skills.")}</p>
                  {nextItem && <button className={css.guideLink} onClick={openEquipment}>{t(nextItem.ja,nextItem.en)} · {balance(record)>=nextItem.price?t("購入可能","Affordable"):t("あと","Need ")+(nextItem.price-balance(record))+" TIPS"} ▶</button>}
                </section>}
                {s.rioPath && <p>{s.rioPath.name[+en]}　{s.rioPath.effect[+en]}</p>}
                {s.nanaPath && <p>{s.nanaPath.name[+en]}　{s.nanaPath.effect[+en]}</p>}
                {s.chiPath && <p>{s.chiPath.name[+en]}　{s.chiPath.effect[+en]}</p>}
                {s.muraPath && <p>{s.muraPath.name[+en]}　{s.muraPath.effect[+en]}</p>}
                {s.pingPath && <p>{s.pingPath.name[+en]}　{s.pingPath.effect[+en]}</p>}
                {s.tomoPath && <p>{s.tomoPath.name[+en]}　{s.tomoPath.effect[+en]}</p>}
                {s.kaiPath && <p>{s.kaiPath.name[+en]}　{s.kaiPath.effect[+en]}</p>}
                {s.fujiPath && (
                  <p>
                    {s.fujiPath.name[+en]}　{s.fujiPath.effect[+en]}
                  </p>
                )}
                {s.munePath && (
                  <p>
                    {s.munePath.name[+en]}　
                    {s.munePath.key === "director"
                      ? t("直近の最多人数", "Last shot peak") +
                        " " +
                        s.bestShot +
                        "/5"
                      : s.munePath.key === "garage"
                        ? t("改造", "Mods") + " " + s.mods + "/3"
                        : ingredients
                            .map(
                              (id) =>
                                (s.upgrades[id] ? "✓ " : "○ ") + skillTitle(id, s.hero, en),
                            )
                            .join(" · ")}
                  </p>
                )}
                {s.kawaPath && (
                  <p>
                    {s.kawaPath.name[+en]}　
                    {s.kawaPath.key === "live"
                      ? t("観客", "Fans") +
                        " " +
                        s.fans +
                        "/8　+" +
                        s.liveTips +
                        " TIP"
                      : s.kawaPath.key === "sing"
                        ? s.karaokeScore + "/100"
                        : t("6連ステップ", "Six steps")}
                  </p>
                )}
                {s.asaPath && (
                  <p>
                    {s.asaPath.name[+en]}　
                    {s.asaPath.key === "rally"
                      ? t("ラリー", "Rally") + " " + s.rally + "/6"
                      : s.asaPath.key === "band"
                        ? t("重ね録り", "Layers") + " " + s.layers + "/3"
                        : t("仲間", "Allies") +
                          " " +
                          s.diners +
                          "/" +
                          (s.upgrades[s.asaPath.id] + 2)}
                  </p>
                )}
                {s.staffPath && (
                  <p>
                    {s.staffPath.name[+en]}　{s.staffPath.effect[+en]}
                  </p>
                )}
                {s.tenPath && (
                  <p>
                    {s.tenPath.name[+en]}　
                    {s.tenPath.key === "pack"
                      ? t("進化", "Evolved") + " " + s.evolved + "/6"
                      : s.tenPath.key === "party"
                        ? t("乾杯", "Rounds") + " " + s.rounds + "/3"
                        : t("扇の輪 4秒", "Fan ring 4s")}
                  </p>
                )}
                {mode === "pick" && s.paths ? (
                  <>
                    <p>
                      {t(
                        "分岐は今夜1つだけ。新たに覚える技は枠外です。続けて通常の強化も選べます。",
                        "Pick one path. A new path move takes no slot. Your regular level-up follows.",
                      )}
                    </p>
                    <div className={css.choices}>
                      {s.paths.map(({ key, id, name, effect }, i) => (
                        <button key={key} onClick={() => pick(id)}>
                          <span className={css.skillArt}>
                            <SkillIcon id={id} />
                          </span>
                          <strong>
                            {i + 1}. {name[+en]}
                          </strong>
                          <small>{effect[+en]}</small>
                          <small>
                            {skillTitle(id, s.hero, en)}{" "}
                            {s.upgrades[id] < caps[id] ? "+1" : "MAX"}
                          </small>
                        </button>
                      ))}
                    </div>
                  </>
                ) : mode === "pick" ? (
                  <>
                    {s.target &&
                      (remaining(s.target, s.upgrades, s.target.base) > 0 ||
                        remaining(s.target, s.upgrades, s.target.partner) >
                          0) && (
                        <div className={css.track}>
                          <strong>★ {s.target.name[+en]}</strong>
                          {[s.target.base, s.target.partner].map((id) => {
                            const r = s.target!;
                            const left = remaining(r, s.upgrades, id);
                            return (
                              <span key={id} data-done={!left}>
                                <SkillIcon id={id} /> {skillTitle(id, s.hero, en)}{" "}
                                {left
                                  ? Math.min(s.upgrades[id], r.level) +
                                    "/" +
                                    r.level
                                  : "✓"}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    <div className={css.choices}>
                      {s.choices.map((id, i) => {
                        const nextLevel =
                          s.upgrades[id] + (id === s.rareChoice ? 2 : 1);
                        const after = [...s.upgrades];
                        after[id] = nextLevel;
                        const frees = countSlots(after, combos, isPersonal, s.pathGift).fused > s.slots.fused;
                        const chain = isPersonal(id) && s.upgrades[id] < 2 && nextLevel >= 2 && !s.linkPower &&
                          s.upgrades.some((v, k) => k !== id && isPersonal(k) && v >= 2);
                        const delta = skillGrowth(id,s.upgrades[id],nextLevel,en);
                        const needed =
                          s.target && remaining(s.target, s.upgrades, id);
                        const complete = finishes(
                          s.upgrades,
                          id,
                          id === s.rareChoice ? 2 : 1,
                        );
                        return (
                          <button
                            key={id}
                            data-target={!!needed || undefined}
                            data-mix={complete.length > 0 || undefined}
                            onClick={() => pick(id)}
                            className={
                              id === s.rareChoice ? css.rare : undefined
                            }
                          >
                            {id === director ? (
                              <span
                                className={css.preview}
                                style={{
                                  background:
                                    "url(/arcade/costumes.webp) 100% 0 / 400% 200%",
                                }}
                              />
                            ) : id === diva || id === shirt ? (
                              <span
                                className={css.preview}
                                style={{
                                  backgroundImage:
                                    id === diva
                                      ? "url(/arcade/diva.webp)"
                                      : "url(/arcade/manager.webp)",
                                  backgroundPosition:
                                    id === diva
                                      ? "0 0"
                                      : s.upgrades[shirt]
                                        ? "0 100%"
                                        : "0 50%",
                                  backgroundSize:
                                    id === diva ? "400% 100%" : "400% 300%",
                                }}
                              />
                            ) : (
                              <span className={css.skillArt}>
                                <SkillIcon id={id} level={nextLevel} />
                              </span>
                            )}
                            <strong>
                              <em className={css.personal}>{id === mealId ? t("回復", "Heal") :
                                isPersonal(id) ? t("固有", "Personal") : t("共通", "Shared")}</em>
                              {needed ? "★ " : ""}
                              {i + 1}.{" "}
                              {id === shirt
                                ? s.upgrades[shirt]
                                  ? t("上裸になる", "Shirt off")
                                  : t("タンクトップ 66", "Tank top 66")
                                : skillTitle(id, s.hero, en)}{" "}
                              {id!==8 && (s.upgrades[id]?"Lv."+s.upgrades[id]+" → ":"NEW ")+"Lv."+nextLevel+(nextLevel===caps[id]?" MAX":"")}
                            </strong>
                            <small>
                              {s.staffPath?.key === "rush" &&
                              id === s.staffPath.id
                                ? t(
                                    "強化で銀玉の連鎖数アップ。確変中は2ヒットで再当選！",
                                    "Add more bounces. Win every 2 hits during rush.",
                                  )
                                : id === petToast
                                  ? t(
                                      `${toastDuration}秒ごとに${nextLevel}匹ずつおごって得意技を強化。覚醒中は全員に乾杯`,
                                      `Boost ${nextLevel} friend(s) every ${toastDuration}s. All join during awakening.`,
                                    )
                                  : id === plush
                                    ? companions
                                        .slice(s.upgrades[id], nextLevel)
                                        .map((pair) => pair[+en])
                                        .join(" ＋ ")
                                    : s.who === "Ten" && id === round
                                      ? t(
                                          "一杯ごとに攻撃力＋25%。Tenはふらつかない",
                                          "Gain 25% power per drink without staggering",
                                        )
                                      : s.who === "Chi" && id === 0 ? t("一度に飛ばす笑い声が1つ増える","Fire one more voice shot") : s.who === "Rio" && id === 0 ? t("一度に投げるピックが1枚増える","Throw an extra pick") : s.who === "Nana" && id === 0 ? t("一度に投げるレコードが1つ増える","Throw an extra record") : s.who === "Mura" && id === 0 ? t("一度に投げるワイングラスが1つ増える","Throw an extra wine glass") : s.who === "Ping" && id === 0 ? t("散弾をもう1発同時に撃つ","Fire one more spread") : s.who === "Kai" && id === 0 ? t("一度に投げるイカが1杯増える","Throw one more squid") : s.who === "Fuji" && id === 0
                                        ? t(
                                            "直球のバスケボールが1つ増える",
                                            "Throw one more basketball",
                                          )
                                        : s.who === "Ten" && id === 0
                                          ? t(
                                              "肉球を一度にもう1つ飛ばす",
                                              "Fire an extra paw print",
                                            )
                                          : s.who === "Tai" && id === 0
                                            ? t(
                                                "一度に投げるレコードが1枚増える",
                                                "Throw one more record per volley",
                                              )
                                            : s.who === "Asa" && id === 0
                                              ? t(
                                                  "一度に投げるSuzuの水割りが1杯増える",
                                                  "Throw one extra glass of Suzu",
                                                )
                                              : s.who === "Kawa" && id === 0
                                                ? t(
                                                    "ウィスキーか音符を一度にもう1つ放つ",
                                                    "One more whiskey or note per volley",
                                                  )
                                                : s.isStaff && id === 0
                                                  ? t(
                                                      "一度に配るジョッキが1杯増える",
                                                      "One more mug per throw",
                                                    )
                                                  : id === 3 &&
                                                      !s.isStaff &&
                                                      s.who !== "Mune"
                                                    ? t(
                                                        "通常攻撃が当たると周囲にもダメージ",
                                                        "Basic hits also damage nearby guests",
                                                      )
                                                    : s.isStaff && id === 3
                                                      ? t(
                                                          "ジョッキが割れて周囲にもダメージ",
                                                          "Add or expand splash damage",
                                                        )
                                                      : menu[id][en ? 3 : 2]}
                            </small>
                            {id===8 ? <b className={css.growth}>HP {s.hp} → {Math.min(s.maxHp,s.hp+35)}</b> :
                              delta && <b className={css.growth}>{t("基本値　","Base · ")}{delta}</b>}
                            {chain && <b className={css.recipe}>{t("固有追撃を解放", "Unlock skill chain")}</b>}
                            {frees && <b className={css.recipe}>{t("進化で1枠空く", "Frees one slot")}</b>}
                            {id === s.rareChoice && (
                              <b className={css.recipe}>
                                ✦ {t("レア強化  Lv.＋2", "RARE  LV. +2")}
                              </b>
                            )}
                            {complete.length > 0 ? (
                              <b className={css.mix}>
                                {complete.some((r) => r.level > 1)
                                  ? t("この一手で進化", "EVOLUTION")
                                  : t("この一手で完成", "MIX READY")}
                                　×
                                {complete.length}
                                {complete.map((r) => (
                                  <em key={r.name[1]}>
                                    {r.name[+en]} · {r.effect[+en]}
                                  </em>
                                ))}
                              </b>
                            ) : (
                              s.recipeBook
                                .filter(
                                  (r) =>
                                    (r.base === id || r.partner === id) &&
                                    s.upgrades[id] < r.level,
                                )
                                .map((r) => {
                                  const other =
                                    r.base === id ? r.partner : r.base;
                                  return (
                                    <b className={css.recipe} key={r.name[1]}>
                                      {r.level > 1
                                        ? t("両方Lv.", "Both Lv.") + r.level
                                        : ""}{" "}
                                      ＋{skillTitle(other, s.hero, en)} → {r.name[+en]}
                                    </b>
                                  );
                                })
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      className={css.redraw}
                      disabled={!s.canRedraw}
                      onClick={redraw}
                    >
                      ↻ {t("引き直す", "Redraw")}　× {s.redraws}　[R]
                    </button>
                  </>
                ) : (
                  <>
                    <p>
                      {clock(s.time)}　 /　 {s.kills} KO　 /　 {s.peak} COMBO
                    </p>
                    {mode === "pause" ? (
                      <>
                        <button className={css.guideLink} aria-pressed={lightMode} onClick={()=>{
                          lightRef.current = !lightMode;
                          setLightMode(!lightMode);
                        }}>{t("軽量表示","Light effects")}　{lightMode ? "ON" : "AUTO"}</button>
                        <details>
                          <summary>{t("表示設定", "Display settings")}</summary>
                          {(["shots", "feet"] as const).map(key => (
                            <button key={key} className={css.guideLink}
                              aria-pressed={rings[key]} onClick={() => toggleRing(key)}>
                              {key === "shots" ? t("敵弾の判定リング", "Enemy shot rings") : t("自キャラの足元リング", "Player ring")}
                             　{rings[key] ? "ON" : "OFF"}
                            </button>
                          ))}
                        </details>
                        <div className={css.shiftStats}>
                          <strong>{s.who}</strong>
                          <span>HP {s.hp} / {s.maxHp}</span>
                          <span>¥{s.revenue.toLocaleString("ja-JP")}</span>
                        </div>
                        {s.target && <div className={css.goal}>
                          <strong>★ {s.target.name[+en]}</strong>
                          {[s.target.base,s.target.partner].map(id=><span key={id}>
                            <SkillIcon id={id}/>{skillTitle(id, s.hero, en)}　{Math.min(s.upgrades[id],s.target!.level)}/{s.target!.level}
                          </span>)}
                        </div>}
                        <button className={css.guideLink} aria-haspopup="dialog" onClick={() => setGuide(s.hero)}>{t("技図鑑・組み合わせ", "Skills and combos")} ▶</button>
                        <details>
                          <summary>{t("キャラ特性・攻略のヒント","Character and tips")}</summary>
                        <p>
                          {s.who}　{traitDescription(s.who)}
                        </p>
                        <p>
                          {s.karaoke ? t(
                            "180人撃破ごとに40コンボ以上で、カラオケイベントが発生！",
                            "Reach a 40 combo after every 180 KOs for a karaoke event!",
                          ) : s.izakaya ? t(
                            "180人撃破ごとに40コンボ以上で、居酒屋イベントが発生！",
                            "Reach a 40 combo after every 180 KOs for an izakaya event!",
                          ) : t(
                            "180人撃破ごとに40コンボ以上で連携。3回目は全員集合！",
                            "Chain 40 hits after every 180 KOs. Every third assist brings the whole crew.",
                          )}
                        </p>
                        <p>
                          {t(
                            `コンボ中、ノーダメージで${sssTarget}人倒すとSSS。`,
                            `Reach SSS with ${sssTarget} KOs in one combo without taking damage.`,
                          )}
                          {!daily &&
                            !s.overtime &&
                            t(
                              `${cleanStart}人目から＋${cleanRate}円。150、300、500、1,000人で＋150、200、300、500円にアップ。`,
                              ` Earn ¥${cleanRate} from KO ${cleanStart}, then ¥150/200/300/500 at 150/300/500/1,000.`,
                            )}
                        </p>
                        {s.skill && (
                          <p style={{ color: s.skill.color }}>
                            ★ {s.skill.name[+en]} · {s.skill.detail[+en]}
                          </p>
                        )}
                        <p>
                          {t("40・75・120コンボで乾杯が連鎖。緑の宝石で強化。", "Chain cheers at 40, 75 and 120 hits. Collect gems.")}
                          {s.hero === "manager" && t("解放済みの監督は3分、女装は5分から。", " Unlocked looks: Director at 3 min, Showtime at 5 min.")}
                          {s.hasDjBooth && t("右上のDJサークルで全体攻撃。", " Enter the top-right DJ circle for a blast.")}
                        </p>
                        <p>
                          {t(
                            "移動中に攻撃範囲や飛び道具を紙一重でかわすと次は会心。",
                            "Graze a blast or projectile while moving for a critical hit.",
                          )}
                          {!daily &&
                            !s.overtime &&
                            t(
                              `6秒以内に続けると範囲攻撃は${grazeRate}〜50,000円、飛び道具は1,000〜10,000円。被弾でリセット。`,
                              ` Chain within 6s for ¥${grazeRate}–50,000 per blast or ¥1,000–10,000 per projectile. A hit resets the chain.`,
                            )}
                        </p>
                        {!daily && !s.overtime && (
                          <p>{t(
                            "固有客は3秒以内で3万円、ボスは5秒以内で10万円。金色の客は8秒で帰るのでお早めに！",
                            "Beat a special guest in 3s for ¥30,000 or a boss in 5s for ¥100,000. Golden guests leave after 8s!",
                          )}</p>
                        )}
                        </details>
                        <details>
                          <summary>{t("注文伝票・組み合わせの目標設定","Tickets and combo targets")}</summary>
                        <section className={css.book}>
                          <label>
                            {t(
                              "注文伝票 ／ 3種で自動発動",
                              "TICKETS / COLLECT THREE",
                            )}
                          </label>
                          {tickets.map((a) => (
                            <div key={a.name[1]}>
                              <span>
                                {a.ids.every((i) => s.upgrades[i]) ? "✓ " : ""}
                                {a.name[+en]} · {a.perk[+en]}
                              </span>
                              <small>
                                {a.ids
                                  .map(
                                    (i) =>
                                      (s.upgrades[i] ? "✓" : "") + skillTitle(i, s.hero, en),
                                  )
                                  .join(" + ")}
                              </small>
                            </div>
                          ))}
                        </section>
                        <section className={css.book}>
                          <label>
                            {t(
                              "裏メニュー　／　2つ揃うと自動発動",
                              "SECRET MENU　/　PAIR TO ACTIVATE",
                            )}
                          </label>
                          <small>
                            {t(
                              "★を付けると、必要な強化が選択画面で光ります。",
                              "Pin a recipe to highlight its ingredients at level up.",
                            )}
                          </small>
                          {s.recipeBook.map((r) => {
                            const { base, partner, name, effect, level } = r;
                            const done =
                              !remaining(r, s.upgrades, base) &&
                              !remaining(r, s.upgrades, partner);
                            return (
                              <div key={name[1]}>
                                {(!done || s.target === r) && (
                                  <button
                                    className={css.pin}
                                    aria-label={
                                      name[+en] +
                                      " " +
                                      t("を目標にする", "target")
                                    }
                                    aria-pressed={s.target === r}
                                    onClick={() => {
                                      const g = game.current;
                                      if (g) {
                                        g.track(r);
                                        show(summary(g));
                                      }
                                    }}
                                  >
                                    {s.target === r ? "★" : "☆"}
                                  </button>
                                )}
                                <span>
                                  {s.upgrades[base] >= level ? "✓ " : ""}
                                  <SkillIcon id={base} /> {skillTitle(base, s.hero, en)} ＋{" "}
                                  {s.upgrades[partner] >= level ? "✓ " : ""}
                                  <SkillIcon id={partner} />{" "}
                                  {skillTitle(partner, s.hero, en)}
                                  {level > 1 ? " (Lv." + level + " × 2)" : ""}
                                </span>
                                <strong
                                  className={done ? css.ready : undefined}
                                >
                                  {name[+en]}
                                </strong>
                                <small>{effect[+en]}</small>
                              </div>
                            );
                          })}
                          <small>
                            {t(
                              "中ボスを倒すと引き直しが1回増えます",
                              "Each elite KO earns one redraw",
                            )}
                          </small>
                        </section>
                        </details>
                      </>
                    ) : (
                      <>
                        {mode === "lost" && (
                          <figure className={css.afterShift}>
                            <div
                              className={css.dawn}
                              style={{
                                backgroundImage:
                                  s.who === "Chi" ? "url(/arcade/chi-scenes.webp)" : s.who === "Rio" ? "url(/arcade/rio-scenes.webp)" : s.who === "Nana" ? "url(/arcade/nana-scenes.webp)" : s.who === "Mura" ? "url(/arcade/mura-scenes.webp)" : s.who === "Ping" ? "url(/arcade/ping-scenes.webp)" : s.who === "Tomo" ? "url(/arcade/tomo-scenes.webp)" : s.who === "Kai" ? "url(/arcade/kai-scenes.webp)" : s.who === "Fuji"
                                    ? "url(/arcade/fuji-scenes.webp)"
                                    : s.who === "Ten"
                                      ? "url(/arcade/ten-scenes.webp)"
                                      : s.who === "Asa"
                                        ? "url(/arcade/asa-scenes.webp)"
                                        : s.who === "Kawa"
                                          ? "url(/arcade/kawa-scenes.webp)"
                                          : undefined,
                                backgroundPosition: "center " + s.loss[0] + "%",
                              }}
                            />
                            <figcaption>
                              {s.who}「{t(s.loss[1], s.loss[2])}」
                            </figcaption>
                          </figure>
                        )}
                        {mode === "win" && (
                          <section
                            className={css.closing}
                            aria-label={t("閉店後", "After hours")}
                          >
                            {s.ending.map(([speaker, ja, english], i) => (
                              <div key={i}>
                                <b style={{ color: voice[speaker] }}>
                                  {crewNames[speaker]}
                                </b>
                                <span>{en ? english : ja}</span>
                              </div>
                            ))}
                          </section>
                        )}
                        {mode === "lost" && !s.timedOut && s.lastDamage && (
                          <section className={css.lesson}>
                            <strong>{t("最後の一撃","Last hit")}　{s.lastDamage.name[+en]}　−{s.lastDamage.amount} HP</strong>
                            <p>{s.lastDamage.tip[+en]}</p>
                            {s.lastDamage.role !== undefined && !!((record.seen ?? 0) & (1 << s.lastDamage.role)) &&
                              <details><summary>{t("常連客図鑑を見る","View guest entry")}</summary>
                                <GuestSprite index={s.lastDamage.role} animated/>
                                <q>{profiles[s.lastDamage.role].quote[+en]}</q>
                                <p>{record.guestKOs[s.lastDamage.role]} KO</p>
                              </details>}

                          </section>
                        )}
                        {mode === "lost" && s.bossLeft > 0 && <p>{t("ボス残りHP","Boss HP left")}　{s.bossLeft}%</p>}
                        {s.timedOut && (
                          <p>
                            {t(
                              "時間切れ。閉店までにボスを倒そう。",
                              "Time up! Defeat the boss before closing.",
                            )}
                          </p>
                        )}
                        {mode==="lost" && !daily && !demo() && <div className={css.retryOptions}>
                          {crewUnlocked && <button className={css.back} onClick={()=>{game.current=null;setSelection("crew");setMode("title")}}>{t("キャラ変更","Change crew")}</button>}
                          <button className={css.back} onClick={openEquipment}>{t("装備変更","Equipment")}</button>
                        </div>}
                        {!!newGuests && (
                          <div className={css.unlocks}>
                            ★ {t("常連客図鑑に登録", "NEW REGULARS")} ★<br />
                            {roles
                              .filter((_, i) => newGuests & (1 << i))
                              .map((role) => role[+en])
                              .join(" / ")}
                          </div>
                        )}
                        {!!newSkills && (
                          <div className={css.unlocks}>
                            ★ {t("隠しスキル解放", "NEW SKILL")} ★<br />
                            {secrets
                              .filter((_, i) => newSkills & (1 << i))
                              .map((a) => a.name[+en])
                              .join(" / ")}
                            <br />
                            <small>
                              {t("店舗・図鑑で装備できます", "Equip in SHOP")}
                            </small>
                          </div>
                        )}
                        {rewards.length > 0 && (
                          <div className={css.unlocks}>
                            ★ {t("キャラ実績達成", "CREW UNLOCK")} ★<br />
                            {rewards
                              .map((id) => goals[id][en ? 5 : 4])
                              .join(" / ")}
                          </div>
                        )}
                        {!!earned && (
                          <div className={css.unlocks}>
                            ★ UNLOCKED ★<br />
                            {wardrobe
                              .filter((_, i) => earned & (1 << i))
                              .map((w) => w.name[+en])
                              .join(" / ")}
                          </div>
                        )}

                        <div className={css.receipt}>
                          {s.overtime
                            ? t(
                                "延長営業 · 売上集計済",
                                "ENDLESS · SALES CLOSED",
                              )
                            : "LAST CALL　/　¥" +
                              s.revenue.toLocaleString("ja-JP")}
                          <div>
                            <span>{s.who}</span>
                            {clock(s.overtime ? s.time - duration : s.time)}
                          </div>
                          <div>
                            <span>{t("来店客", "Guests")}</span>
                            {s.guests}
                          </div>
                          {!!s.events && (
                            <div>
                              <span>
                                {t("店内イベント達成", "Events cleared")}
                              </span>
                              {s.cleared}/{s.events}
                            </div>
                          )}
                          <div>
                            <span>{t("配ったショット", "Shots served")}</span>
                            {s.shots}
                          </div>
                          <div>
                            <span>{t("覚醒 / 連携", "Awaken / Team")}</span>
                            {s.awakenings} / {s.teams}
                          </div>
                          {s.overtime && (
                            <div>
                              <span>{t("延長記録", "Best overtime")}</span>
                              {clock(record.overtimeBest ?? 0)}
                            </div>
                          )}
                          {s.cleanBonus > 0 && (
                            <div>
                              <span>
                                {t(
                                  "うちノーダメージ加算",
                                  "No-hit bonus included",
                                )}
                              </span>
                              ¥{s.cleanBonus.toLocaleString("ja-JP")}
                            </div>
                          )}
                          {s.grazeBonus > 0 && (
                            <div>
                              <span>
                                {t("うち紙一重", "Graze bonus included")} ×{" "}
                                {s.grazes}
                              </span>
                              ¥{s.grazeBonus.toLocaleString("ja-JP")}
                            </div>
                          )}
                          {s.quickBonus > 0 && (
                            <div>
                              <span>{t("うち固有客・ボス撃破", "Special guests & bosses")}</span>
                              ¥{s.quickBonus.toLocaleString("ja-JP")}
                            </div>
                          )}
                          {s.luckyBonus > 0 && (
                            <div>
                              <span>{t("うち金色の客", "Golden guests")}</span>
                              ¥{s.luckyBonus.toLocaleString("ja-JP")}
                            </div>
                          )}
                          {s.vipBonus > 0 && (
                            <div>
                              <span>{t("うちVIP加算", "VIP included")}</span>¥
                              {s.vipBonus.toLocaleString("ja-JP")}
                            </div>
                          )}
                          {!s.overtime && (
                            <div>
                              <span>{t("累計売上", "TOTAL")}</span>¥
                              {record.revenue.toLocaleString("ja-JP")}
                            </div>
                          )}
                          <hr />
                          {s.rows.filter(row=>row.v>0).slice(0, 3).map(({ v, i }) => (
                            <div key={i}><span>{skillName(s,i,en)}</span>{Math.round(v)} DMG</div>
                          ))}
                          <details className={css.performance}>
                            <summary>{t("戦績と技の内訳","Battle report")}　▾</summary>
                            <div>{t("総ダメージ / 最大一撃","Total / Best hit")}<b>{Math.round(s.total)} / {Math.round(s.stats.biggest)}</b></div>
                            <div>{t("被弾 / 失ったHP","Hits taken / HP lost")}<b>{s.stats.hits} / {s.stats.lost}</b></div>
                            <div>{t("回復HP / 防いだ攻撃","Healing / Blocks")}<b>{s.stats.healed} / {s.stats.blocks}</b></div>
                            <div>{t("紙一重 / 固有客KO","Grazes / Unique KOs")}<b>{s.grazes} / {s.stats.specials}</b></div>
                            <div>{t("連携・セッション","Teams & sessions")}<b>{s.stats.teams}</b></div>
                            {s.stats.walls > 0 && <div>{t("和皿の棚を設置","Shelves placed")}<b>{s.stats.walls}</b></div>}
                            {s.stats.pours > 0 && <div>{t("コーヒー / 足止め","Coffee / Guests stopped")}<b>{s.stats.pours} / {s.stats.pausedGuests}</b></div>}
                            {s.stats.finisher >= 0 && <strong>★ {t("決め技","Finisher")}　{skillName(s,s.stats.finisher,en)}</strong>}
                            <hr/>
                            {s.rows.map(({v,i,hits,kos,uses})=>(
                              <section key={i}>
                                <div><strong>{skillName(s,i,en)}</strong><b>{Math.round(v)} DMG</b></div>
                                <meter min={0} max={s.total || 1} value={v} />
                                <div><span>{s.total ? Math.round(v*100/s.total) : 0}%</span>
                                  {uses > 0 && <span>{uses}{t("回発動"," uses")}</span>}
                                  <span>{hits} HIT</span><span>{kos} KO</span>
                                </div>
                              </section>
                            ))}
                          </details>
                          {s.gains
                            .filter((id) => !unlockedGoal(record.mastery, id))
                            .map((id) => (
                              <div key={id}>
                                <span>
                                  {goals[id][en ? 3 : 2]} +{s.earned[id]}
                                </span>
                                {record.mastery[id]} / {goals[id][1]}
                              </div>
                            ))}
                          <hr />+{s.tips} TIPS　·　RANK {rank}
                        </div>
                        <button
                          className={css.back}
                          onClick={() => saveSlip(s, en)}
                        >
                          {t("レシートを画像で保存", "Save receipt")}
                        </button>
                        {(suggestBackup || unsaved) && (
                          <button className={css.back} aria-haspopup="dialog" onClick={() => setBottle(true)}>
                            {t("キープボトルで記録を残す", "Back up this progress")}
                          </button>
                        )}
                        {run && <Ranking en={en} run={run} mixer={getAudio} />}
                        {mode === "win" &&
                          newStage === venues.indexOf("street") && (
                            <strong>
                              {t(
                                `${firstCrew.join("、")}が参戦！ キャラ選択でTIPSを使うと、さらに5人を仲間にできます`,
                                `${firstCrew.slice(0, -1).join(", ")} and ${firstCrew.at(-1)} unlocked! Recruit five more with TIPS in Select Crew.`,
                              )}
                            </strong>
                          )}
                        {mode === "win" &&
                          newStage === venues.indexOf("club") && (
                            <strong>{t("Kai参戦！ 次の営業からキャラ選択で選べます", "Kai unlocked! Pick him on your next shift.")}</strong>
                          )}
                        {mode === "win" &&
                          newStage === venues.indexOf("tour") && (
                            <>
                              <div className={css.tomoJoined} role="status">
                                <strong>{t("Tomo参戦！", "Tomo joins!")}</strong>
                                <span>{t("次の営業からキャラ選択で選べます", "Pick Tomo on your next shift.")}</span>
                              </div>
                            <strong>
                              {t(
                                "Tai参戦！ 営業開始後に選べます",
                                "Tai unlocked! Recruit five more with TIPS in Select Crew.",
                              )}
                            </strong>
                            </>
                          )}
                        {mode === "win" && newStage > 0 && releasedStages[newStage] && (
                          <button
                            className={css.start}
                            onClick={() => {
                              game.current = null;
                              setHard(false);
                              setVenue(releasedStages[newStage]);
                              setSelection("stage");
                              setMode("title");
                            }}
                          >
                            {t("解放！", "UNLOCKED!")} {labels[newStage][+en]} ▶
                          </button>
                        )}
                        {mode === "win" && (
                          <button
                            className={css.back}
                            onClick={() => {
                              const g = game.current!;
                              setRun(undefined);
                              setEarned(0);
                              setRewards([]);
                              setNewGuests(0);
                              setNewSkills(0);
                              g.extend();
                              ticket.current =
                                g.overtime && run ? run.ticket : null;

                              g.mode = "play";
                              setMode("play");
                            }}
                          >
                            {t("延長営業", "ENDLESS")}
                          </button>
                        )}
                        <button
                          className={css.back}
                          onClick={() => {
                            game.current = null;
                            setMode("title");
                            setShop(true);
                          }}
                        >
                          {t("店舗・図鑑", "SHOP")}
                        </button>
                      </>
                    )}
                  </>
                )}
              </article>
              </div>
              {mode !== "pick" && (
                <div className={css.dock}>
                  <button className={css.back} onClick={()=>{
                    if(mode==="pause") leaveDialog.current?.showModal();
                    else {game.current=null;setMode("title");}
                  }}>{t("タイトルへ","TITLE")}</button>
                  {mode==="pause" ? (
                    <button className={css.start} onClick={pause}>▶ {t("再開","RESUME")}</button>
                  ) : <button className={css.start} onClick={()=>start(true)}>{t("もう一度","RETRY")}</button>}
                </div>
              )}
              {mode==="pause" && (
                <dialog className={css.leave} ref={leaveDialog} aria-labelledby="leave-title">
                  <h3 id="leave-title">{t("営業を中断しますか？","Leave this shift?")}</h3>
                  <p>{t("今回の売上とTIPSは加算されず、途中から再開できません。","Sales and tips from this shift will be lost. You cannot resume later.")}</p>
                  <button className={css.guideLink} onClick={()=>leaveDialog.current?.close()}>{t("キャンセル","Cancel")}</button>
                  <button className={css.back} onClick={()=>{game.current=null;setMode("title")}}>{t("終了する","Leave")}</button>
                </dialog>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
}
