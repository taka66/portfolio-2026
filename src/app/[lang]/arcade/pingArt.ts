import { houseCat } from "./pingCat";
import { drawRivalry } from "./rivalry";
import { drawPins } from "./pinArt";
import type { Shift } from "./game";
import {
  bandBeat, dishShelf, pourOver,
  finale,
  traps,
  meal,
  friends,
  quarrel,
  ito,
  pin,
  wedding,
} from "./ping";

export function drawPing(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  scenes: HTMLImageElement,
  [team, asa, kawa, drums, guitar, vocal, bass, ending, home, pins, sewingPins, rivalrySheet, kawaWalk, catSheet, mura, chi]: HTMLImageElement[],
  reduce: boolean,
) {
  const { ping, p, time: t } = s;
  function sprite(
    img: HTMLImageElement,
    frame: number,
    x: number,
    y: number,
    size: number,
    dir = 1,
    columns = 4,
  ) {
    const cell = img.width / columns;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(dir, 1);
    c.drawImage(
      img,
      (frame % columns) * cell,
      Math.floor(frame / columns) * cell,
      cell,
      cell,
      -size / 2,
      -size / 2,
      size,
      size,
    );
    c.restore();
  }
  if (ping.cat) {
    const { frame, x, y, lift, dir } = ping.cat;
    const feet = frame === 8 ? 10 : frame === 6 ? 13 : 8;
    sprite(catSheet, frame, x, y + 20 - feet - (reduce ? 0 : lift), 34, dir, 3);
  }
  if (ping.shelf) {
    const wall = ping.shelf;
    sprite(home, 3, wall.x, wall.y - 10, 80);
    c.save();
    c.fillStyle = "#a5efff";
    c.fillRect(wall.x - 28, wall.y + 26, 56 * Math.max(0, Math.min(1, (wall.until - t) / 3)), 2);
    c.restore();
  }
  if (ping.coffee) {
    const cup = ping.coffee;
    c.save();
    c.translate(cup.x, cup.y);
    c.strokeStyle = "#ffd095";
    c.lineWidth = 1.5;
    c.globalAlpha *= 0.35;
    c.beginPath();
    c.arc(0, 0, cup.radius, 0, Math.PI * 2);
    c.stroke();
    if (!reduce) {
      const u = (t * 0.85) % 1;
      c.globalAlpha *= 1 - u;
      c.beginPath();
      c.arc(0, 0, cup.radius * u, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
    sprite(home, 7, cup.x, cup.y + 10, 40);
    if (!reduce) for (let i = 0; i < 3; i++) {
      const v = (t + i / 3) % 1;
      c.save();
      c.globalAlpha *= 1 - v;
      c.fillStyle = "#fff0c4";
      c.fillRect(Math.round(cup.x + 6 * Math.sin(v * 7)), Math.round(cup.y - 4 - v * 25), 3, 4);
      c.restore();
    }
  }
  for (const a of ping.traps) sprite(team, 8 + a.kind, a.x, a.y + 9, 40);
  for (const a of ping.pets)
    sprite(
      team,
      4 * a.pet + (reduce ? 0 : Math.floor(t * 12) % 4),
      a.x,
      a.y + 4,
      a.pet ? 46 : 62,
      a.vx < 0 ? -1 : 1,
    );
  const locked = ping.lock(s);
  if (locked) {
    const { x, y } = locked,
      r = locked.r + 6;
    c.save();
    c.translate(x, y);
    c.strokeStyle = "#ffc754";
    c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(0, 0, r, 0.19, 1.38);
      c.moveTo(r - 5, 0);
      c.lineTo(r + 4, 0);
      c.stroke();
      c.rotate(Math.PI / 2);
    }
    c.restore();
    sprite(team, 11, x + 8, y - r - 7, 26);
  }
  const action = ping.action,
    skill = action?.skill,
    age = action ? t - action.start : 0;
  const shooting = t - ping.fired;
  const walk = reduce ? 3 : [0, 1, 2, 3][Math.floor(s.stride * 0.65) % 4];
  let frame =
    shooting < 0.12
      ? reduce
        ? 5
        : 6
      : shooting < 0.21
        ? 5
        : shooting < 0.4
          ? 7
          : s.moving
            ? walk
            : 4;
  const step = reduce ? 0 : Math.floor(t * 7) % 4;
  let face = s.face;
  if (action) {
    if (skill === houseCat) {
      sprite(catSheet, action.beat ? 2 : age < 0.32 ? 0 : 1, p.x, p.y - 7, 58, action.sourceSide, 3);
      return;
    }
    if (action.rivalry) {
      drawRivalry(c,s,action.rivalry,reduce,(f,x,y,size,dir) => {
        if (f < 16) sprite(rivalrySheet,f,x,y,size,dir);
        else sprite(f < 20 ? guitar : kawaWalk,f%4,x,y,size,dir);
      });
      return;
    }
    if (action.play) {
      drawPins(c,p,action.play,age,action.sourceSide,reduce,
        (f,x,y,size,face) => sprite(pins,f,x,y,size,face),
        (frame,x,y) => sprite(sewingPins,frame,x,y,36,1,2));
      return;
    }
    if (skill === dishShelf || skill === pourOver) {
      const dir = action.sourceSide;
      if (skill === dishShelf) {
        if (!action.beat && age > 0.18) {
          const a = Math.atan2(action.target.y - p.y, action.target.x - p.x);
          sprite(home, 2, p.x + 60 * Math.cos(a), p.y + 60 * Math.sin(a) - 10, 80);
        }
        sprite(home, !reduce && age > 0.28 ? 1 : 0, p.x + 6 * dir, p.y - 10, 72, dir);
      } else if (!action.beat) {
        const pose = reduce ? 5 : age < 0.3 ? 4 : age < 0.98 ? 5 : 6;
        sprite(home, pose, p.x + (pose === 6 ? 9 : 1) * dir, p.y - 10, 72, dir);
      } else sprite(sheet, 4, p.x + dir * 5, p.y - 10, 72, dir);
      return;
    }
    if (action.band) {
      const band = action.band;
      const sign = action.sourceSide;
      // Keep the bassist's feet anchored despite the extra padding in his sheet.
      const bassX = p.x - sign * 129;
      const bassSize = 80;
      const bassY = p.y + 33 - bassSize / 2;
      if (band === 4 && age >= finale.rest) {
        const bow = !reduce && age >= finale.bow && age < finale.rise ? 1 : 0;
        c.save();
        if (!reduce) c.globalAlpha *= Math.max(0, Math.min(1, (finale.end - age) / 0.26));
        sprite(guitar, bow ? 15 : 12, p.x - sign * 65, p.y - 9, 72, sign);
        sprite(vocal, 4 + bow, p.x + sign * 61, p.y - 10, 70, -sign, 3);
        sprite(ending, 2 + bow, bassX, bassY, bassSize, sign, 2);
        if (bow) sprite(ending, 1, p.x, p.y - 1, 88, 1, 2);
        else sprite(drums, 7, p.x, p.y - 6, 88);
        c.restore();
        return;
      }
      const chord = band === 4 && age >= finale.chord;
      const frame = reduce ? 1 : chord ? 3 : Math.floor(age / bandBeat) % 4;
      const hit = chord || age % bandBeat >= bandBeat / 2;
      const pose = reduce ? 1 : hit ? (frame % 2 ? 2 : 1) : 0;
      sprite(guitar, 12 + frame, p.x - sign * 65, p.y - 9, 72, sign);
      if (band >= 3) sprite(vocal, frame, p.x + sign * 61, p.y - 10, 70, -sign, 3);
      if (band === 4) sprite(bass, frame, bassX, bassY, bassSize, sign);
      c.save();
      if (!reduce && s.hurt && Math.sin(t * 38) > 0) c.globalAlpha = 0.65;
      const cell = drums.width / 4;
      c.drawImage(drums, pose * cell, band >= 2 ? cell : 0, cell, cell,
        Math.round(p.x) - 44, Math.round(p.y) - 50, 88, 88);
      // Flash the struck drum head, alternating the two kicks on eighth notes.
      if (!reduce && action.beat > 0) {
        const gap = band === 1 ? bandBeat : bandBeat / 2;
        const since = age - (bandBeat / 2 + (action.beat - 1) * gap);
        if (since >= 0 && since < 0.12) {
          const kickX = band === 1 ? 0 : action.beat % 2 ? -15 : 15;
          c.beginPath();
          c.arc(p.x + kickX, p.y + 17, 8 + since * 35, 0, Math.PI * 2);
          c.globalAlpha *= (1 - since / 0.12) * 0.85;
          c.strokeStyle = "#ffce76";
          c.lineWidth = 2;
          c.stroke();
        }
      }
      c.restore();
      return;
    }
    if (skill === friends || skill === pin)
      face = action.target.x < p.x ? -1 : 1;
    if (skill === friends) {
      const { x, y } = action.target;
      const kick = age > 0.14 && age < 0.39;
      const thrust = age > 0.37 && age < 0.63;
      sprite(mura, kick ? 14 : 3, x - (kick && !reduce ? 27 : 36), y - 9, 70);
      sprite(chi, thrust ? 5 : 4, x + (thrust && !reduce ? 27 : 36), y - 9, 70, -1);
      frame = age < 0.56 ? 13 : 6;
    } else if (skill === quarrel) {
      sprite(kawa, step, p.x + 46, p.y - 10, 70, -1);
      face = 1;
      frame = age < 0.35 ? 15 : 13;
    } else if (skill === ito) {
      frame = 12;
      for (let i = -2; i <= 2; i++) {
        c.save();
        c.translate(p.x + i * 19, p.y - 54 + Math.abs(i) * 3);
        c.rotate(i * 0.2);
        c.fillStyle = "#fff0cd";
        c.fillRect(-8, -11, 16, 22);
        c.fillStyle = ["#8a3d68", "#2a727c", "#905023", "#475184", "#206440"][
          i + 2
        ];
        c.fillRect(-7, -10, 14, 20);
        c.fillStyle = "#fff";
        c.textAlign = "center";
        c.font = "bold 10px monospace";
        c.fillText(String(50 + i * 21), 0, 3);
        c.restore();
      }
    } else if (skill === traps) frame = 8;
    else if (skill === meal) frame = age < 0.55 ? 9 : 10;
    else if (skill === wedding) {
      frame = 11;
      c.save();
      c.translate(p.x - 42 * face, p.y - 69);
      c.fillStyle = "#fff6e2";
      for (const [x, y, r] of [
        [31 * face, 24, 2],
        [23 * face, 18, 4],
        [0, 0, 24],
      ]) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
      c.beginPath();
      c.arc(0, 0, 22, 0, Math.PI * 2);
      c.clip();
      c.drawImage(scenes, 385, 413, 197, 197, -23, -23, 46, 46);
      c.restore();
    } else if (skill === pin) {
      frame = age < 0.45 ? 14 : 5;
      if (!reduce && age < 0.2) {
        const u = age / 0.2;
        sprite(
          team,
          11,
          p.x + (action.target.x - p.x) * u,
          p.y - 28 + (action.target.y - p.y) * u,
          22,
        );
      }
    } else frame = 13;
  }
  if (s.spotlight.superMove.live(t))
    sprite(asa, step, p.x - face * 36, p.y - 13, 70, face);
  c.save();
  if (!reduce && s.hurt && Math.sin(t * 38) > 0) c.globalAlpha = 0.65;
  // Keep the torso over the hitbox when the barrel extends into the right gutter.
  const offset = [0, 1, 1, 0, 5, 8, 11, 3, 6, 1, 2, 2, 5, 4, 8, 2][frame];
  sprite(sheet, frame, p.x + face * offset, p.y - 10, 72, face);
  c.restore();
}
