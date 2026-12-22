import type { Shift, Point } from "./game";
import {
  rushNaoto,
  slamNaoto,
  chug,
  beer,
  fightKai,
  shoutName,
  fightMura,
  cheersMura,
  finishLine,
} from "./naoto";

export function drawNaoto(
  c: CanvasRenderingContext2D,
  s: Shift,
  base: HTMLImageElement,
  skills: HTMLImageElement,
  reduce: boolean,
) {
  const { p, naoto, time } = s,
    a = naoto.action,
    face = a?.face ?? s.face;
  function sprite(
    sheet: HTMLImageElement,
    frame: number,
    pos: Point = p,
    dir = face,
    size = 86,
    lift = 0,
  ) {
    const cell = sheet.naturalWidth / 4;
    c.save();
    c.translate(Math.round(pos.x), Math.round(pos.y + 27 - lift));
    c.scale(dir, 1);
    c.drawImage(
      sheet,
      (frame % 4) * cell,
      Math.floor(frame / 4) * cell,
      cell,
      cell,
      -size / 2,
      -size,
      size,
      size,
    );
    c.restore();
  }
  if (time - naoto.lastBeat < 0.23) {
    sprite(base, time - naoto.lastBeat < 0.15 ? 15 : 14);
    return;
  }
  if (!a) {
    sprite(base, s.moving ? Math.floor(s.stride) % 4 : 0);
    return;
  }
  const e = time - a.start;
  const partner = (frame: number, x: number) =>
    sprite(skills, frame, { x: p.x + face * x, y: p.y }, -face, 76);
  switch (a.id) {
    case rushNaoto:
      sprite(base, e < 0.24 ? 4 : e < 0.56 ? 5 + (Math.floor(e * 14) % 2) : 7);
      break;
    case slamNaoto:
      sprite(
        base,
        e < 0.16 ? 4 : e < 0.5 ? 14 : 15,
        p,
        face,
        86,
        !reduce && e > 0.16 && e < 0.5
          ? 26 * Math.sin(((e - 0.16) / 0.34) * Math.PI)
          : 0,
      );
      break;
    case chug:
      sprite(
        base,
        e < 0.25
          ? 8
          : e < 0.66
            ? 9
            : a.sleep
              ? e < 0.94
                ? 10
                : 11
              : 12 + (Math.floor(e * 8) % 2),
      );
      break;
    case beer:
      sprite(skills, e < 0.25 ? 0 : e < 0.87 ? 1 : 2);
      break;
    case fightKai: {
      const beat = Math.floor((e + 0.1) / 0.38),
        hit = (e + 0.1) % 0.38 < 0.18;
      partner(hit && beat % 2 ? 7 : 6, hit ? 48 : 63);
      sprite(skills, hit && beat % 2 ? 5 : 4);
      break;
    }
    case shoutName:
      sprite(skills, e < 0.25 ? 8 : 3);
      break;
    case fightMura:
      if (e < 0.8)
        sprite(
          skills,
          9,
          { x: a.origin.x - 54 * face, y: a.origin.y },
          face,
          78,
        );
      if (e < 0.46) sprite(skills, 8, p, -face);
      else
        sprite(
          base,
          e < 0.8 ? 14 : 15,
          p,
          -face,
          86,
          !reduce && e < 0.8 ? 20 * Math.sin(((e - 0.46) / 0.34) * Math.PI) : 0,
        );
      break;
    case cheersMura:
      partner(10, 54 + Math.round(12 * Math.max(0, 1 - e / 0.55)));
      sprite(skills, 11);
      break;
    case finishLine:
      sprite(
        skills,
        e < 0.42 ? 12 : 13,
        p,
        face,
        86,
        reduce || e < 0.42 ? 0 : Math.abs(Math.sin(e * 13)) * 7,
      );
      if (e >= 0.42 && e < 1.34)
        sprite(
          skills,
          14 + (Math.floor(e * 12) % 2),
          naoto.horse(a, time),
          face,
          80,
        );
      break;
  }
}
