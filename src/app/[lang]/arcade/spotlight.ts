import { KaraokeEvents } from "./karaokeEvents";
import { IzakayaEvents } from "./izakayaEvents";
import { Relay, type Team } from "./relay";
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
  ["イエガー飲み放題", "Open Jäger bar"],
  ["ゲリラライブ", "Pop-up gig"],
  ["強制乾杯", "Mandatory toast"],
  ["本日閉店", "LAST CALL"],
] as const;
export const lines = [
  ["今の、誰の分だっけ？", "Whose drink was that?"],
  ["全員、グラス持った？", "Glasses up!"],
  ["昔の俺を知らねぇだろ？", "You should’ve seen me back then!"],
  ["Megu、全員に一杯！", "Megu, serve the house!"],
  ["Tai、俺に合わせろ！", "Tai, follow my lead!"],
  ["Megu「一杯だけ！」 Tai「水で！」", "Just one, Tai!  /  Water!"],
  ["これでラスト！", "Last round!"],
] as const;

export class Spotlight {
  karaoke = new KaraokeEvents();
  izakaya = new IzakayaEvents();
  relay = new Relay();
  superMove = new Ultimate();
  charge = 0;
  until = 0;
  rest = 0;
  next = 0;
  count = 0;
  team = 0;
  firstSuper = false;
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
      if (g.isNaoto) g.night.announce(g, ["……もう一杯。","One more…"]);
      else if (g.isChi) g.night.announce(g, ["……記憶がない。","I remember nothing."]);
      else if (g.isRio) g.night.announce(g, ["……床、揺れてない？", "Is the floor moving?"]);
      else if (g.isNana) g.night.announce(g, ["次の曲、何にする？", "What’s next?"]);
      else if (g.isMura) g.night.announce(g, ["もう終わりなん？", "We’re done already?"]);
      else if (g.isPing) g.night.announce(g, ["ちゃんといただきます。", "Nothing goes to waste."]);
      else if (g.isTomo) g.night.announce(g, ["次、誰が歌う？", "Who’s next?"]);
      else if (g.isKai) g.night.announce(g, ["はい、お待ち。","Order up!"]);
      else if (g.isFuji) g.night.announce(g, ["今の入った？", "Did that go in?"]);
      else if (g.isTen) g.night.announce(g, ["で、次は？", "Another round?"]);
      else if (g.isAsa) g.night.announce(g, ["……見えた。", "Clear now."]);
      else if (hero === 0) g.encore.sway = t + 1.6;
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
      !this.relay.live(t) &&
      this.charge >= 100 &&
      (!g.isFuji || (!g.fuji.scene && !g.fuji.wantsTrip(g))) &&
      !g.mura.flight && !g.mura.service && t >= g.mura.lostUntil &&
      t >= this.rest &&
      (!move.unlocked || t >= g.encore.until) &&
      t > this.cutUntil &&
      g.guests.some((a) => a.hp > 0)
    ) {
      if (g.isTomo) g.tomoPlayer.lostAt = t;
      this.charge = 0;
      this.until = t + 6;
      this.count++;
      this.next = t;
      g.cast(spotlightSource);
      this.firstSuper = move.unlocked && move.started === -Infinity;
      if (move.unlocked) move.begin(g);
      this.play(g, hero);
      if (g.isAsa) g.asa.glare(g);
    }
    if (move.live(t)) move.tick(g, spotlightSource);
    else if (this.active && t >= this.next) {
      this.next = t + (hero === 2 ? 0.625 : 1);
      if (g.isNaoto) g.naoto.beat(g, spotlightSource);
      else if (g.isChi) g.chi.beat(g, spotlightSource);
      else if (g.isRio) g.rio.beat(g, spotlightSource);
      else if (g.isNana) g.nana.beat(g, spotlightSource);
      else if (g.isMura) g.mura.toast(g, spotlightSource);
      else if (g.isPing) g.ping.salvo(g, spotlightSource);
      else if (g.isTomo) g.tomoPlayer.play(g, spotlightSource, 2);
      else if (g.isKai) g.kaiPlayer.summon(g,spotlightSource,2);
      else if (g.isFuji) g.fuji.superShot(g, spotlightSource, 0);
      else if (g.isTen)
        g.floor.burst(g, g.p, 138, 1.25, "♥", "#ff98c0", spotlightSource);
      else if (g.isAsa) g.fx(g.p, 52, "#6cefff", "", 0.22);
      else if (g.isKawa) g.kawa.roar(g, spotlightSource);
      else if (hero === 0) this.burst(g, 10, spotlightSource);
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
      !(g.izakaya && this.izakaya.waitingForHeavyweight(g)) &&
      g.chain >= 40 &&
      g.guests.some((a) => a.hp > 0) &&
      this.team < Math.floor(g.kills / 180)
    ) {
      const id: Team =
        this.team % 3 === 2
          ? 6
          : (
              [
                [3, 4],
                [5, 3],
                [4, 5],
              ] as const
            )[hero][this.team % 3];
      this.team++;
      g.report.teams++;
      g.cast(spotlightSource+1);
      this.nextTeam = t + 30;
      if (g.izakaya || g.floor.club) {
        this.cue = -1;
        this.cutUntil = t + 1.6;
        g.hurt = Math.max(g.hurt, 1.6);
        if (g.floor.club) this.karaoke.begin(g);
        else this.izakaya.begin(g);
      } else {
        this.play(g, id);
        this.relay.begin(g, id);
      }
    }
    if (g.floor.club) this.karaoke.tick(g, spotlightSource + 1);
    else if (g.izakaya) this.izakaya.tick(g, spotlightSource + 1);
    else this.relay.tick(g, spotlightSource + 1);
    if (
      g.staff.riding &&
      u[bike] >= 2 &&
      u[toast] >= 2 &&
      t >= this.nextSpray
    ) {
      g.cast(spotlightSource + 2);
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
      g.cast(spotlightSource + 2);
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
  teamArt: HTMLImageElement,
  vw: number,
  vh: number,
  en: boolean,
  reduce: boolean,
  text: (str: string, x: number, y: number, col: string, size?: number) => void,
  wardrobe?: HTMLImageElement,
) {
  const s = g.spotlight,
    hero = g.isStaff ? 1 : g.isDj ? 2 : 0;
  const ultimate = s.superMove.live(g.time) ? superRecipe(g) : null;
  const color = ["#ffbd52", "#5dfada", "#ff68ad"][hero];
  const pct = s.active ? (s.until - g.time) / 6 : s.charge / 100;
  // The last row follows three knits × four expressions × eight poses.
  if (wardrobe) {
    c.fillStyle = s.active ? "#ffcf52" : "#ffa3cd";
    c.fillRect(117, vh - 45, 38, 38);
    c.drawImage(
      wardrobe,
      g.ten.expression(g) * 96,
      2304,
      96,
      96,
      119,
      vh - 43,
      34,
      34,
    );
  }
  if (!g.floor.vibes) {
    c.fillStyle = "#1c102afa";
    c.fillRect(9, vh - 37, 108, 28);
    text(
      s.active
        ? (ultimate?.name ??
            (g.isNaoto ? ["暴走！","Rampage!"] : g.isChi ? ["記憶なし！","Blackout!"] : g.isRio ? ["合唱！", "Sing!"] : g.isNana ? ["踊ろう！", "Dance!"] : g.isMura ? ["もう一杯！", "Refill!"] : g.isPing ? ["狩猟解禁", "Open season"] : g.isTomo ? ["弾き語り", "Acoustic solo"] : g.isKai ? ["人形行進","Doll parade"] : g.isFuji
              ? ["絶好調", "On fire"]
              : g.isTen
                ? ["酒豪覚醒", "Awake!"]
                : g.isAsa
                  ? ["静かな怒り", "Fury"]
                  : g.isKawa
                    ? ["酔っ払い", "Tipsy"]
                    : labels[hero]))[+en]
        : s.superMove.unlocked
          ? "SUPER " + Math.floor(pct * 100) + "%"
          : [
              g.isTen
                ? ["酔い度", "Tipsy"]
                : g.isAsa
                  ? ["曇り", "Fog"]
                  : ["酔い度", "Spirit"],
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
  const team = s.cue >= 3;
  const width = Math.min(
      vw * 0.88,
      team ? Math.min(vh * 0.82, s.cue === 6 ? 460 : 400) : 360,
    ),
    height = width / (team ? 4 : 4.5);
  const x = (vw - width) / 2,
    y = vh * 0.19;
  c.save();
  if (!reduce) c.translate(Math.max(0, s.cutUntil - g.time - 1) * vw * 4, 0);
  c.fillStyle = "#110824";
  c.fillRect(x - 2, y - 3, width + 4, height + 29);
  if (s.firstSuper && ultimate && !team) {
    c.strokeStyle = "#ffce42";
    c.lineWidth = 3;
    c.strokeRect(x - 2, y - 3, width + 4, height + 29);
    text("★ FIRST COMBO ★", vw/2, y-10, "#ffce42", 13);
  }
  if (team) {
    const row = s.cue - 3;
    const beats = s.relay.beats(g.time);
    // Megu and Tai enter from the wings. Mune locks the center on beat two.
    if (s.cue === 6 && !reduce && beats < 1) {
      for (const [left, right, delay] of [
        [0, 208, 0],
        [425, 640, 0.5],
      ]) {
        if (beats < delay) continue;
        const w = ((right - left) * width) / 640;
        const top = y + height * Math.max(0, 1 - (beats - delay) * 5);
        const h = y + height - top;
        if (h > 0)
          c.drawImage(
            teamArt,
            left,
            482,
            right - left,
            (156 * h) / height,
            x + (left * width) / 640,
            top,
            w,
            h,
          );
      }
    } else
      c.drawImage(teamArt, 0, row * 160 + 2, 640, 156, x, y, width, height);
    const stripe = ["#ffb832", "#4bffde", "#ff52af", "#ffcf52"][row];
    c.fillStyle = stripe;
    c.fillRect(x, y - 3, width, 3);
    c.fillRect(x, y + height + 24, width, 3);
    if (!reduce) {
      const pulse = (1 - (beats % 1)) ** 2;
      for (let i = 0; i < 32; i++) {
        const h = Math.round(
          pulse * (3 + 6 * Math.sin(i * 2.7 + Math.floor(beats)) ** 2),
        );
        c.fillStyle = i % 3 ? stripe : "#fff";
        c.fillRect(x + (i * width) / 32, y + height + 27, width / 32 - 2, h);
      }
    }
    text(s.cue === 6 ? "★ ALL CREW ★" : "★ DUO ★", vw / 2, y - 8, stripe, 14);
  } else if (wardrobe && !reduce && s.cutUntil - g.time > 0.69) {
    const eyes = s.cutUntil - g.time > 0.91 ? 2 : 3;
    c.drawImage(wardrobe, eyes * 96, 2304 + 29, 96, 22, x, y, width, height);
  } else {
    c.drawImage(
      art,
      0,
      (g.isTen
        ? Number(!!ultimate)
        : g.isNaoto || g.isChi || g.isRio || g.isNana || g.isMura || g.isPing || g.isTomo || g.isKai || g.isFuji || g.isAsa || g.isKawa
          ? 1
          : s.cue) * 204,
      612,
      204,
      x,
      y,
      width,
      height,
    );
  }
  if (ultimate) {
    c.fillStyle = color;
    c.fillRect(x, y - 3, width, 3);
    c.fillRect(x, y + height + 24, width, 3);
    text("★ SUPER ★", vw / 2, y - 10, color, 15);
  }
  text(
    (ultimate?.name ??
      (g.isNaoto && !team ? ["巨漢暴走","Rampage"] : g.isChi && !team ? ["記憶なし","Blackout"] : g.isRio && !team ? ["フロアライブ","Floor show"] : g.isNana && !team ? ["DJ Nana","DJ Nana"] : g.isMura && !team ? ["おかわりや！","Another round!"] : g.isPing && !team ? ["狩猟解禁","Open season"] : g.isTomo && !team ? ["弾き語り","Acoustic solo"] : g.isKai && !team ? ["人形行進", "Doll parade"] : g.isFuji && !team
        ? ["絶好調", "On fire"]
        : g.isTen && !team
          ? ["底なしのTen", "Bottomless Ten"]
          : g.isAsa && !team
            ? ["静かな怒り", "Quiet fury"]
            : g.isKawa && !team
              ? ["豹変", "Short fuse"]
              : labels[s.cue]))[+en],
    vw / 2,
    y + height - 4,
    "#ffdf8b",
    19,
  );
  text(
    (ultimate?.line ??
      (g.isNaoto && !team ? ["俺がNaotoだ！","I’m Naoto!"] : g.isChi && !team ? ["ふざっけんなよ！","Back off!"] : g.isRio && !team ? ["マイク、そっちに向けるよ！","Your turn to sing!"] : g.isNana && !team ? ["みんなの分も私につけて！","Put it all on my tab!"] : g.isMura && !team ? ["誰が帰る言うたん？","Who said we’re leaving?"] : g.isPing && !team ? ["そこ、見えてるよ。","I see you."] : g.isTomo && !team ? ["まず飲もー！","First round!"] : g.isKai && !team ? ["出ておいで。", "Come on out."] : g.isFuji && !team
        ? ["もう一本！", "One more!"]
        : g.isTen && !team
          ? ["まだ一軒目だよ？", "This is only our first stop!"]
          : g.isAsa && !team
            ? ["……メガネ、曇った。", "…My lenses fogged up."]
            : g.isKawa && !team
              ? g.kawa.line
              : lines[s.cue]))[+en],
    vw / 2,
    y + height + 17,
    "#fff",
    13,
  );
  c.restore();
}
