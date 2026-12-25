import type { Guest, Point } from "./game";
import { profiles } from "./guests";
import { regulars } from "./night";

type Pair = readonly [string, string];
export type Cause = { name: Pair; tip: Pair; role?: number };
export type Hit = Cause & { at: number; amount: number; angle?: number; immunity: number };
const sidestep: Pair = ["予告線が出たら横に抜けよう。", "Move sideways when the aim line appears."];
const circle: Pair = ["着弾前に赤い円の外へ出よう。", "Leave the red circle before impact."];
export const causes = {
  contact: { name: ["客との接触", "Guest contact"], tip: ["囲まれる前に客の少ない方へ抜けよう。","Head for a gap before the crowd closes in."] },
  mic: { name: ["マイクの落下", "Mic drop"], tip: circle },
  fire: { name: ["焚き火", "Campfire"], tip: ["炎から距離を取ろう。","Keep clear of the flames."] },
  decks: { name: ["DJの衝撃波", "DJ shockwave"], tip: ["波の切れ目に入ろう。","Slip through a gap in the wave."] },
  car: { name: ["愛車の爆発", "Car explosion"], tip: ["車の改造を最大まで進めると爆発のダメージを防げる。","Max out the car mods to avoid blast damage."] },
  kai: { name: ["Kaiの投擲", "Kai's throw"], tip: circle },
  bike: { name: ["Tomoの自転車", "Tomo's bike"], tip: sidestep },
  climb: { name: ["Tomoの反転キック", "Tomo's flying kick"], tip: circle },
  tomo: { name: ["Tomoの攻撃", "Tomo's attack"], tip: circle },
  owner: { name: ["オーナーの飛び道具", "Boss projectile"], tip: ["軌道を見て戻ってくる弾にも注意しよう。","Watch the path for returning shots."] },
} as const;
const dishes: Pair[] = [["ラーメン","Ramen"],["寿司","Sushi"],["焼肉","Grilled beef"],["ガパオ","Gapao"]];
export function guestCause(g: Guest, special: boolean): Cause {
  const role = g.role, profile = role === undefined ? undefined : profiles[role];
  const name = profile?.name ?? regulars[g.regular ?? -1];
  if (!name) return causes.contact;
  const type = g.special?.type;
  const move: Pair = !special && type === "linebacker" && g.special?.action === "dash" ? ["タックル", "Tackle"]
    : !special ? (g.special?.action === "dash" ? ["突進","Charge"] : ["接触","Contact"])
    : type === "knitter" ? (g.special?.impact?.frame === 14 ? ["カエルの着地", "Frog landing"]
      : g.special?.impact?.frame === 13 ? ["跳ねるウサギ", "Bunny hop"] : ["ネコの突進", "Cat charge"])
    : type === "drummer" ? (g.special?.impact ? ["ワイン投げ", "Wine toss"] : ["ドラム連打", "Drum fill"])
    : type === "daisuke" ? dishes[(g.special?.impact?.frame ?? 12) - 12]
    : type === "rio" ? ["音符","Notes"] : type === "striker" ? ["シュート","Shot"]
    : type === "nana" ? ["ダンス","Dance"] : ["攻撃","Attack"];
  return { name: [name[0]+"・"+move[0],name[1]+" · "+move[1]], role, tip: profile?.tip ?? causes.contact.tip };
}
export function hitAngle(p: Point, origin?: Point) {
  if (origin && (origin.x !== p.x || origin.y !== p.y)) return Math.atan2(origin.y-p.y,origin.x-p.x);
}

// Rendering only. Ignore background tab gaps and use hysteresis to avoid flicker.
export class FrameBudget {
  light = false;
  private elapsed = 0;
  private frames = 0;
  private healthy = 0;
  sample(ms: number) {
    if (ms <= 0 || ms > 250) return;
    this.elapsed += ms;
    this.frames++;
    if (this.elapsed < 1000) return;
    const fps = 1000 * this.frames / this.elapsed;
    this.healthy = fps >= 54 ? this.healthy + 1 : 0;
    if (fps < 42) this.light = true;
    else if (this.healthy >= 4) this.light = false;
    this.elapsed = this.frames = 0;
  }
}
