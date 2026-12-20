import { coverMegu, coverMune, flightTime, kiss, outburst, squat } from "./barSkills";
import type { Shift } from "./game";


const heart = [
  "0110110", "1221221", "1232221", "1222221", "0122210", "0012100", "0001000",
];
export function drawOrders(c: CanvasRenderingContext2D, s: Shift, reduce: boolean) {
  for (const f of s.barSkills.flights) {
    const u = (s.time - f.start) / flightTime;
    if (u < 0 || u >= 1) continue;
    const x = f.from.x + (f.target.x - f.from.x) * u;
    const y = f.from.y + (f.target.y - f.from.y - 8) * u - (reduce ? 0 : 26 * Math.sin(Math.PI * u));
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (f.id === kiss) {
      heart.forEach((line, row) => {
        for (let i = 0; i < line.length; i++) {
          if (line[i] === "0") continue;
          c.fillStyle = line[i] === "1" ? "#751844" : line[i] === "2" ? "#ff4289" : "#fff1ef";
          c.fillRect(i * 3 - 10, row * 3 - 10, 3, 3);
        }
      });
    } else {
      c.fillStyle = "#412339";
      c.fillRect(-8, -10, 15, 21);
      c.fillRect(7, -5, 5, 12);
      c.fillStyle = "#ffb532";
      c.fillRect(-6, -6, 11, 15);
      c.fillStyle = "#fff6d0";
      c.fillRect(-8, -10, 15, 6);
      c.fillRect(-5, -6, 2, 11);
      c.fillRect(7, -3, 3, 8);
    }
    c.restore();
  }
}

// Four hand-off poses per action. The last row of Tomo's sheet holds
// the two sleeping poses for each coworker. All feet share a baseline.
export function barFrame(id: number, age: number, reduce: boolean) {
  if (id === squat) {
    if (reduce) return 2;
    const phase = age % 0.55;
    return age >= 1.1 || phase < 0.07 ? 0 : phase < 0.17 ? 1 : phase < 0.35 ? 2 : phase < 0.45 ? 3 : 0;
  }
  if (id === outburst) return reduce ? 6 : age < 0.1 ? 4 : age < 0.22 ? 5 : age < 0.64 ? 6 : 7;
  if (id === kiss) return reduce ? 10 : age < 0.08 ? 8 : age < 0.22 ? 9 : age < 0.47 ? 10 : 11;
  const start = id === coverMune ? 0 : 4;
  return start + (reduce ? 3 : age < 0.22 ? 0 : age < 0.55 ? 1 : age < 0.85 ? 2 : 3);
}

export function drawBarSkill(
  c: CanvasRenderingContext2D, s: Shift, sheet: HTMLImageElement,
  reduce: boolean, en: boolean, font: string,
) {
  const a = s.barSkills.action;
  if (!a) return;
  const { face, id } = a;
  const age = s.time - a.start;
  function sprite(frame: number, x = 0) {
    c.drawImage(sheet, frame % 4 * 80, Math.floor(frame / 4) * 80, 80, 80, x - 40, -49, 80, 80);
  }
  function label(line: string, color: string, x: number, y: number, size = 13) {
    c.save();
    c.translate(x, y);
    c.scale(face, 1);
    c.font = "bold " + size + "px " + font;
    c.textAlign = "center";
    c.lineWidth = 4;
    c.strokeStyle = "#211530";
    c.fillStyle = color;
    c.strokeText(line, 0, 0);
    c.fillText(line, 0, 0);
    c.restore();
  }
  c.save();
  c.translate(Math.round(s.p.x), Math.round(s.p.y));
  c.scale(face, 1);
  const frame = barFrame(id, age, reduce);
  if (id === squat) {
    label("・・・", "#dcd4ff", 0, frame === 2 ? -23 : -51);
  } else if (id === outburst) {
    if (age >= 0.18) label(en ? "I’ll literally kill you" : "フツーに殺しますよ", "#ff8199", 0, -55, 15);
  } else if (id === kiss) {
    label(en ? "Mwah!" : "ちゅっ", "#ff9fce", 0, -52);
  } else {
    const asleep = id === coverMegu ? 10 : 8;
    sprite(asleep + Number(!reduce && age >= 0.6), -46);
    label("zZ", "#b2ebff", -51, -32 - (reduce ? 0 : Math.floor(age * 4) % 3));
    const name = id === coverMegu ? "Megu" : "Mune";
    label(en ? "Covering for " + name : name + "の代打！", "#ffe6a1", 0, -54);
  }
  sprite(frame);
  c.restore();
}
