import type { Guest, Point, Shift } from "./game";
import { fanCircle, tunaCircle } from "./tenCircles";
import { projectile } from "./projectiles";
import { vinyl, asaMenu } from "./asa";
import { men } from "./kawa";
import { clamp, W, H } from "./field";

// Match Megu's visible idle height (~69px) and foot line (+24px).
const standingSize = 75;
const standingY = -10.5;
const spriteScale = standingSize / 96;
// The wardrobe mixes 96px portraits and dance art with Megu-sized action sprites.
const actionSize = 64;
const actionScale = standingSize / actionSize;
const gripX = 43;
const gripY = 20;

// Wrist coordinates in 96px display space. Mune keeps his equipped outfit;
// the other five use native-size frames packed at 128px intervals.
export const dragCrew = [
  { name: "Mune", x: 26, y: 45, size: 96, cue: "POWER" },
  { name: "Megu", x: 35, y: 44, size: 64, cue: "TIP" },
  { name: "Kawa", x: 16, y: 35, size: 96, cue: "LIVE" },
  { name: "Asa", x: 35, y: 34, size: 96, cue: "STOP" },
  { name: "Tai", x: 32, y: 50, size: 128, cue: "FIRE" },
  { name: "Fuji", x: 25, y: 43, size: 96, cue: "3P" },
] as const;

export const plush = vinyl + asaMenu.length,
  kleiner = plush + 1,
  duel = plush + 2,
  tuna = plush + 3,
  dance = plush + 4,
  dream = plush + 5,
  drag = plush + 6,
  iqos = plush + 7,
  thumb = plush + 8,
  petToast = plush + 9;
export const tenPaths = [
  {
    key: "pack",
    id: petToast,
    name: ["動物召喚", "Summoner"],
    effect: [
      "各2杯で進化。6匹揃うと百鬼夜行！以降は覚醒のたびに再演",
      "Two drinks evolve each friend. Evolve all six for a parade, repeated on awakening.",
    ],
    skills: [plush, petToast],
  },
  {
    key: "party",
    id: kleiner,
    name: ["酒豪", "Party queen"],
    effect: [
      "クライナー・イエガー・連れ帰りを計3回使うたびに全方向へ10連投",
      "Every third mini, duel or home trip flings ten extra bottles in all directions.",
    ],
    skills: [duel, drag, kleiner],
  },
  {
    key: "fan",
    id: dance,
    name: ["日本舞踊", "Fan dancer"],
    effect: [
      "舞い始めた場所に扇の輪を残す。移動しても4秒間攻撃が続く",
      "Leave a fan ring where your dance begins. It hits for 4s as you move.",
    ],
    skills: [dance, tuna],
  },
] as const;
export const toastDuration = 6;
export const companions = [
  ["ネコが飛びかかる", "Cat pounce"],
  ["クマが周囲をひるませる", "Bear stuns nearby guests"],
  ["ユニコーンが覚醒を早める", "Unicorn charges your gauge"],
  ["ウサギが遠くの客へ跳び込む", "Rabbit leaps at distant guests"],
  [
    "パンダが足元を叩いて周囲を止める",
    "Panda slams the ground to stun a crowd",
  ],
  ["キツネの狐火が最大3体に連鎖", "Foxfire chains through up to three guests"],
] as const;
export const tenMenu = [
  [
    "服から飛び出せ！",
    "Off the sweater",
    "着替えるたびに動物が仲間に。最大6匹で一緒に戦う",
    "Each knit summons another friend, up to six.",
  ],
  [
    "クライナー10本",
    "Ten for Ten",
    "一瞬で飲み干し、空き瓶を10連投",
    "Down ten minis and fling the empties in rapid succession.",
  ],
  [
    "イエガー勝負",
    "Jäger duel",
    "近くの男性客と飲み比べてダウンさせる",
    "Challenge a nearby guy to a drinking contest and knock him down.",
  ],
  [
    "ネギトロ小鉢",
    "Tuna bowls",
    "小鉢を扇状にばらまく。強化で数が増える",
    "Scatter a fan of tuna bowls. Upgrades add bowls.",
  ],
  [
    "日本舞踊",
    "Fan dance",
    "着物に早替わり。扇を開くたびに周囲を攻撃",
    "Change into a kimono and hit the crowd with each fan sweep.",
  ],
  [
    "白い天井",
    "Just a dream",
    "一度だけHPが25%以下になると夢から覚めて最大HPの半分を回復",
    "Once at 25% HP, wake up and recover half your maximum HP.",
  ],
  [
    "みんな、帰れると思うなよ",
    "Home time",
    "仲間6人を順番に引きずり、通り道を攻撃。相手ごとに効果が変わる",
    "Drag six friends in turn. Each adds a different effect on contact.",
  ],
  [
    "アイコス投げ",
    "Heated toss",
    "アイコスを投げ、当たった客に継続ダメージ",
    "Throw a heated stick for lingering damage.",
  ],
  [
    "また怒ってる？",
    "Thumbs up",
    "笑顔のサムズアップで周りの客をひるませる",
    "Give a disarming thumbs-up and stun nearby guests.",
  ],
  [
    "みんなに一杯！",
    "Drinks on Ten!",
    "6秒ごとに仲間にお酒をおごり、得意技を強化。覚醒中は全員に乾杯",
    "Buy friends a drink every 6s to boost their specialties. Everyone joins during awakening.",
  ],
] as const;
export const tenIcons = [12, 6, 6, 15, 8, 10, 11, 7, 5];
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const pink = "#ff86bb";
function nearest(
  s: Shift,
  from: Point,
  range: number,
  male = false,
  skip?: Set<Guest>,
) {
  let target: Guest | undefined;
  for (const g of s.guests) {
    if (
      skip?.has(g) ||
      g.hp <= 0 ||
      (male && (g.kind === 4 || !men.has(g.skin)))
    )
      continue;
    const d = distance(g, from);
    if (d < range) {
      range = d;
      target = g;
    }
  }
  return target;
}
export class Ten {
  path?: (typeof tenPaths)[number];
  cups = companions.map(() => 0);
  get evolved() {
    return this.cups.filter((n) => n === 2).length;
  }
  rounds = 0;
  ring?: Point;
  ringUntil = 0;
  private ringBeat = 0;
  paradeUntil = 0;
  private paradeBeat = 0;
  private startParade(s: Shift) {
    if (s.time < this.paradeUntil) return;
    this.paradeUntil = s.time + 6;
    this.paradeBeat = s.time;
    this.beginDance(s, 1.2);
    s.night.announce(s, ["百鬼夜行！", "Night parade!"]);
  }
  expression(s: Shift) {
    const { active, charge } = s.spotlight;
    return active || this.paradeUntil > s.time
      ? 3
      : charge >= 75
        ? 2
        : charge >= 40
          ? 1
          : 0;
  }
  // Each animal has four expressions, each with eight sweater poses.
  sweaterFrame(s: Shift, pose: number) {
    const animal = clamp(s.upgrades[plush] - 1, 0, companions.length - 1);
    // Frames 96–115 contain the portraits, dance and drag.
    return (
      (animal >= 3 ? 20 : 0) + (animal * 4 + this.expression(s)) * 8 + pose
    );
  }

  pets: Point[] = [];
  private appeared = companions.map(() => -Infinity);
  private lunged = companions.map(() => -Infinity);
  private landed = companions.map(() => -Infinity);
  // Atlas rows follow companion order, then the six evolved forms.
  petFrame(i: number, t: number, reduce: boolean) {
    if (reduce) return null;
    const row = i + (this.cups[i] === 2 ? companions.length : 0);
    const hit = t - this.landed[i];
    const debut = t - this.appeared[i];
    let pose: number;
    if (t < this.paradeUntil) {
      const phase = (((t - this.landed[i]) % 0.5) + 0.5) % 0.5;
      pose = phase < 0.16 ? 2 : phase < 0.27 ? 3 : phase < 0.38 ? 0 : 1;
    } else if (hit < 0.25) pose = hit < 0.14 ? 2 : 3;
    else if (this.striking[i]) pose = t - this.lunged[i] < 0.07 ? 0 : 1;
    else if (debut < 0.56) pose = Math.floor(debut / 0.14);
    else return null;
    return row * 4 + pose;
  }
  private attacks = companions.map(() => 0);
  striking = companions.map(() => false);
  private nextToast = 0;
  private firstGuest = 0;
  private lastAwakening = 0;
  readonly toastUntil = companions.map(() => 0);
  readonly servedAt = companions.map(() => -Infinity);
  private serveFriends(s: Shift, count: number, level: number) {
    if (!level || !count) return;
    const t = s.time,
      all = s.spotlight.active;
    if (all ? this.lastAwakening === s.spotlight.until : t < this.nextToast)
      return;
    const complete = this.evolved === companions.length;
    const servings = all ? count : Math.min(level, count);
    const until = all ? s.spotlight.until : t + toastDuration;
    for (let n = 0; n < servings; n++) {
      const i = (this.firstGuest + n) % count;
      if (this.path?.key === "pack" && this.cups[i] < 2) {
        if (++this.cups[i] === 2)
          s.fx(this.pets[i] ?? s.p, 46, "#ffce61", "UP!", 0.6);
      }
      this.toastUntil[i] = until;
      this.servedAt[i] = t;
    }
    if ((all || !complete) && this.evolved === companions.length)
      this.startParade(s);
    if (all) this.lastAwakening = until;
    else this.firstGuest = (this.firstGuest + servings) % count;
    this.nextToast = until;
    s.sound("cheers");
    s.fx(s.p, 36, "#ffcd56", all ? "CHEERS!" : "", 0.45);
  }
  private foxFire(s: Shift, first: Guest, source: number, boosted: boolean) {
    const hit = new Set<Guest>();
    let target: Guest | undefined = first;
    while (
      target &&
      hit.size < (boosted ? 5 : 3) + (this.cups[5] === 2 ? 2 : 0)
    ) {
      hit.add(target);
      s.fx(target, 28, "#63efff", "", 0.28);
      s.damage(target, s.power * (hit.size === 1 ? 0.85 : 0.52), source);
      target = nearest(s, target, 105, false, hit);
    }
  }
  private ready = tenMenu.map(() => 0);
  private busy = 0;
  private nextMini = 0;
  private minis = 0;
  private sweep = 0;
  private bump = 0;
  private turn = 1;
  danceUntil = 0;
  private danceStart = 0;
  private dancePeriod = 1.2;
  danceFacing = 1;
  private beginDance(s: Shift, period: number) {
    if (this.path?.key === "fan") {
      this.ring = { ...s.p };
      this.ringUntil = s.time + 4;
      this.ringBeat = s.time;
    }
    this.danceStart = s.time;
    this.dancePeriod = period;
    this.danceFacing = s.face;
  }
  // The 12 fan poses follow the portrait strip. Two turns per skill, four per super.
  danceFrame(time: number, reduce: boolean) {
    if (reduce) return 101;
    const elapsed = Math.max(0, time - this.danceStart);
    return 100 + (Math.floor((elapsed * 12) / this.dancePeriod + 1e-8) % 12);
  }
  dragSide = 1;
  dragIndex = 0;
  private nextFriend = 0;
  private bonusUsed = false;
  dragTips = 0;
  dragging(t: number) {
    return (
      this.pose === 11 &&
      t < this.poseUntil &&
      t >= this.danceUntil &&
      t >= this.paradeUntil &&
      !this.sleeping
    );
  }

  // Measure from the current friend's wrist to the centre of their torso.
  // Both the hit centre and the artwork pivot around that same grip.
  dragPose(p: Point, t: number, reduce = false) {
    const phase = (this.poseUntil - t) * Math.PI * 2 / 0.8;
    const pull = reduce ? 0 : Math.sin(phase);
    const angle = 0.61 + (reduce ? 0 : 0.14 * Math.sin(phase - 0.65));
    const scale = spriteScale;
    const friend = dragCrew[this.dragIndex];
    const dx = 48 - friend.x;
    const dy = 48 - friend.y;
    const handX = (gripX - 32) * actionScale - 2 * pull;
    const handY = standingY + (gripY - 32) * actionScale + 0.55 * pull;
    return {
      handX,
      handY,
      angle,
      x:
        p.x +
        this.dragSide *
          (handX + (dx * Math.cos(angle) - dy * Math.sin(angle)) * scale),
      y: p.y + handY + (dx * Math.sin(angle) + dy * Math.cos(angle)) * scale,
    };
  }
  pose = 4;
  poseUntil = 0;
  sleeping = 0;
  woke = false;
  circleUntil = 0;
  circleStart = 0;

  recover(s: Shift) {
    if (!s.upgrades[dream] || this.woke || s.hp > s.maxHp * 0.25) return false;
    this.woke = true;
    this.sleeping = 1.65;
    s.hp = Math.min(s.maxHp, s.hp + Math.ceil(s.maxHp * 0.5));
    s.hurt = 2;
    s.sound("xp");
    return true;
  }
  private fire(
    s: Shift,
    at: Point,
    angle: number,
    kind: "mini" | "bowl" | "stick",
    source: number,
  ) {
    s.shots.push({
      ...at,
      vx: 390 * Math.cos(angle),
      vy: 390 * Math.sin(angle),
      life: 0.83,
      source,
      tenItem: kind,
    });
  }
  private dragHit(s: Shift, source: number) {
    const at = this.dragPose(s.p, s.time);
    const { name } = dragCrew[this.dragIndex];
    const radius = name === "Kawa" ? 64 : 38;
    // One bonus per trip, even when the first impact hits a crowd.
    if (!this.bonusUsed) {
      const target = s.guests.find(g => g.hp > 0 && distance(g, at) <= radius + g.r);
      if (target) {
        this.bonusUsed = true;
        if (name === "Megu") {
          this.dragTips++;
          s.fx(at, 35, "#ffda45", "+1 TIP", 0.65);
        } else if (name === "Asa" || name === "Tai") {
          for (const g of s.guests) {
            if (g.hp <= 0 || distance(g, at) > radius + g.r) continue;
            if (name === "Tai") s.ignite(g, source);
            else if (g.kind !== 4) g.dazed = Math.max(g.dazed, 1.5);
          }
        } else if (name === "Fuji") {
          s.floor.burst(s, target, 90, 1.5, "3P", "#ff9941", source);
        }
      }
    }
    this.area(s, at, radius, name === "Mune" ? 1.05 : 0.84, source);
  }
  private area(
    s: Shift,
    at: Point,
    r: number,
    power: number,
    source: number,
    stun = 0,
  ) {
    s.fx(at, r, pink, "", 0.3);
    for (const g of s.guests)
      if (g.hp > 0 && distance(g, at) <= r + g.r) {
        if (g.kind !== 4) g.dazed = Math.max(g.dazed, stun);
        s.damage(g, s.power * power, source);
      }
  }
  magic(s: Shift, source: number, beat: number) {
    if (beat === 0 || s.time >= this.circleUntil) {
      this.circleStart = s.time;
      this.beginDance(s, 1.25);
    }
    this.circleUntil = s.time + 0.65;
    this.danceUntil = s.time + 0.6;
    this.area(s, s.p, beat === 9 ? 320 : 166, beat === 9 ? 3 : 1, source);
    s.sound(beat === 9 ? "slapEnd" : "ping");
  }
  tick(s: Shift, dt: number, source: number) {
    const { time: t, p, upgrades: u } = s;
    const count = Math.min(u[plush], companions.length);
    if (this.paradeUntil && t >= this.paradeUntil) {
      this.paradeUntil = 0;
      this.area(s, p, 205, 3, source, 1);
      for (const pet of this.pets) s.drinks.glasses.push({ ...pet, age: 0 });
      s.sound("cheers");
      s.fx(p, 110, "#ffce61", "CHEERS!", 0.7);
    }
    this.serveFriends(s, count, u[petToast]);
    if (this.ring && t < this.ringUntil && t >= this.ringBeat) {
      this.ringBeat = t + 0.5;
      this.area(s, this.ring, 90, 0.65, source + 4);
    }
    const parade = t < this.paradeUntil;
    const pulse = parade && t >= this.paradeBeat;
    if (pulse) {
      this.paradeBeat = t + 0.5;
      s.sound("stir");
    }
    const close = count ? nearest(s, p, 210) : undefined;
    for (let i = 0; i < count; i++) {
      const boosted = t < this.toastUntil[i];
      if (!this.pets[i]) this.appeared[i] = t;
      const pet = this.pets[i] ?? (this.pets[i] = { ...p });
      if (parade) {
        const a =
          ((t - this.paradeUntil) * Math.PI * 2) / 3 + (i * Math.PI) / 3;
        pet.x = clamp(p.x + Math.cos(a) * 98, 12, W - 12);
        pet.y = clamp(p.y + Math.sin(a) * 98, 12, H - 12);
        this.striking[i] = true;
        if (pulse) {
          this.landed[i] = t;
          this.area(s, pet, 56, 0.85, source, 0.2);
        }
        continue;
      }
      const evolved = this.cups[i] === 2;
      const angle = Math.PI / 2 + ((i - (count - 1) / 2) * Math.PI) / 3;
      const home = {
        x: clamp(p.x + Math.cos(angle) * 39, 12, W - 12),
        y: clamp(p.y + Math.sin(angle) * 39, 12, H - 12),
      };
      let target = close;
      if (i === 3) {
        let far = 0;
        for (const g of s.guests) {
          const d = distance(g, p);
          if (g.hp > 0 && d > far && d <= (boosted ? 460 : 340)) {
            target = g;
            far = d;
          }
        }
      }
      if (i === 4) target = nearest(s, p, boosted ? 165 : 115);
      const ready = t >= this.attacks[i];
      if (target && ready && !this.striking[i]) this.lunged[i] = t;
      this.striking[i] = !!target && ready;
      const aim = ready && target ? target : home;
      const d = distance(aim, pet);
      const step = Math.min(
        1,
        (dt * [235, 165, 275, boosted ? 760 : 520, 195, 315][i]) /
          Math.max(d, 1),
      );
      pet.x += (aim.x - pet.x) * step;
      pet.y += (aim.y - pet.y) * step;
      if (!target || !ready || d > 26) continue;
      this.landed[i] = t;
      this.appeared[i] = -Infinity;
      this.attacks[i] =
        t +
        [boosted ? 0.48 : 1.05, 1.85, 1.6, 1.35, 3.25, 2.2][i] *
          (evolved && (i === 0 || i === 3) ? 0.6 : 1);
      if (i === 5) this.foxFire(s, target, source, boosted);
      else
        this.area(
          s,
          pet,
          [22, 53, 74, 35, boosted ? 125 : 80][i] *
            (evolved && (i === 1 || i === 4) ? 1.5 : 1),
          [0.77, 1.05, boosted && s.spotlight.active ? 1.36 : 0.68, 1.15, 0.75][
            i
          ],
          source,
          i === 1 ? (boosted ? 0.96 : 0.48) : i === 4 ? 1.1 : 0,
        );
      s.spotlight.gain(
        t,
        i === 2 ? (boosted ? 10 : 5) + (evolved ? 4 : 0) : i < 3 ? 2 : 1,
      );
    }
    if (this.minis && t >= this.nextMini) {
      const a = nearest(s, p, 320);
      this.fire(
        s,
        p,
        a ? Math.atan2(a.y - p.y, a.x - p.x) : (this.minis * Math.PI) / 5,
        "mini",
        source + 1,
      );
      this.minis--;
      this.nextMini = t + 0.075;
      s.sound("throw");
    }
    if (
      t < this.danceUntil &&
      t >= this.circleUntil &&
      t >= this.sweep &&
      !s.spotlight.superMove.live(t)
    ) {
      this.sweep = t + 0.4;
      this.area(s, p, 72 + u[dance] * 12, 0.68, source + 4);
    }
    if (this.dragging(t) && t >= this.bump) {
      this.bump = t + 0.32;
      this.dragHit(s, source + 6);
    }
    if (parade || t < this.busy || s.spotlight.superMove.live(t)) return;
    // The toast runs alongside attacks without taking a pose or delaying them.
    const attackCount = thumb - plush;
    for (let n = 0; n < attackCount; n++) {
      const i = 1 + ((this.turn - 1 + n) % attackCount);
      const lv = u[plush + i];
      if (!lv || i === 5 || t < this.ready[i]) continue;
      const a = nearest(
        s,
        p,
        [0, 250, 165, 235, 105, 0, 140, 230, 110][i],
        i === 2,
      );
      if (!a) continue;
      const theta = Math.atan2(a.y - p.y, a.x - p.x);
      this.turn = (i % attackCount) + 1;
      s.cast(source + i);
      this.ready[i] = t + [0, 13, 8, 6, 11, 0, 13, 5, 8][i] - lv * 0.65;
      this.pose = [4, 6, 6, 7, 8, 10, 11, 7, 5][i];
      this.busy = this.poseUntil =
        t + (i === 1 ? 0.88 : i === 4 || i === 6 ? 2.4 : 0.65);
      if (i === 1) {
        this.minis = 10;
        this.nextMini = t + 0.1;
        s.sound("glass");
      }
      if (i === 2) {
        s.drinks.glasses.push(
          { x: a.x, y: a.y, age: 0 },
          { x: p.x, y: p.y, age: 0 },
        );
        a.dazed = 2 + lv * 0.4;
        s.sound("cheers");
        s.damage(a, s.power * (4 + 2 * lv), source + 2);
        s.fx(a, 40, pink, "KO!", 0.5);
      }
      if (i === 3) {
        for (let j = -2 - lv; j <= 2 + lv; j++)
          this.fire(s, p, theta + j * 0.215, "bowl", source + 3);
        s.sound("pop");
      }
      if (i === 4) {
        this.beginDance(s, 1.2);
        this.danceUntil = this.busy;
        this.sweep = t;
        s.sound("stir");
      }
      if (i === 6) {
        this.dragIndex = this.nextFriend;
        this.nextFriend = (this.nextFriend + 1) % dragCrew.length;
        this.bonusUsed = false;
        this.dragSide = Math.sign(a.x - p.x) || s.face;
        const { x, y } = this.dragPose(p, t);
        s.drinks.glasses.push(
          { x, y, age: 0 },
          { x: x + 14, y, age: 0 },
          { x: x - 14, y, age: 0 },
        );
        this.bump = t;
        s.sound("cheers");
        const { name, cue } = dragCrew[this.dragIndex];
        s.fx({ x, y }, 35, pink, name + " " + cue, 0.9);
      }
      if (i === 7) {
        this.fire(s, p, theta, "stick", source + 7);
        s.sound("ping");
      }
      if (i === 8) {
        this.area(s, p, 100 + lv * 12, 1, source + 8, 1 + lv * 0.35);
        s.sound("bell");
      }
      if (i === 1 || i === 2 || i === 6) {
        s.spotlight.gain(t, 15);
        if (this.path?.key === "party" && ++this.rounds === 3) {
          this.rounds = 0;
          for (let j = 0; j < 10; j++)
            this.fire(s, p, theta + (j * Math.PI) / 5, "mini", source + 1);
          s.fx(p, 90, "#ffce61", "TEN!", 0.65);
          s.sound("pop");
        }
      }
      break;
    }
  }
}
export function tenSprite(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  f: number,
  x: number,
  y: number,
  size: number,
  sourceSize = 96,
) {
  const inset = (96 - sourceSize) / 2;
  c.drawImage(
    img,
    (f % 4) * 96 + inset,
    Math.floor(f / 4) * 96 + inset,
    sourceSize,
    sourceSize,
    x - size / 2,
    y - size / 2,
    size,
    size,
  );
}
export function drawTen(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  wardrobe: HTMLImageElement,
  paradeSheet: HTMLImageElement,
  summonSheet: HTMLImageElement,
  mune: HTMLImageElement,
  crew: HTMLImageElement,
  props: HTMLImageElement,
  reduce: boolean,
) {
  const { ten: k, p, time: t } = s;
  c.save();
  const parade = t < k.paradeUntil;
  if (parade) {
    c.fillStyle = "rgba(26,7,44,0.32)";
    c.fillRect(-W, -H, W * 3, H * 3);
    c.strokeStyle = "#ffd679";
    c.lineWidth = 2;
    for (const r of [92, 104]) {
      c.beginPath();
      c.arc(p.x, p.y, r, 0, 2 * Math.PI);
      c.stroke();
    }
  }
  const fanActive = !parade && t < k.ringUntil;
  if (t < k.circleUntil) {
    const overlap = fanActive && k.ring && Math.hypot(k.ring.x - p.x, k.ring.y - p.y) < 90;
    tunaCircle(c, p, t - k.circleStart, reduce, !!overlap, (x, y) =>
      tenSprite(c, sheet, 15, x, y, 48),
    );
  }
  if (fanActive && k.ring) {
    fanCircle(c, k.ring, t - (k.ringUntil - 4), reduce);
  }
  for (const [i, pet] of k.pets.entries()) {
    const attack = k.striking[i];
    const hop = reduce
      ? 0
      : Math.abs(Math.sin(t * 7 + i)) * (i === 3 && attack ? 16 : 5);
    c.save();
    const remaining = k.toastUntil[i] - t;
    const age = t - k.servedAt[i];
    if (remaining > 0 && age < 0.6) {
      const f = reduce ? 1 : Math.min(1, age / 0.38);
      projectile(
        c,
        props,
        "shot",
        24,
        p.x + (pet.x - p.x) * f,
        p.y - 20 + (pet.y - hop - p.y) * f - 32 * Math.sin(f * Math.PI),
      );
    }
    c.translate(pet.x, pet.y - hop);
    if (remaining > 0) {
      c.lineWidth = 2;
      c.strokeStyle = "#57332b";
      c.beginPath();
      c.arc(0, 0, 19, 0, 2 * Math.PI);
      c.stroke();
      c.strokeStyle = "#ffcf54";
      c.beginPath();
      c.arc(
        0,
        0,
        19,
        -Math.PI / 2,
        (2 * Math.PI * remaining) / toastDuration - Math.PI / 2,
      );
      c.stroke();
    }
    if (k.cups[i] === 1) {
      c.fillStyle = "#ffd679";
      c.fillRect(-2, -24, 5, 5);
    }
    if (pet.x < p.x) c.scale(-1, 1);
    const action = k.petFrame(i, t, reduce);
    if (action !== null) {
      const size = parade ? 82 : k.cups[i] === 2 ? 58 : remaining > 0 ? 50 : 44;
      tenSprite(c, summonSheet, action, 0, 0, size);
    } else if (k.cups[i] === 2) {
      const size = parade ? 76 : remaining > 0 ? 52 : 46;
      c.drawImage(
        paradeSheet,
        (i % 3) * 96,
        Math.floor(i / 3) * 96,
        96,
        96,
        -size / 2,
        -size / 2,
        size,
        size,
      );
    } else
      tenSprite(
        c,
        i < 3 ? sheet : wardrobe,
        i < 3 ? 12 + i : 212 + i - 3 + (attack ? 4 : 0),
        0,
        0,
        remaining > 0 ? 40 : 35,
      );
    c.restore();
  }
  if (k.sleeping) {
    tenSprite(c, wardrobe, 114, p.x, p.y - 10, 78, actionSize);
    c.restore();
    return;
  }
  const frame =
    parade || t < k.danceUntil
      ? 8
      : t < k.poseUntil
        ? k.pose
        : s.moving && !reduce
          ? Math.floor((s.stride * 2) / Math.PI) % 4
          : 4;
  c.translate(p.x, p.y);
  c.scale(frame === 8 ? k.danceFacing : frame === 11 ? k.dragSide : s.face, 1);
  if (s.hurt > 0 && !reduce && Math.sin(t * 32) > 0) c.globalAlpha = 0.62;
  if (frame < 8)
    tenSprite(
      c, wardrobe, k.sweaterFrame(s, frame),
      0, standingY, standingSize, actionSize,
    );
  else if (frame === 8)
    tenSprite(c, wardrobe, k.danceFrame(t, reduce), 0, standingY, standingSize);
  else if (frame === 11) {
    const { handX, handY, angle } = k.dragPose(p, t, reduce);
    c.translate(handX, handY);
    c.save();
    c.scale(spriteScale, spriteScale);
    c.rotate(angle);
    const { x, y, size } = dragCrew[k.dragIndex];
    if (!k.dragIndex) c.drawImage(mune, 288, 96, 96, 96, -x, -y, 96, 96);
    else c.drawImage(crew, (k.dragIndex - 1) * 128, 0, size, size, -x, -y, 96, 96);
    c.restore();
    c.scale(actionScale, actionScale);
    const gripFrame = k.expression(s) >= 2 ? 112 : 113;
    tenSprite(
      c, wardrobe, gripFrame,
      32 - gripX, 32 - gripY, actionSize, actionSize,
    );
  } else tenSprite(c, sheet, frame, 0, standingY, standingSize);
  c.restore();
}
