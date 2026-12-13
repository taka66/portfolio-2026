import { patrons } from "./barGuests";
import { sceneryEvents, guestShot } from "./eventArt";
import { scenery } from "./scenery";
import { lastOrders, jaeger } from "./bartender";
import { sprite, type Pose } from "./pixelCast";
import { moves, award, type Fighter } from "./skills";
import { lines } from "./traits";
import { portraits } from "@/lib/santa/avatars";
import { wind, theme, blocked, fields, shelter } from "./field";
import {
  lastCallSeconds,
  duration,
  giftSpot,
  dashRest,
  refillSeconds,
  capacity,
  ballRadius,
  over,
  type Fight,
} from "./fight";
const ink = "#172451",
  snow = "#f5fcff",
  gold = "#ffce59",
  red = "#f84758",
  blue = "#3966d9";
export function rink(
  canvas: HTMLCanvasElement,
  cast: Fighter[],
  layout: number,
  en: boolean,
) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const c = canvas.getContext("2d")!;
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function label(text: string, y: number, color = snow) {
    c.font = "bold 13px monospace";
    c.textAlign = "center";
    c.fillStyle = ink;
    c.fillText(text, 200, y + 2);
    c.fillStyle = color;
    c.fillText(text, 200, y);
  }
  let seed = 173;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const map = theme(layout);
  let bg: ImageData | undefined,
    oldMask = -1;
  const motion = cast.map(() => ({
    x: 0,
    y: 0,
    phase: 0,
    freeze: 0,
    prevHit: 0,
    until: 0,
    thrown: 0,
    cool: 0,
    dir: 0,
  }));
  const tracks = cast.map(() => ({
    x: 0,
    y: 0,
    foot: 1,
    prints: [] as { x: number; y: number; at: number }[],
  }));
  const flakes = Array.from({ length: 85 }, () => [
    rnd() * 400,
    rnd() * 240,
    rnd(),
  ]);
  return (
    s: Fight,
    local: number,
    t: number,
    preview = false,
    charge = 0,
    replay = false,
  ) => {
    const mask = s.hp.reduce((bits, h, i) => (h ? bits : bits | (1 << i)), 0);
    if (!bg || mask !== oldMask) {
      bg = scenery(c, layout, s.boss, mask);
      oldMask = mask;
    }
    c.putImageData(bg, 0, 0);
    if (s.drink) {
      lastOrders(c, lastCallSeconds - s.drink, reduce.matches, en);
      return;
    }
    if (s.guests && s.time < -3.6) {
      patrons(c, s, reduce.matches, en);
      return;
    }
    sceneryEvents(c, s, reduce.matches, en);
    const clock = reduce.matches ? 0 : t;
    if (map === 2) {
      const breeze = wind(layout, s.time);
      box(169, 26, 62, 12, ink);
      box(199, 28, 2, 8, snow);
      box(200, 31, breeze * 0.75, 2, gold);
      if (!reduce.matches)
        for (let j = 0; j < 16; j++)
          box(
            ((j * 83 - 130 * Math.cos((s.time * Math.PI) / 5) + 440) % 440) -
              20,
            68 + j * 11,
            breeze * 0.38,
            1,
            "#ffffffaa",
          );
    }
    if (map === 4)
      for (let j = 0; j < 18; j++) {
        const f = (j * 0.44 + clock * 0.47) % 1;
        c.fillStyle = "rgba(255,255,255," + 0.5 * (1 - f) + ")";
        c.beginPath();
        c.arc(
          (j % 2 ? 401 : -1) + Math.sin(j + f * 5) * 9,
          [101, 174, 226][j % 3] - f * 32,
          4 + f * 8,
          0,
          Math.PI * 2,
        );
        c.fill();
      }
    if (
      !s.boss &&
      map === 0 &&
      !s.sudden &&
      s.nextGift - s.time <= 1.1 &&
      s.nextGift > s.time &&
      s.nextGift < 60
    ) {
      const f = (s.nextGift - s.time) / 1.1;
      const n = (s.nextGift - 12) / 18;
      const spot = giftSpot(s, n) ?? { x: 200, y: 147 };
      const x = spot.x,
        y = spot.y - 7 - (spot.y - 31) * f;
      box(x - 9, y - 7, 18, 16, n % 2 ? "#00a38e" : red);
      box(x - 2, y - 8, 4, 18, gold);
      box(x - 10, y - 4, 20, 3, gold);
    }
    if (s.gift) {
      const { x, y, type } = s.gift;
      const h = y - 7 + Math.sin(clock * 5) * 2;
      const col = type === "speed" ? "#00a38e" : red;
      box(x - 10, y + 5, 20, 3, "#464d9955");
      box(x - 9, h - 8, 18, 17, ink);
      box(x - 8, h - 7, 16, 15, col);
      box(x - 10, h - 8, 20, 4, gold);
      box(x - 2, h - 10, 4, 18, gold);
      for (const sign of [-1, 1]) box(x + sign * 4 - 2, h - 12, 5, 4, gold);
      box(x - 15, h - 26, 30, 12, ink);
      c.textAlign = "center";
      c.fillStyle = snow;
      c.font = "bold 10px monospace";
      c.fillText(type === "speed" ? "SPD" : "×2", x, h - 17);
      box(x - 15, h - 15, 3 * (s.gift.expires - s.time), 1, gold);
    }

    const own = s.players[local],
      enemy = s.players[1 - local];
    const hidden = s.real && s.time >= 0 && !over(s) && blocked(s, own, enemy);
    if (s.real && !preview && s.time >= 0) {
      s.players.forEach((p, i) => {
        const trail = tracks[i],
          dx = p.x - trail.x,
          dy = p.y - trail.y,
          d = Math.hypot(dx, dy);
        if (d >= 11) {
          if (d < 40)
            trail.prints.push({
              x: p.x - (2 * trail.foot * dy) / d,
              y: p.y + 7 + (2 * trail.foot * dx) / d,
              at: s.time,
            });
          trail.foot *= -1;
          trail.x = p.x;
          trail.y = p.y;
        }
        trail.prints = trail.prints.filter((f) => s.time - f.at < 2.4);
        for (const f of trail.prints) {
          const age = s.time - f.at;
          if (i !== local && age < 0.45) continue;
          c.globalAlpha = (1 - age / 2.4) * (i === local ? 0.42 : 0.8);
          box(f.x - 1, f.y, 3, 4, i === local ? "#55709b" : "#543e82");
          box(f.x - 1, f.y + 3, 3, 1, snow);
        }
      });
      c.globalAlpha = 1;
    }
    const covered = shelter(s, own, enemy);
    const empty = !own.ammo && !covered && !s.sudden && s.hp.some(Boolean);
    const glow = reduce.matches ? 0.8 : 0.65 + 0.35 * Math.sin(t * 5);
    for (const [index, { x, y, w, h }] of fields[s.map].entries()) {
      const hp = s.hp[index];
      if (!hp) continue;
      if (hp < 5) {
        box(x, y + h, w, 3, ink);
        box(x, y + h, Math.round((w * hp) / 5), 2, hp > 2 ? gold : red);
        for (let j = 0; j < 5 - hp; j++) {
          box(x + w * 0.55 + (j % 2) * 2, y - 8 + j * 3, 2, 4, "#45537d");
        }
      }
      if (empty) {
        c.globalAlpha = glow;
        c.strokeStyle = "#11628d";
        c.lineWidth = 2;
        c.strokeRect(x - 1, y - 10, w + 2, h + 12);
        c.strokeStyle = gold;
        c.strokeRect(x, y - 9, w, h + 10);
        c.globalAlpha = 1;
      }
    }
    if (!s.boss && !reduce.matches)
      for (let i = 0; i < 12; i++) {
        const x = (i * 79 + 27) % 400,
          y =
            map === 0
              ? 40 + Math.round(6 * Math.sin((x * Math.PI) / 100))
              : map === 1
                ? 74 + i * 13
                : 32 + (i % 4) * 5;
        const shine = Math.sin(t * 3 + i * 9);
        if (shine > 0.4) {
          c.globalAlpha = shine;
          box(x - 2, y, 5, 1, map === 1 ? snow : gold);
          box(x, y - 2, 1, 5, snow);
        }
      }
    c.globalAlpha = 1;
    s.players.forEach((p, i) => {
      if (i !== local && hidden) return;
      const m = motion[i];
      if (!reduce.matches && p.hit > m.prevHit) m.freeze = t + 0.066;
      m.prevHit = p.hit;
      const frozen = t < m.freeze;
      const x = frozen ? m.x : Math.round(p.x),
        y = frozen ? m.y : Math.round(p.y);
      const distance = Math.hypot(m.x - p.x, m.y - p.y);
      if (!frozen && distance > 0 && distance < 12) {
        m.phase += distance * 0.32;
        m.until = t + 0.09;
      }
      if (!frozen) {
        m.x = p.x;
        m.y = p.y;
      }
      if (p.cool > m.cool) {
        m.thrown = t + 0.18;
        m.dir = p.throwAngle ?? p.facing;
      }
      m.cool = p.cool;
      const dir = (
        m.thrown > t
          ? Math.cos(m.dir) < 0
          : hidden
            ? Math.cos(p.facing) < 0
            : p.x > s.players[1 - i].x
      )
        ? -1
        : 1;
      c.globalAlpha = 0.23;
      box(x - 9, y + 8, 19, 3, ink);
      box(x - 6, y + 7, 13, 5, ink);
      c.globalAlpha = 1;
      box(x - 5, y + 11, 11, 2, i ? blue : red);
      if (i === local)
        for (let j = 0; j < 4; j++)
          box(x - 4 + j, y - 43 + j, 9 - j * 2, 1, gold);
      if (hidden && i === local && p.ammo) {
        c.save();
        c.translate(x, y - 5);
        c.rotate(p.facing);
        c.beginPath();
        c.moveTo(25, 0);
        c.lineTo(17, -4);
        c.lineTo(17, 4);
        c.closePath();
        c.strokeStyle = ink;
        c.lineWidth = 2;
        c.stroke();
        c.fillStyle = gold;
        c.fill();
        c.restore();
      }
      const id = cast[i];
      const boss = s.boss && i === 1;
      if (p.guard || p.flash || p.rapid || (id === "bar" && p.boost)) {
        c.save();
        c.strokeStyle = p.guard ? "#53ffeb" : gold;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x, y - 7, 22, 0, Math.PI * 2);
        c.stroke();
        for (let n = 0; n < 8; n++) {
          const theta = clock * 5 + (n * Math.PI) / 4;
          box(
            x + Math.cos(theta) * 25,
            y - 7 + Math.sin(theta) * 25,
            3,
            3,
            n % 2 ? gold : snow,
          );
        }
        c.restore();
      }
      const hurt = p.hit > (cast[i] === "snow" && !boss ? 1.02 : 0.43);
      if (p.dash && !reduce.matches) {
        for (let j = 1; j < 5; j++)
          box(
            x - Math.cos(p.direction) * j * 6 - 3,
            y - Math.sin(p.direction) * j * 6 - j * 2,
            7,
            2,
            j % 2 ? snow : "#5af8ea",
          );
      }
      if (
        boss &&
        !s.drink &&
        (s.raging ? p.volleys % 2 === 0 : p.volleys % 3 === 0) &&
        p.ammo &&
        p.cool < 0.55 &&
        s.time > 0
      )
        box(x - 8, y - 41, 16, 3, gold);
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      if (hurt && !reduce.matches)
        c.translate(Math.round(Math.sin(t * 56) * 2), -2);
      if (p.hit > 0 && !hurt && !reduce.matches) c.globalAlpha = 0.72;
      const diff = p.score - s.players[1 - i].score;
      const pose: Pose =
        over(s) && diff && !replay
          ? diff > 0
            ? "win"
            : "lose"
          : hurt
            ? "hurt"
            : m.thrown > t
              ? "throw"
              : p.dash
                ? "dash"
                : i === local && charge > 0 && p.ammo
                  ? "charge"
                  : m.until > t
                    ? "run"
                    : "idle";
      const tick =
        pose === "throw"
          ? 3 +
            Math.min(2, Math.max(0, Math.floor((t + 0.18 - m.thrown) / 0.06)))
          : reduce.matches
            ? 0
            : pose === "run"
              ? (m.phase * 4) / Math.PI
              : pose === "idle"
                ? clock * 3
                : clock * 12;
      sprite(
        c,
        boss ? "bar" : id,
        pose,
        tick,
        !!p.ammo && (!p.cool || pose === "charge"),
        boss ? s.raging : id === "bar" && !!p.boost,
      );
      c.restore();
    });
    if (s.guests) guestShot(c, s, reduce.matches);
    for (const [i, p] of s.players.entries())
      if (p.effectTime > 0 && (i === local || !hidden)) {
        const x = Math.max(22, Math.min(378, p.x));
        box(x - 23, p.y - 47, 46, 12, ink);
        c.font = "bold 10px monospace";
        c.textAlign = "center";
        c.fillStyle = gold;
        c.fillText(p.effect, x, p.y - 37);
      }
    for (const b of s.balls) {
      if (!b.flight && hidden && b.side !== local && blocked(s, own, b))
        continue;
      box(b.x - 4, b.y + 6, 9, 3, "#7caddb");

      let height = 0;
      if (b.flight) {
        const f = b.age / b.flight,
          left = b.flight - b.age;
        height = 4 * f * (1 - f) * (map === 3 ? 54 : 36);
        const drift =
          map === 2
            ? (180 / Math.PI) *
              (Math.cos((s.time * Math.PI) / 5) -
                Math.cos(((s.time + left) * Math.PI) / 5))
            : 0;
        const x = b.x + b.dx * left + drift,
          y = b.y + b.dy * left;
        c.save();
        c.strokeStyle = b.side === local ? ink : "#bc1533";
        c.lineWidth = 1.5;
        c.setLineDash([4, 3]);
        c.beginPath();
        c.ellipse(x, y, 18, 11, 0, 0, Math.PI * 2);
        c.stroke();
        c.restore();
        box(x - 3, y, 7, 1, ink);
        box(x, y - 3, 1, 7, ink);
      }
      if (b.special) {
        for (let j = 1; j <= 4; j++)
          box(
            b.x - b.dx * 0.02 * j - 2,
            b.y - b.dy * 0.02 * j - height - 4,
            4,
            4,
            j % 2 ? gold : snow,
          );
      }
      if ((s.boss && b.side === 1) || cast[b.side] === "bar") {
        c.save();
        c.translate(Math.round(b.x), Math.round(b.y - height) - 3);
        if (!reduce.matches) c.rotate(b.age * 10);
        jaeger(c);
        c.restore();
        continue;
      }
      if (b.fast)
        for (let j = 1; j <= 5; j++)
          box(
            b.x - b.dx * 0.014 * j - 2,
            b.y - b.dy * 0.014 * j - 5,
            5,
            5,
            j > 2 ? gold : "#ff6840",
          );
      const r = ballRadius(cast[b.side], b);
      for (let k = -r; k <= r; k++) {
        const w = Math.round(Math.sqrt(r * r - k * k));
        box(
          b.x - w - 1,
          b.y - 3 - height + k,
          2 * w + 3,
          1,
          b.special ? "#ef9120" : b.side ? blue : red,
        );
        if (Math.abs(k) !== r)
          box(
            b.x - w,
            b.y - 3 - height + k,
            2 * w + 1,
            1,
            k > r * 0.4 ? "#a0c9ef" : snow,
          );
      }
    }
    s.players.forEach((p, i) => {
      const elapsed =
        (cast[i] === "snow" && !(s.boss && i === 1) ? 1.37 : 0.78) - p.hit;
      if ((i === local || !hidden) && elapsed < 0.38)
        for (let j = 0; j < 18; j++) {
          const r = elapsed * 78;
          box(
            p.x + Math.sin(j * 4) * r,
            p.y - 5 + Math.cos(j * 4) * r,
            4,
            4,
            j % 3 ? snow : gold,
          );
        }
      for (let j = 0; j < 5; j++) {
        const x = i ? 382 - j * 13 : 9 + j * 13;
        box(x - 1, 8, 11, 11, ink);
        box(x, 9, 9, 9, p.score > j ? gold : i ? blue : red);
        box(x + 1, 10, 6, 2, snow);
      }
    });
    if (!s.boss)
      for (const [x, y, z] of flakes)
        box(
          (x + t * 7) % 400,
          (y + t * (18 + 18 * z)) % 240,
          z > 0.8 ? 2 : 1,
          1,
          snow,
        );

    box(94, 5, 72, 17, ink);
    for (let i = 0; i < capacity; i++) {
      box(100 + 10 * i, 9, 7, 7, i < own.ammo ? snow : "#455a85");
      box(101 + 10 * i, 15, 5, 2, i < own.ammo ? "#99dcff" : "#374675");
    }
    if (covered)
      box(
        98,
        19,
        own.ammo === capacity
          ? 62
          : Math.round((62 * own.refill) / refillSeconds),
        2,
        "#72ffdc",
      );
    c.font = "bold 10px monospace";
    c.textAlign = "left";
    c.fillStyle = ink;
    c.fillRect(235, 5, 72, 17);
    c.fillStyle = covered ? "#72ffdc" : own.ammo ? snow : gold;
    c.fillText(
      covered
        ? own.ammo === capacity
          ? "FULL"
          : "+ REFILL"
        : !own.ammo
          ? "EMPTY"
          : hidden
            ? "HIDDEN"
            : s.real
              ? "REAL"
              : "CLASSIC",
      244,
      17,
    );
    box(178, 4, 44, 19, s.time >= 50 && !s.sudden ? red : ink);
    label(
      String(
        Math.max(
          0,
          Math.ceil(duration + (s.sudden ? 15 : 0) - Math.max(s.time, 0)),
        ),
      ),
      18,
    );
    box(8, 23, 65, 12, ink);
    box(37, 27, 32, 4, "#51618b");
    box(37, 27, 32 * (1 - own.rest / dashRest), 4, own.rest ? gold : "#63ffe7");
    c.textAlign = "left";
    c.font = "bold 9px monospace";
    c.fillStyle = snow;
    c.fillText("DASH", 11, 32);
    box(325, 23, 68, 12, ink);
    box(355, 27, 34, 4, "#514577");
    box(355, 27, (34 * own.meter) / 100, 4, own.meter >= 75 ? gold : "#e4adff");
    c.fillStyle = own.flash ? gold : snow;
    c.fillText(own.flash ? "★ GO!" : "★" + own.meter + "%", 328, 32);
    if (
      s.time >= 0 &&
      !over(s) &&
      !s.drink &&
      !own.flash &&
      (empty || (covered && own.ammo < capacity))
    ) {
      const text = empty
        ? en
          ? "Out of snow! Take cover behind a bank!"
          : "雪玉がない！ 雪壁の裏に寄って補充！"
        : (en ? "Refilling" : "雪玉を補充中") +
          "  " +
          own.ammo +
          " / " +
          capacity;
      c.save();
      c.font = "bold 12px sans-serif";
      c.textAlign = "center";
      const w = Math.ceil(c.measureText(text).width / 2) + 11;
      const color = empty ? gold : "#72ffdc";
      box(200 - w, 26, w * 2, 21, ink);
      c.globalAlpha = empty ? glow : 1;
      box(200 - w, 26, 3, 21, color);
      box(197 + w, 26, 3, 21, color);
      c.globalAlpha = 1;
      c.fillStyle = color;
      c.fillText(text, 200, 41);
      c.restore();
    }
    if (own.boost || own.twin) {
      box(95, 24, 71, 12, ink);
      c.font = "bold 10px monospace";
      c.fillStyle = gold;
      c.textAlign = "center";
      c.fillText(
        (own.twin ? "×2 " : "SPD ") + Math.ceil(own.twin || own.boost) + "s",
        130,
        33,
      );
    }
    if (charge && own.ammo && !over(s)) {
      const x = Math.max(0, Math.min(400, own.x));
      box(x - 15, own.y + 12, 30, 6, ink);
      box(x - 14, own.y + 13, 28 * charge, 4, charge >= 1 ? gold : "#61f8ee");
      if (charge >= 1) {
        box(x - 18, own.y + 13, 2, 4, snow);
        box(x + 16, own.y + 13, 2, 4, snow);
      }
    }
    if (!over(s) && s.time - own.near < 0.58 && !own.hit) {
      c.save();
      c.textAlign = "center";
      c.font = "bold 10px monospace";
      const x = Math.max(40, Math.min(360, own.x)),
        y = own.y - 40;
      box(x - 49, y - 10, 98, 12, ink);
      c.fillStyle = "#76ffdf";
      c.fillText("CLOSE! DASH OK", x, y);
      c.restore();
    }
    if (preview) return;
    if (replay) {
      box(-20, -12, 440, 14, ink);
      box(-20, 238, 440, 14, ink);
      box(155, 26, 90, 16, ink);
      label("FINAL HIT", 38, gold);
      return;
    }
    if (s.sudden && !over(s)) {
      box(145, 24, 110, 16, ink);
      label("SUDDEN DEATH", 36, gold);
    }
    if (own.flash && !over(s)) {
      const id = cast[local];
      const slide = reduce.matches
        ? 0
        : Math.max(0, own.flash - 0.86, 0.14 - own.flash) * 1900;
      c.save();
      c.translate(-slide, 0);
      box(69, 37, 258, 32, ink);
      box(69, 37, 258, 2, gold);
      box(69, 67, 258, 2, gold);
      for (let j = 0; j < 12; j++)
        box(71 + (j % 3) * 4, 40 + j * 2, 55, 2, j % 2 ? red : "#bb2546");
      c.save();
      c.beginPath();
      c.rect(72, 39, 57, 28);
      c.clip();
      c.translate(100, 81);
      c.scale(1.7, 1.7);
      sprite(c, id, "throw", 3, false, id === "bar");
      c.restore();
      c.translate(26, 0);
      label("★ " + moves[id].name[Number(en)], 58, gold);
      c.restore();
    }
    if (over(s)) {
      const diff = own.score - enemy.score;
      c.save();
      box(-20, -12, 440, 264, "#080e3477");
      box(68, 69, 264, 126, ink);
      box(68, 69, 264, 3, gold);
      box(68, 192, 264, 3, gold);
      for (let j = 0; j < 24; j++) {
        const a = j * 2.4;
        box(
          198 + Math.cos(a) * 148,
          130 + Math.sin(a) * 77,
          3,
          4,
          [red, gold, snow][j % 3],
        );
      }
      c.textAlign = "center";
      c.font = "italic 900 35px monospace";
      const title =
        Math.max(own.score, enemy.score) >= 5 || (s.sudden && diff !== 0)
          ? "K.O.!"
          : "TIME!";
      c.fillStyle = "#cf3450";
      c.fillText(title, 202, 110);
      c.fillStyle = gold;
      c.fillText(title, 200, 107);
      label(!diff ? "DRAW" : diff > 0 ? "YOU WIN!" : "YOU LOSE", 128);
      box(84, 137, 232, 1, "#526288");
      for (const i of [local, 1 - local]) {
        const mine = i === local;
        c.fillStyle = mine ? "#8dfff1" : snow;
        c.textAlign = "left";
        c.font = "bold 11px sans-serif";
        c.fillText(
          (mine ? (en ? "YOU" : "あなた") : en ? "RIVAL" : "相手") +
            "   ★ " +
            award(s, i, en),
          88,
          mine ? 158 : 180,
          225,
        );
      }
      c.restore();
    } else if (s.boss && s.time < -2) {
      box(-20, -12, 440, 264, "#21112677");
      box(65, 91, 270, 87, "#291c26");
      box(65, 91, 270, 3, gold);
      box(65, 175, 270, 3, gold);
      c.save();
      c.translate(117, 151);
      c.scale(2.45, 2.45);
      sprite(c, "bar", "idle", clock * 3, false);
      c.restore();
      c.save();
      c.translate(38, 0);
      label("MIDNIGHT • 02:00", 121, gold);
      label(en ? "One last round?" : "一杯だけって言ったよね？", 149);
      c.restore();
    } else if (s.time < -0.72) {
      const slide = reduce.matches
        ? 0
        : Math.max(0, 1 - (s.time + 2) * 3, -(s.time + 0.92) * -5) ** 2 * 190;
      box(-20, -12, 440, 264, "#11132a77");
      for (const i of [0, 1]) {
        const x = i ? 301 + slide : 99 - slide;
        box(x - 79, 77, 158, 100, ink);
        box(x - 76, 80, 152, 73, i ? blue : red);
        for (let j = 0; j < 6; j++)
          box(x - 76, 83 + j * 5, 152, 2, "#ffffff20");
        c.save();
        c.translate(x, 133);
        c.scale(i ? -2 : 2, 2);
        const id = cast[i];
        sprite(c, i && s.boss ? "bar" : id, "idle", clock * 3);
        c.restore();
        c.fillStyle = snow;
        c.font = "bold 11px sans-serif";
        c.textAlign = "center";
        c.fillText(
          (i && s.boss) || id === "bar"
            ? en
              ? "Bar Master"
              : "とあるbarの店長"
            : id === "royal"
              ? en
                ? "Emperor Penguin"
                : "皇帝ペンギン"
              : portraits[id][Number(en)],
          x,
          169,
          146,
        );
        box(x - 79, 177, 158, 22, ink);
        box(x - 76, 177, 152, 19, "#fff2d2");
        c.fillStyle = ink;
        c.font = "bold 11px sans-serif";
        c.fillText(lines[i && s.boss ? "bar" : id][Number(en)], x, 190, 146);
      }
      box(180, 108, 40, 29, ink);
      label("VS", 127, gold);
    } else if (s.time < 0.42) {
      if (s.time >= 0 && !reduce.matches)
        for (let j = 0; j < 42; j++) {
          const rad = (70 + (j % 5) * 18) * s.time * 3;
          box(
            200 + rad * Math.cos(j * 2.4),
            120 + 0.7 * rad * Math.sin(j * 2.4),
            4,
            3,
            [gold, snow, red][j % 3],
          );
        }
      c.save();
      c.translate(200, 120);
      const scale = reduce.matches ? 1 : s.time < 0 ? 1 : 1.6 - s.time;
      c.scale(scale, scale);
      c.translate(-200, -120);
      box(154, 106, 92, 26, ink);
      box(154, 131, 92, 2, gold);
      label(s.time < 0 ? "READY?" : "GO!", 124, gold);
      c.restore();
    }
  };
}
