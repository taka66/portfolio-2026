import type { Shift } from "./game";
import { room } from "./tomoPlayer";

export const setlog = room + 1;
export const setlogCard = [
  "Setlog・真顔の乾杯",
  "Setlog: Poker Face",
  "真顔の自撮りに返信が来ると8秒間攻撃力＋20／30／40%＆4回援護。返信なしなら次回確定",
  "Replies grant +20/30/40% power for 8s and four assists. No reply? The next is guaranteed.",
] as const;

const reply = 1.8;
const duration = 8;
const photoEnd = 3.4;

export class Setlog {
  private start = -Infinity;
  private corner?: { left: boolean; bottom: boolean };
  private sent = false;
  private unanswered = false;
  private hits = 0;
  private bonus = 0;
  private until = 0;

  multiplier(time: number) {
    return time < this.until ? 1 + this.bonus / 100 : 1;
  }

  tick(s: Shift, source: number) {
    const level = s.upgrades[setlog];
    const t = s.time;
    if (!level || !(s.isAsa || s.isKawa) || s.encore.cut) return;
    if (t - this.start >= 20) {
      if (
        s.spotlight.active ||
        t < s.spotlight.cutUntil ||
        !s.guests.some((g) => g.hp > 0)
      )
        return;
      this.start = t;
      this.corner = undefined;
      this.unanswered = !this.unanswered && s.random() < 0.25;
      this.sent = false;
      this.hits = 0;
      s.sound("glass");
    }
    const age = t - this.start;
    if (!this.sent && age >= 0.65) {
      this.sent = true;
      s.sound("pop");
    }
    if (this.unanswered || age < reply || age >= reply + duration) return;
    if (this.hits === 0) {
      this.bonus = 10 + 10 * level;
      this.until = this.start + reply + duration;
      s.sound("phone");
      s.fx(
        { x: s.p.x, y: s.p.y - 35 },
        50,
        "#ffdb71",
        "ATK +" + this.bonus + "%",
        0.75,
      );
    }
    if (age < reply + this.hits * 2 || this.hits >= 4) return;
    this.hits++;
    let distance = Infinity;
    let target;
    for (const g of s.guests) {
      const d = Math.hypot(g.x - s.p.x, g.y - s.p.y);
      if (g.hp > 0 && d < distance) {
        target = g;
        distance = d;
      }
    }
    if (!target) return;
    const at = { x: target.x, y: target.y };
    s.fx(
      at,
      68,
      s.isAsa ? "#ffba58" : "#65eaff",
      s.isAsa ? "Kawa ♪" : "Asa ♫",
      0.47,
    );
    s.sound(s.isAsa ? "strum" : "bass");
    for (const g of s.guests) {
      if (g.hp > 0 && Math.hypot(g.x - at.x, g.y - at.y) <= 68 + g.r)
        s.damage(g, s.power, source);
    }
  }

  draw(
    c: CanvasRenderingContext2D,
    s: Shift,
    sheet: HTMLImageElement,
    w: number,
    h: number,
    px: number,
    py: number,
    reduce: boolean,
    en: boolean,
    font: string,
  ) {
    const age = s.time - this.start;
    if (age >= reply + duration || s.encore.cut) return;
    const compact = age >= photoEnd;
    if (compact && this.unanswered) return;
    const noReply = this.unanswered && age >= reply;
    const size = Math.floor(Math.min(112, w * 0.29, h * 0.22));
    const width = compact ? 148 : 2 * size + 24;
    // Camera tracking can put the player a fraction of a pixel either side of center.
    // Pick once per activation and keep the same edges when the photo collapses.
    const corner = this.corner ??= {
      left: px > w / 2 + 1,
      bottom: py < h / 2 - 1,
    };
    const x = corner.left ? 12 : Math.round(w - width - 12);
    const height = compact ? 28 : size + 60;
    const y = corner.bottom ? Math.round(h - height - 52) : 54;
    const cyan = "#64f5e2",
      gold = "#ffcf70";
    c.save();
    c.translate(x, y);
    c.fillStyle = "#100e24ee";
    c.fillRect(0, 0, width, height);
    c.textAlign = "center";
    c.font = "bold 13px " + font;
    c.fillStyle = cyan;
    if (!compact) {
      c.fillText("Setlog", width / 2, 17);
      for (let i = 0; i < 2; i++) {
        const asa = i === 0 ? s.isAsa : s.isKawa;
        const left = 8 + i * (size + 8);
        const local = age - i * 1.1;
        c.fillStyle = asa ? cyan : gold;
        c.fillRect(left - 1, 24, size + 2, size + 2);
        if (local < 0 || (i === 1 && this.unanswered)) {
          c.fillStyle = "#292542";
          c.fillRect(left, 25, size, size);
          c.fillStyle = "#ffffff";
          c.fillText(noReply ? "—" : "...", left + size / 2, 25 + size / 2);
        } else {
          const cell = sheet.width / 2;
          c.drawImage(
            sheet,
            local >= 0.65 || reduce ? cell : 0,
            asa ? 0 : cell,
            cell,
            cell,
            left,
            25,
            size,
            size,
          );
        }
        c.fillStyle = "#100e24dd";
        c.fillRect(left, 25 + size - 19, size, 19);
        c.fillStyle = asa ? cyan : gold;
        c.fillText(asa ? "Asa" : "Kawa", left + size / 2, 25 + size - 5);
      }
    }
    c.fillStyle = noReply ? "#ffacac" : gold;
    const label = noReply
      ? en
        ? "NO REPLY"
        : "返信なし"
      : age < 0.65
        ? en
          ? "CHEERS"
          : "真顔で乾杯"
        : age < reply
          ? en
            ? "SENT →"
            : "送信済み →"
          : "ATK +" + this.bonus + "%  " + Math.ceil(this.until - s.time) + "s";
    c.fillText(label, width / 2, compact ? 18 : size + 47);
    if (age >= reply && !this.unanswered)
      c.fillRect(
        0,
        compact ? 25 : size + 57,
        (width * (this.until - s.time)) / duration,
        3,
      );
    c.restore();
  }
}
