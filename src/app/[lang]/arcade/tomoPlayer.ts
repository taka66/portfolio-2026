import { W, H } from "./field";
import { action, roomFrame } from "./tomoNightArt";

import type { Guest, Point, Shift } from "./game";
import { dollCase } from "./kaiPlayer";
import { drawTomoProp } from "./tomoPixels";

export const quickSake = dollCase + 1;
export const guitar = quickSake + 1;
export const striker = quickSake + 2;
export const sakeTalk = quickSake + 3;
export const bikeRush = quickSake + 4;
export const rethink = quickSake + 5;
export const host = quickSake + 6;
export const wheel = quickSake + 7;
export const climb = quickSake + 8;
export const retort = quickSake + 9;
export const room = quickSake + 10;
export const tomoMenu = [
  [
    "まず飲もー！",
    "First round!",
    "日本酒を速投。レベルごとに威力＋20%",
    "Quick sake toss. +20% power per level.",
  ],
  [
    "アコギで弾き語り",
    "Acoustic solo",
    "周囲を音波で攻撃。レベルで範囲と威力アップ",
    "Strum a growing wave of sound around you.",
  ],
  [
    "俺だったら決めてたなー",
    "I’d have scored that!",
    "遠くの客にシュート。着弾時に周囲にもダメージ",
    "Kick a ball at a distant guest for splash damage.",
  ],
  [
    "日本酒の蘊蓄",
    "Sake lecture",
    "近くの客を足止め。ボスには追加ダメージ",
    "Stun nearby guests. Deal extra damage to bosses.",
  ],
  [
    "泥酔・自転車にしがみつく",
    "Drunken bike grab!",
    "敵の近くで移動すると無敵で暴走。巻き込み、転倒時にも範囲攻撃",
    "Move near enemies to rush through them invincibly. Crash for area damage.",
  ],
  [
    "ちょっと考えさせて",
    "Lost in thought",
    "被弾を無効化して一時無敵。レベルごとに無敵時間が延長",
    "Block a hit and become invincible. Higher levels extend immunity.",
  ],
  [
    "今夜は俺がホスト",
    "Champagne call",
    "ホストに変身。シャンパンタワーが弾けて周囲を攻撃",
    "Suit up and pop a champagne tower for area damage.",
  ],
  [
    "テキーラ観覧車",
    "Tequila wheel",
    "ショットを全方向に飛ばし、自分も一杯。酔い度＋20",
    "Fire shots in all directions and drink one. +20 spirit.",
  ],
  [
    "壁登りダイブ",
    "Wall dive",
    "壁際で壁をよじ登り、近くの敵に飛び降りて範囲攻撃",
    "Climb a nearby wall and dive at a guest for splash damage.",
  ],
  [
    "なにを四天王！？",
    "What the Four?!",
    "近づいた敵にすかさずツッコミ。直接攻撃でひるませる",
    "Smack the nearest guest at close range and stun them.",
  ],
  [
    "精神と時の部屋",
    "Room of spirit and time",
    "一度だけ謎の女性と酒とオセロ。帰還後20秒間は千鳥足で攻撃力1.8倍",
    "Once per run, drinks and Reversi with a stranger. Stagger with 1.8× power for 20s.",
  ],
] as const;
export const tomoPaths = [
  {
    key: "live",
    id: guitar,
    name: ["弾き語り", "Live set"],
    effect: ["音波の範囲と威力＋25%", "Sound wave range and power +25%"],
    skills: [guitar, quickSake],
  },
  {
    key: "goal",
    id: striker,
    name: ["ストライカー", "Striker"],
    effect: ["シュートの間隔を30%短縮", "Shoot 30% sooner"],
    skills: [striker, quickSake],
  },
  {
    key: "sake",
    id: sakeTalk,
    name: ["利き酒師", "Sake expert"],
    effect: [
      "蘊蓄が3人以上かボスに届くとHP＋4",
      "Heal 4 HP for lecturing 3 guests or a boss",
    ],
    skills: [sakeTalk, guitar],
  },
] as const;

export class TomoPlayer {
  roomAge = -1;
  intoxicatedUntil = 0;
  lostAt = -Infinity;
  hostAt = -Infinity;
  wheelAt = -Infinity;
  slapAt = -Infinity;
  slapFace = 1;
  climbAt = -Infinity;
  private diveFace = 1;
  jump?: { start: Point; wall: Point; end: Point };
  private popped = true;
  private served = true;

  visit(g: Shift, dt: number) {
    if (this.roomAge < 0) {
      if (
        !g.upgrades[room] || g.barSkills.action ||
        g.spotlight.active ||
        g.time < g.spotlight.cutUntil ||
        this.busy(g.time) ||
        g.time - this.bikeStart < 1.6 ||
        g.tomoDuel?.tomo.view(g.time) ||
        !g.guests.some((a) => a.hp > 0)
      )
        return false;
      this.roomAge = 0;
      g.sound("bell");
    }
    if (this.roomAge >= 4) return false;
    const previous = this.roomAge;
    this.roomAge += dt;
    const frame = roomFrame(this.roomAge);
    if (frame !== roomFrame(previous)) {
      if (frame === 1 || frame === 2) g.sound("hit");
      if (frame === 6) g.sound("glass");
      if (frame === 7) g.sound("smash");
    }
    if (this.roomAge >= 4) {
      this.intoxicatedUntil = g.time + 20;
      g.hurt = Math.max(g.hurt, 1);
      g.sound("cheers");
      g.night.announce(g, [
        "ただいま……って、ここどこ？　攻撃力×1.8",
        "Where am I…? ATK ×1.8",
      ]);
    }
    return true;
  }

  wallStep(g: Shift) {
    if (!this.jump) return;
    const { start, wall, end } = this.jump,
      age = g.time - this.climbAt;
    const k = Math.max(0, Math.min(1, (age - 0.65) / 0.45));
    const approach = Math.min(1, age / 0.25);
    return {
      x: start.x + (wall.x - start.x) * approach + (end.x - wall.x) * k - g.p.x,
      y: start.y + (wall.y - start.y) * approach + (end.y - wall.y) * k - g.p.y,
    };
  }

  private special(g: Shift, source: number, ready: boolean) {
    const t = g.time,
      u = g.upgrades,
      p = g.p;
    if (!this.popped && t - this.hostAt >= 0.85) {
      this.popped = true;
      g.sound("glass");
      g.floor.burst(
        g,
        p,
        125 + 15 * u[host],
        3 + u[host],
        "POP!",
        "#ffcc59",
        source + host - quickSake,
      );
    }
    if (!this.served && t - this.wheelAt >= 0.6) {
      this.served = true;
      const n = 6 + 2 * u[wheel];
      for (let i = 0; i < n; i++) {
        const angle = (i * 2 * Math.PI) / n;
        const x = Math.cos(angle),
          y = Math.sin(angle);
        g.shots.push({
          x: p.x - 32 * g.face + x * 21,
          y: p.y - 22 + y * 21,
          vx: x * 290,
          vy: y * 290,
          life: 0.95,
          tequila: true,
          source: source + wheel - quickSake,
        });
      }
      g.sound("cheers");
      g.spotlight.gain(t, 20);
      g.fx(p, 28, "#ffe682", "+1", 0.5);
    }
    if (this.jump) {
      if (t - this.climbAt >= 1.1) {
        this.jump = undefined;
        g.sound("smash");
        g.floor.burst(
          g,
          p,
          98,
          3 + u[climb],
          "!!",
          "#89eaff",
          source + climb - quickSake,
        );
      }
      return true;
    }
    if (!ready || this.busy(t)) return true;
    let target: Guest | undefined,
      dist = 280;
    for (const a of g.guests) {
      const d = Math.hypot(a.x - p.x, a.y - p.y);
      if (a.hp > 0 && d < dist) {
        dist = d;
        target = a;
      }
    }
    if (!target) return false;
    const edge = Math.min(p.x, W - p.x, p.y, H - p.y);
    if (
      u[climb] &&
      edge <= 60 &&
      t - this.climbAt >= 12 - u[climb] &&
      dist < 180
    ) {
      const wall = { ...p };
      if (edge === p.x || edge === W - p.x) wall.x = edge === p.x ? 15 : W - 15;
      else wall.y = edge === p.y ? 15 : H - 15;
      this.jump = { start: { ...p }, wall, end: { x: target.x, y: target.y } };
      this.diveFace = Math.sign(target.x - wall.x) || g.face;
      g.cast(source + 8);
      this.climbAt = t;
      g.hurt = Math.max(g.hurt, 1.35);
      g.sound("throw");
    } else if (
      u[retort] &&
      dist <= 44 + target.r &&
      t - this.slapAt >= 2.8 - 0.4 * u[retort]
    ) {
      g.cast(source + 9);
      this.slapAt = t;
      this.slapFace = target.x < p.x ? -1 : 1;
      if (target.kind !== 4) target.dazed = Math.max(target.dazed, 0.55);
      g.damage(target, g.power * (2 + u[retort]), source + retort - quickSake);
      g.sound("slapEnd");
      g.night.announce(g, ["なにを四天王！？", "What the Four?!"]);
    } else if (u[host] && dist <= 145 && t - this.hostAt >= 11 - u[host]) {
      g.cast(source + 6);
      this.hostAt = t;
      this.popped = false;
      g.sound("bell");
    } else if (
      u[wheel] &&
      t - this.wheelAt >= 10 - u[wheel] &&
      t >= g.spotlight.rest
    ) {
      g.cast(source + 7);
      this.wheelAt = t;
      this.served = false;
      g.sound("throw");
    } else return false;
    return true;
  }
  private busy(t: number) {
    return (
      !!this.jump ||
      t - this.hostAt < 1.25 ||
      t - this.wheelAt < 1.15 ||
      t - this.slapAt < 0.38
    );
  }

  path?: (typeof tomoPaths)[number];
  private nextChord = 0;
  private nextKick = 0;
  private nextTalk = 0;
  private strum = -Infinity;
  private lecture = -Infinity;
  private ball?: { from: Point; to: Point; start: number };
  private radius = 0;

  private bikeStart = -Infinity;
  private nextBike = 0;
  private crashed = false;
  private struck = new Set<Guest>();
  private thoughtStart = -Infinity;
  private thoughtEnd = -Infinity;

  // Use movement input for steering. Releasing it brakes without forcing a direction.
  ride(g: Shift, moving: boolean) {
    const level = g.upgrades[bikeRush],
      t = g.time;
    if (
      level &&
      !g.barSkills.action && !this.busy(t) &&
      moving &&
      t >= this.nextBike &&
      !g.hurt &&
      !g.spotlight.active &&
      !this.ball &&
      t - Math.max(this.strum, this.lecture) >= 0.65 &&
      g.guests.some(
        (a) => a.hp > 0 && Math.hypot(a.x - g.p.x, a.y - g.p.y) < 120,
      )
    ) {
      this.bikeStart = t;
      g.cast(g.tomoSource + 4);
      this.nextBike = t + 15 - level;
      this.struck.clear();
      this.crashed = false;
      g.hurt = 1.6;
      g.fx(g.p, 40, "#86ffee", "GO!", 0.4);
    }
    const age = t - this.bikeStart;
    return moving && age >= 0.2 && age < 1.2 ? 2.25 : 1;
  }

  guard(g: Shift) {
    const t = g.time,
      level = g.upgrades[rethink];
    if (t < this.thoughtEnd || t - this.bikeStart < 1.6) return true;
    if (!level || t - this.thoughtStart < 18) return false;
    this.thoughtStart = t;
    const duration = 1.2 + 0.4 * level;
    this.thoughtEnd = t + duration;
    g.hurt = Math.max(g.hurt, duration);
    g.fx(g.p, 48, "#9eeaff", "…", 0.6);
    g.night.announce(g, ["ちょっと考えさせて… 無敵", "Thinking… INVINCIBLE"]);
    return true;
  }

  private chordRadius(g: Shift) {
    return (
      (108 + 14 * g.upgrades[guitar]) * (this.path?.key === "live" ? 1.25 : 1)
    );
  }

  play(g: Shift, source: number, power: number) {
    this.strum = g.time;
    const scale = this.path?.key === "live" ? 1.25 : 1;
    this.radius = this.chordRadius(g);
    g.sound("strum");
    g.floor.burst(g, g.p, this.radius, power * scale, "♪", "#ffbf67", source);
  }

  tick(g: Shift, source: number) {
    const t = g.time,
      u = g.upgrades;
    if (this.ball && t - this.ball.start >= 0.5) {
      g.floor.burst(
        g,
        this.ball.to,
        68,
        2 + u[striker],
        "GOAL!",
        "#86ffee",
        source + 2,
      );
      this.ball = undefined;
    }
    const age = t - this.bikeStart;
    if (age >= 0.2 && !this.crashed && Number.isFinite(this.bikeStart)) {
      if (age < 1.2) {
        for (const a of g.guests) {
          if (
            a.hp <= 0 ||
            this.struck.has(a) ||
            Math.hypot(a.x - g.p.x, a.y - g.p.y) > 29 + a.r
          )
            continue;
          this.struck.add(a);
          if (a.kind !== 4) a.dazed = Math.max(a.dazed, 0.5);
          g.damage(a, g.power * (2 + u[bikeRush]), source + 4);
        }
      } else {
        this.crashed = true;
        this.struck.clear();
        g.sound("smash");
        g.floor.burst(g, g.p, 85, 2 + u[bikeRush], "!!", "#86ffee", source + 4);
      }
    }
    const ready = age >= 1.6 && t >= this.thoughtEnd && !g.spotlight.active &&
      !this.ball && t - Math.max(this.strum, this.lecture) >= 0.65;
    g.barSkills.tick(g, ready && !this.busy(t) && t - this.lostAt >= 2.65);
    if (g.barSkills.action || this.special(g, source, ready)) return;
    const near: Guest[] = [];
    let far: Guest | undefined,
      distance = 0,
      nearest = Infinity;
    for (const guest of g.guests) {
      if (guest.hp <= 0) continue;
      const d = Math.hypot(guest.x - g.p.x, guest.y - g.p.y);
      nearest = Math.min(nearest, d);
      if (d <= 155) near.push(guest);
      if (d <= 340 && d > distance) {
        distance = d;
        far = guest;
      }
    }
    if (u[guitar] && t >= this.nextChord && nearest < this.chordRadius(g)) {
      g.cast(source + 1);
      this.nextChord = t + 4 - 0.45 * u[guitar];
      this.play(g, source + 1, 1.6 + 0.6 * u[guitar]);
    } else if (u[striker] && far && t >= this.nextKick) {
      this.nextKick =
        t + (4.5 - 0.5 * u[striker]) * (this.path?.key === "goal" ? 0.7 : 1);
      g.cast(source + 2);
      this.ball = { from: { ...g.p }, to: { x: far.x, y: far.y }, start: t };
      g.sound("throw");
    } else if (u[sakeTalk] && near.length && t >= this.nextTalk) {
      g.cast(source + 3);
      this.nextTalk = t + 6 - 0.5 * u[sakeTalk];
      this.lecture = t;
      const boss = near.some((a) => a.kind === 4);
      g.fx(g.p, 155, "#83ebff", "…", 0.55);
      for (const a of near) {
        if (a.kind !== 4)
          a.dazed = Math.max(a.dazed, 0.65 + 0.25 * u[sakeTalk]);
        g.damage(a, g.power * (a.kind === 4 ? 3 : 1) * u[sakeTalk], source + 3);
      }
      if (this.path?.key === "sake" && (boss || near.length >= 3))
        g.hp = Math.min(g.maxHp, g.hp + 4);
    }
  }

  draw(
    c: CanvasRenderingContext2D,
    g: Shift,
    sheet: HTMLImageElement,
    nightSheet: HTMLImageElement,
    reduce: boolean,
  ) {
    const t = g.time,
      chord = t - this.strum,
      talk = t - this.lecture;
    const kick = this.ball ? t - this.ball.start : 0;
    const bike = t - this.bikeStart,
      riding = bike < 1.6;
    const thinking = t < this.thoughtEnd;
    const climbing = t - this.climbAt,
      slapping = t - this.slapAt < 0.38;
    const loss = t - this.lostAt - 1.2;
    const frame =
      loss >= 0 && loss < 1.45 && !riding && !thinking
        ? [28, 29, 28, 31, 37][Math.floor(loss / 0.29)]
        : riding
          ? bike < 0.2
            ? 44 + Math.floor(bike * 10)
            : bike < 1.2
              ? 46 + (reduce ? 0 : Math.floor((bike - 0.2) * 9) % 2)
              : 50 + Math.min(3, Math.floor((bike - 1.2) * 10))
          : thinking
            ? 36 + Math.min(3, Math.floor((t - this.thoughtStart) * 3))
            : this.ball
              ? kick < 0.1
                ? 5
                : kick < 0.2
                  ? 6
                  : 7
              : chord < 0.65
                ? 72 + (reduce ? 1 : Math.floor(chord * 8) % 4)
                : talk < 0.65
                  ? 16 + Math.floor(talk * 6)
                  : g.throwing > 0
                    ? g.throwing > 0.08
                      ? 78
                      : 79
                    : g.moving && !reduce
                      ? 54 + (Math.floor(Math.abs(g.stride) * 4) % 8)
                      : 76;
    c.save();
    c.translate(Math.round(g.p.x), Math.round(g.p.y));
    if (this.jump)
      c.translate(
        0,
        -Math.round(
          (reduce ? 14 : 58) *
            Math.min(1, climbing / 0.55) *
            (1 - Math.max(0, (climbing - 0.65) / 0.45) ** 2),
        ),
      );
    if (!reduce && t < this.intoxicatedUntil) c.rotate(0.15 * Math.sin(t * 6));
    c.scale(
      climbing < 1.26
        ? this.diveFace
        : slapping
          ? this.slapFace
          : this.ball
            ? this.ball.to.x < this.ball.from.x
              ? -1
              : 1
            : g.face,
      1,
    );
    if (thinking) {
      c.strokeStyle = "#9eeaff";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(
        0,
        -15,
        34,
        -Math.PI / 2,
        -Math.PI / 2 +
          (2 * Math.PI * (this.thoughtEnd - t)) /
            (this.thoughtEnd - this.thoughtStart),
      );
      c.stroke();
    }
    const size = riding ? 96 : 74;
    if (!action(c, nightSheet, this, t, reduce))
      c.drawImage(
        sheet,
        (frame % 8) * 192,
        576 + Math.floor(frame / 8) * 192,
        192,
        192,
        -size / 2,
        riding ? -44 : -47,
        size,
        size,
      );
    c.restore();
    if (this.ball) {
      const k = Math.max(0, (kick - 0.2) / 0.3);
      const { from, to } = this.ball;
      drawTomoProp(
        c,
        "kick",
        from.x + (to.x - from.x) * k,
        from.y +
          (to.y - from.y) * k -
          (reduce ? 0 : Math.sin(Math.PI * k) * 32),
        1,
        k,
      );
    } else if (chord < 0.55) {
      const r = this.radius * (reduce ? 0.85 : chord / 0.55);
      for (let i = 0; i < 10; i++)
        drawTomoProp(
          c,
          "note",
          g.p.x + Math.cos((i * Math.PI) / 5) * r,
          g.p.y + Math.sin((i * Math.PI) / 5) * r,
        );
    } else if (talk < 0.65) drawTomoProp(c, "talk", g.p.x + 18, g.p.y - 48);
  }
}
