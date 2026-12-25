import { walkCell } from "./walk";

// Save indices match the original seen mask. Append new roles at the end.
export const profiles = [
  {
    name: ["終電ダッシュ", "Sprinter"],
    skin: 8,
    quote: ["まだ間に合うって！", "I can still make it!"],
    tip: [
      "駅とは逆の方向に猛ダッシュ。正面を空けて横にかわそう。",
      "Runs full tilt away from the station. Step aside.",
    ],
  },
  {
    name: ["仲間を呼ぶ客", "Host"],
    skin: 11,
    quote: ["あと四人、入れる？", "Room for four more?"],
    tip: [
      "近づくと四方から仲間を呼ぶ。囲まれる前に距離を取ろう。",
      "Calls four friends from different directions. Keep an escape route.",
    ],
  },
  {
    name: ["テキーラおじさん", "Tequila"],
    skin: 10,
    quote: ["一杯は一杯だろ？", "A shot’s a drink, right?"],
    tip: [
      "近づくと3秒間、足元がふらつく。壁際での乾杯に注意。",
      "Makes you stagger for 3 seconds. Avoid getting cornered.",
    ],
  },
  {
    name: ["マイク独占", "Singer"],
    skin: 14,
    quote: ["最後にサビだけ！", "Just the chorus!"],
    tip: [
      "近づくとマイクが飛んでくる。床の予告を見て動こう。",
      "Watch the floor markers and dodge the flying mic.",
    ],
  },
  {
    name: ["寝落ち", "Sleeper"],
    skin: 6,
    quote: ["目ぇ閉じてるだけ。", "Just resting my eyes."],
    tip: [
      "7秒間その場で寝る。寝相が悪くて当たり判定が広がる。",
      "Falls asleep for 7 seconds and takes up more space.",
    ],
  },
  {
    name: ["泣き上戸", "Weeper"],
    skin: 12,
    quote: ["この曲、あのときの……", "This was our song…"],
    tip: [
      "涙で6秒間、床に水たまりができる。踏むと足が遅くなる。",
      "Leaves a puddle for 6 seconds. Walk around it to stay quick.",
    ],
  },
  {
    name: ["自称DJ", "DJ thief"],
    skin: 17,
    quote: ["USB持ってきたよ。", "I brought my USB stick."],
    tip: [
      "ブースに割り込むと、DJタイムが少なくとも10秒お預けになる。",
      "Takes over the decks and delays DJ time by at least 10 seconds.",
    ],
  },
  {
    name: ["元カノ", "Ex"],
    skin: 7,
    quote: ["へえ、まだここにいるんだ。", "Oh, you still come here."],
    tip: [
      "目が合うと一瞬、足が止まりかける。逃げ道は広めに。",
      "Slows you briefly. Give yourself room to move.",
    ],
  },
  {
    name: ["撮影中", "Streamer"],
    skin: 9,
    quote: ["あ、今のもう一回！", "Can you do that again?"],
    tip: [
      "近づくとフラッシュをたく。慌てずにそのまま抜けよう。",
      "Sets off a camera flash up close. Keep moving.",
    ],
  },
  {
    name: ["水だけ", "Water only"],
    skin: 16,
    quote: ["氷も抜きで。", "No ice, either."],
    tip: [
      "投げたボトルの直撃が効きにくい。範囲攻撃で巻き込もう。",
      "Shrugs off direct bottle hits. Use area attacks.",
    ],
  },
  {
    name: ["名刺を配る社長", "Business cards"],
    skin: 10,
    quote: ["裏に携帯、書いといたから。", "My number’s on the back."],
    tip: [
      "横一列に3か所を狙ってくる。縦に動くとかわしやすい。",
      "Targets three spots in a row. Dodge up or down.",
    ],
  },
  {
    name: ["会計を渋る客", "Tab dodger"],
    skin: 11,
    quote: ["先に帰ったやつが払ったよね？", "Didn’t my friend pay?"],
    tip: [
      "一度だけ体力を半分まで戻し、足も速くなる。会計は最後まで。",
      "Comes back once at half health and moves faster. Finish the job.",
    ],
  },
  {
    name: ["黒パーカーの巨漢", "Heavyweight"],
    skin: 18,
    quote: ["もう一杯だけ……", "Just one more…"],
    tip: [
      "突進は横へ。飲んで赤くなったら着地点を離れよう。寝ている間は触れても平気。",
      "Sidestep the charge. Leave the landing circle when he turns red. He is harmless while asleep.",
    ],
  },
  {
    name: ["モヒカンのギタリスト", "Mohawk guitarist"],
    skin: 19,
    quote: ["もう一曲いく？", "One more song?"],
    tip: [
      "投げたモヒカンは戻ってくる。アコギを構えたら音符の間を抜けよう。",
      "Watch for the returning mohawk. Slip between the notes when he strums.",
    ],
  },
  {
    name: ["犬連れのワインおじさん", "Wine & Maltese"],
    skin: 20,
    quote: ["あずき、行っといで！", "Go get 'em, Azuki!"],
    tip: [
      "ワインをひと口飲んで指をさすと、マルチーズが飛びかかる。点線が見えたら横に避けよう。帰り道は安全。",
      "After a sip he points and his Maltese pounces. Sidestep the dotted line. The return trip is safe.",
    ],
  },
  {
    name: ["赤髪のソフビ作家", "Vinyl toy artist"],
    skin: 21,
    quote: ["バスカーのソーダ割りと、こいつを一体！", "One Busker highball and one of these!"],
    tip: [
      "描いたソフビが紙から飛び出して飛び蹴り！ 絵を見せたら着地点の円から離れよう。",
      "His sketch springs to life! Leave the marked circle before the toy lands its flying kick.",
    ],
  },
  {
    name: ["赤縁のシャンパンダンサー", "Champagne dancer"],
    skin: 22,
    quote: ["ひと口だけね。……キィヤァァ！", "Just a sip… EEEEEEK!"],
    tip: [
      "奇声を上げたら怒涛の10ステップ！ 横に避けて、最後の踏み込みからも離れよう。",
      "Her shriek signals ten wild steps! Sidestep the rush and keep clear of the final stomp.",
    ],
  },
  {
    name: ["豹柄の他店スタッフ", "Off-duty bartender"],
    skin: 23,
    quote: ["店終わったから寄っちゃった。生ひとつ！", "Just finished my shift. A beer, please!"],
    tip: [
      "カウンターで挨拶して、3杯飲むと敵になる。松葉杖を振りかぶったら横に避けよう。",
      "After a hello and three beers, he joins the fight. Sidestep when he raises his crutch.",
    ],
  },
  {
    name: ["美髪のロン毛兄さん", "Silky-haired regular"],
    skin: 24,
    quote: ["ちょっと髪、邪魔だな。", "Let me get my hair out of the way."],
    tip: [
      "髪をかき上げたら回転攻撃の合図。円の外に逃げて、髪を整える隙を狙おう。",
      "When he brushes his hair back, leave the circle. Strike while he fixes his hair after the spin.",
    ],
  },
  {
    name: ["外回りのストライカー", "Sales striker"],
    skin: 25,
    quote: ["今日、あと一本決めたいんですよ。", "Just one more goal to hit my quota."],
    tip: [
      "ボールを足裏で止めたらシュートの合図。狙いが決まったら予告線の横へ逃げよう。",
      "He locks his aim when he traps the ball. Step off the line before he shoots.",
    ],
  },
  {
    name: ["指差しツッコミ番長", "The heckler"],
    skin: 26,
    quote: ["そこ、聞き捨てならんなあ。", "Hold on a second!"],
    tip: [
      "のけぞってから指を差し、扇形にツッコミを飛ばす。横へ逃げて、帽子を直す間に反撃しよう。",
      "Dodge sideways before he points and shouts. Strike while he adjusts his cap.",
    ],
  },
  {
    name: ["Daisuke", "Daisuke"],
    skin: 27,
    quote: ["お待ちどう！ そっち投げるで！", "Order up! Catch!"],
    tip: [
      "ラーメン、寿司、焼肉、ガパオの順に作って投げる。片脚を上げたら予告線を外し、ポーズを決めている間に反撃！",
      "He cooks ramen, sushi, grilled beef and Thai basil rice in turn. Dodge the lines when he lifts a knee, then strike while he poses!",
    ],
  },
  {
    name: ["Rio", "Rio"], skin: 28,
    quote: ["おつかれ！ 一曲いい？", "Hey! One song?"],
    tip: ["エレキを弾き、顔を上げて叫ぶと音符が3方向に飛ぶ。間を抜けよう。", "Slip between the three notes when she looks up and screams."],
  },
  {
    name: ["Nana", "Nana"], skin: 29,
    quote: ["Tai、もう一杯！", "Another round, Tai!"],
    tip: ["店内ではTaiと5杯飲んでから、ほかのステージではすぐに踊り出す。最後の一歩は大きく離れよう。", "At the bar she drinks five rounds with Tai first. Elsewhere she attacks right away. Keep clear of her final step."],
  },
  {
    name: ["ワイン好きのドラマー", "Wine-loving drummer"], skin: 30,
    quote: ["一杯いく？ その前にワン、ツー！", "A glass? First, one, two!"],
    tip: [
      "ドラムは足元を狙う3連打。最後のシンバルは広範囲！ ボトルを振りかぶったら予告線の横へ。",
      "Keep moving for three beats. The crash hits a wider area! Sidestep the line when he raises the wine bottle.",
    ],
  },
  {
    name: ["あみぐるみ作家", "Yarn artist"], skin: 31,
    quote: ["次はどの子を編もうかな？", "Who should I knit next?"],
    tip: [
      "ネコは一直線に突進。ウサギは左右に跳ねるので中央へ。カエルが跳んだら着地点から離れよう。",
      "Sidestep the cat, slip between the two bunnies and leave the frog’s landing circle.",
    ],
  },
  {
    name: ["米大学アメフト部員", "College linebacker"], skin: 32,
    quote: ["SET! HUT!", "SET! HUT!"],
    tip: [
      "SET! でタックルの方向が決まる。赤い線から横に逃げて、止まったところを狙おう。",
      "He locks on at SET! Sidestep the red line and strike while he skids to a stop.",
    ],
  },
] as const;
export type RegularType = "hoodie" | "mohawk" | "maltese" | "artist" | "dancer" | "leopard" | "longhair" | "striker" | "heckler" | "daisuke" | "rio" | "nana" | "drummer" | "knitter" | "linebacker";
export const extraSkins = new Map<number, RegularType>([
  [18, "hoodie"],
  [19, "mohawk"],
  [20, "maltese"],
  [21, "artist"],
  [22, "dancer"],
  [23, "leopard"],
  [24, "longhair"],
  [25, "striker"],
  [26, "heckler"],
  [27, "daisuke"],
  [28, "rio"],
  [29, "nana"],
  [30, "drummer"],
  [31, "knitter"],
  [32, "linebacker"],
]);
export const djThief = 6;
export const firstExtra = profiles.findIndex((p) => extraSkins.has(p.skin));
export const roles = profiles.map((p) => p.name);

export function guestFrame(skin: number, step: number) {
  const sheet = extraSkins.get(skin);
  if (sheet) {
    const phase = Math.floor(step) % 4;
    const frame = sheet === "linebacker" ? [0, 5, 7, 9][phase] :
      sheet === "knitter" ? [5, 8, 9, 10][phase] :
      sheet === "drummer" ? [0, 4, 5, 6][phase] :
      sheet === "daisuke" ? [4, 8, 10, 11][phase] :
      sheet === "heckler" ? [6, 7, 9, 10][phase] :
      sheet === "striker" ? 4 + phase :
      sheet === "longhair" ? [0, 4, 5, 6][phase] :
      sheet === "artist" || sheet === "dancer" ? 8 + phase : phase;
    return { frame, steps: false, sheet };
  }
  const cell = walkCell(skin, step);
  const frame = cell >= 0 ? cell : skin < 8 ? skin + 4 : skin - 8;
  return { frame, steps: cell >= 0 };
}
export function counts(value?: unknown) {
  return profiles.map((_, i) => {
    const n = Array.isArray(value) ? value[i] : 0;
    return Number.isSafeInteger(n) && n >= 0 ? Number(n) : 0;
  });
}
export function addCounts(base: readonly number[], delta: readonly number[]) {
  return base.map((n, i) => Math.min(Number.MAX_SAFE_INTEGER, n + delta[i]));
}
export function mergeCounts(
  stored: number[],
  previous: number[],
  next: number[],
) {
  return addCounts(
    stored.map((n, i) => Math.max(n, previous[i])),
    next.map((n, i) => Math.max(0, n - previous[i])),
  );
}
