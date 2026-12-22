import { rioRiff, leadVoice } from "./rio";
import { danceStep, mixDeck } from "./nana";
import { rushNaoto, slamNaoto } from "./naoto";
import { laugh, shout } from "./chi";
import { vintageWine, cardamom } from "./mura";
import { rifle, couple } from "./ping";
import { quickSake, guitar } from "./tomoPlayer";
import { squidThrow, dollCase } from "./kaiPlayer";
import { ball, compile } from "./fuji";
import { tuna, dance } from "./ten";
import { vinyl, electric } from "./asa";
import { karaoke, stomp } from "./kawa";
import type { Shift, Point } from "./game";
import { riff, stir } from "./mune";
import { bike, shaker } from "./staff";
import { sway, bass } from "./djSkills";
import { projectile } from "./projectiles";

export const ultimates = [
  {
    base: riff,
    partner: stir,
    level: 2,
    name: ["ボトルストーム", "Bottle storm"],
    line: ["今夜は俺のおごりだ！", "Tonight’s on me!"],
    effect: [
      "超必殺技・ベースの拍に合わせて瓶の雨を降らせる",
      "Super · Rain bottles to the bass line",
    ],
  },
  {
    base: bike,
    partner: shaker,
    level: 2,
    name: ["乾杯ツーリング", "Shot riders"],
    line: ["てか、全員飲んでなくない？", "Hey, who’s skipping shots?"],
    effect: [
      "超必殺技・全員と乾杯して足止め。単車で突っ込む",
      "Super · Freeze the crowd with a toast, then ride through",
    ],
  },
  {
    base: sway,
    partner: bass,
    level: 2,
    name: ["フロアジャック", "Floor takeover"],
    line: ["ここから上げてくよー！", "Turn it up!"],
    effect: [
      "超必殺技・爆音で店中の客を横揺れさせる",
      "Super · Drop the bass and shake the whole room",
    ],
  },
  {
    base: karaoke,
    partner: stomp,
    level: 2,
    name: ["朝までリサイタル", "All-night recital"],
    line: ["もう一曲いくぞ！", "One more song!"],
    effect: [
      "超必殺技・足踏みに合わせて歌声を10連発",
      "Super · Ten room-filling vocal blasts",
    ],
  },
  {
    base: vinyl,
    partner: electric,
    level: 2,
    name: ["深夜の共作", "After-hours duet"],
    line: ["Kawa、そこハモって。", "Kawa, take the harmony."],
    effect: [
      "超必殺技・Kawaのアコギとエレキで交互に10連撃",
      "Super · Trade ten guitar riffs with Kawa",
    ],
  },
  {
    base: tuna,
    partner: dance,
    level: 2,
    name: ["ネギトロ魔法陣", "Tuna constellation"],
    line: ["小鉢、そこに置いといて！", "Put those bowls right there!"],
    effect: [
      "日本舞踊で小鉢をつなぎ、魔法陣から10連撃",
      "Dance among the bowls to cast ten magic pulses.",
    ],
  },
  {
    base: ball,
    partner: compile,
    level: 2,
    name: ["無限スリー", "Infinite threes"],
    line: ["このループ、止めなくていいよ。", "Let the loop run."],
    effect: [
      "自動照準で3Pシュートを10連発",
      "Ten auto-targeted three-pointers.",
    ],
  },
  {
    base: squidThrow, partner: dollCase, level: 2,
    name: ["ケース全開！", "Case wide open!"],
    line: ["全員、出番だよ。", "Everyone, you're up."],
    effect: ["5種類の人形を2周、計10体で連続攻撃", "Send five dolls in two waves of leaping attacks."],
  },
  {
    base: quickSake, partner: guitar, level: 2,
    name: ["ラストソング", "Last song"],
    line: ["もう一曲だけ！", "One more song!"],
    effect: ["弾き語りで周囲に音波を10連発", "Strum ten waves of sound around you."],
  },
  {
    base: rifle, partner: couple, level: 2,
    name: ["夫婦の十連奏", "Duet in ten"],
    line: ["Asa、私の合図で！", "Asa, on my mark!"],
    effect: ["Asaのビートに合わせて標的の周囲を10連射", "Ten area shots in time with Asa’s beat."],
  },
  {
    base: vintageWine, partner: cardamom, level: 2,
    name: ["朝までノンストップ", "Till sunrise"],
    line: ["ラスト一杯、あと十回な！", "Ten more last rounds!"],
    effect: ["高速おかわりで敵の周囲に10連続の乾杯攻撃", "Ten rapid toasts hit groups of guests."],
  },
  {
    base: danceStep, partner: mixDeck, level: 2,
    name: ["朝まで踊ろう", "Dance till dawn"],
    line: ["まだまだ踊れるよ！", "Keep those feet moving!"],
    effect: ["フロアと客席に交互に響く10連ビート", "Ten beats alternate between Nana and the crowd."],
  },
  {
    base: rioRiff, partner: leadVoice, level: 2,
    name: ["最後の一曲、もう一回", "One more last song"],
    line: ["一緒に歌って！", "Sing it with me!"],
    effect: ["ギターと歌声が交互に響く10連撃", "Ten alternating guitar and vocal blasts."],
  },
  {
    base: laugh, partner: shout, level: 2,
    name: ["記憶にない十連発", "Ten missing beats"],
    line: ["誰がそんなこと言ったの？", "I said what?"],
    effect: ["客席に怒涛の10連撃", "Ten shockwaves through the crowd."],
  },
  {
    base: rushNaoto, partner: slamNaoto, level: 2,
    name: ["大地を揺らす十番勝負", "Ten seismic slams"],
    line: ["踏ん張れよ！", "Brace yourself!"],
    effect: ["地面を叩いて周囲に10連撃", "Ten ground pounds hit nearby enemies."],
  },
] as const;
export function superRecipe(g: Shift) {
  return ultimates[
    g.isNaoto ? 14 : g.isChi ? 13 : g.isRio ? 12 : g.isNana ? 11 : g.isMura ? 10 : g.isPing ? 9 : g.isTomo ? 8 : g.isKai ? 7 : g.isFuji
      ? 6
      : g.isTen
        ? 5
        : g.isAsa
          ? 4
          : g.isKawa
            ? 3
            : g.isStaff
              ? 1
              : g.isDj
                ? 2
                : 0
  ];
}
export class Ultimate {
  unlocked = false;
  started = -Infinity;
  beat = -1;
  targets: Point[] = [];
  age(t: number) {
    return t - this.started;
  }
  live(t: number) {
    return this.age(t) < 6;
  }
  ready(g: Shift) {
    const r = superRecipe(g);
    return g.upgrades[r.base] >= r.level && g.upgrades[r.partner] >= r.level;
  }
  begin(g: Shift) {
    this.started = g.time;
    this.beat = -1;
    this.targets = [];
    if (g.isStaff) g.staff.rideEnd = g.time;
  }
  tick(g: Shift, source: number) {
    const t = g.time,
      beat = Math.floor((this.age(t) - 1) * 2);
    if (beat <= this.beat || beat >= 10) return;
    this.beat = beat;
    if (g.isNaoto) { g.naoto.beat(g, source); return; }
    if (g.isChi) { g.chi.beat(g, source, true); return; }
    if (g.isRio) { g.rio.beat(g, source, true); return; }
    if (g.isNana) { g.nana.beat(g, source, true); return; }
    if (g.isMura) { g.mura.toast(g, source, true); return; }
    if (g.isPing) { g.ping.salvo(g, source, true); return; }
    if (g.isTomo) { g.tomoPlayer.play(g, source, 3); return; }
    if (g.isKai) { g.kaiPlayer.summon(g,source,3); return; }
    if (g.isFuji) {
      g.fuji.superShot(g, source, beat);
      return;
    }
    if (g.isTen) {
      g.ten.magic(g, source, beat);
      return;
    }
    if (g.isAsa) {
      g.asa.duet(g, source, beat);
      return;
    }
    if (g.isKawa) {
      g.kawa.roar(g, source, true);
      return;
    }
    if (g.isStaff) {
      if (beat === 2) {
        const a = g.staff;
        a.rideStart = t;
        a.rideEnd = this.started + 6;
        a.nextRide = t + 10;
        a.bumped.clear();
        g.sound("engine");
      }
      if (beat === 0 || beat === 2 || beat === 6) {
        g.sound("glass");
        for (const a of g.guests) {
          if (a.hp <= 0) continue;
          if (a.kind !== 4)
            a.dazed = Math.max(a.dazed, beat === 0 ? 1.4 : 0.55);
          g.drinks.glasses.push({ x: a.x, y: a.y, age: 0 });
          g.spotlight.shots++;
          if (beat) g.damage(a, g.power * 3, source);
        }
      }
    } else if (g.isDj) {
      const drop = beat === 0 || beat === 8;
      if (drop) g.sound("bass");
      g.fx(g.p, drop ? 330 : 170, beat % 2 ? "#ff48b1" : "#5dfada", "", 0.46);
      for (const a of g.guests) {
        if (a.hp <= 0) continue;
        if (a.kind !== 4) a.dazed = Math.max(a.dazed, 0.3);
        g.damage(a, g.power * (drop ? 2 : 0.55), source);
      }
    } else {
      // Each target has a half-beat warning. Overlapping bottles hit a guest only once per beat.
      if (this.targets.length) {
        for (const p of this.targets) g.fx(p, 64, "#ffd96b", "", 0.28);
        for (const a of g.guests)
          if (
            a.hp > 0 &&
            this.targets.some(
              (p) => (p.x - a.x) ** 2 + (p.y - a.y) ** 2 <= (64 + a.r) ** 2,
            )
          )
            g.damage(a, g.power * 1.35, source);
      }
      this.targets = [];
      if (beat < 9 && g.guests.length) {
        const n = g.guests.length;
        for (let i = 0; i < n && this.targets.length < 7; i++) {
          const a = g.guests[(beat * 7 + i) % n];
          if (a.hp > 0) this.targets.push({ x: a.x, y: a.y });
        }
      }
    }
  }
}
export function drawSuper(
  c: CanvasRenderingContext2D,
  g: Shift,
  props: HTMLImageElement,
  reduce: boolean,
) {
  const u = g.spotlight.superMove,
    age = u.age(g.time);
  if (g.isNaoto || g.isChi || g.isRio || g.isNana || g.isMura || g.isPing || g.isTomo || g.isKai || g.isFuji || g.isTen || g.isAsa || g.isKawa || age >= 6 || age < 1) return;
  const phase = ((age - 1) * 2) % 1;
  c.save();
  if (g.isStaff) {
    if (age < 2)
      projectile(
        c,
        props,
        "shot",
        reduce ? 64 : 64 + Math.round(12 * phase),
        g.p.x,
        g.p.y - 70,
      );
    else if (!reduce) {
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? "#ff7b39" : "#fff5a8";
        c.fillRect(
          g.p.x - g.face * (45 + ((i * 17 + age * 220) % 90)),
          g.p.y + 3 * i,
          -g.face * (8 + i * 2),
          2,
        );
      }
    }
  } else if (g.isDj) {
    for (const side of [-1, 1])
      for (let i = 0; i < 12; i++) {
        const h = reduce
          ? 10
          : Math.round(
              ((1 - phase) * 34 * (1 + Math.sin(i * 2 + u.beat))) / 2,
            ) + 4;
        c.fillStyle = i % 2 ? "#ff58ac" : "#48f8ef";
        c.fillRect(g.p.x + side * (35 + i * 6), g.p.y + 19 - h, 4, h);
      }
  } else
    for (const p of u.targets) {
      c.fillStyle = "#562056aa";
      c.fillRect(p.x - 13, p.y - 2, 26, 4);
      c.fillStyle = "#fff198";
      c.fillRect(p.x - 10, p.y - 1, 20, 2);
      c.save();
      c.translate(p.x, p.y - (reduce ? 20 : 144 * (1 - phase ** 2)));
      if (!reduce) c.rotate(phase * 6.28);
      projectile(c, props, "cascade", 42);
      c.restore();
    }
  c.restore();
}
