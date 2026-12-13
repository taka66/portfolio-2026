import { useState, useEffect } from "react";
import {
  avatars,
  character,
  portraits,
  type AvatarId,
  type Character,
} from "@/lib/santa/avatars";
import { PartyPhoto } from "./PartyPhoto";
import { play } from "./sound";
import s from "./workshop.module.css";

// Each guest brings a setup, a reply, and a punchline. No text goes to a server.
const scripts: Record<
  Character,
  [string, string, string, string, string, string]
> = {
  santa: [
    "今年は僕にも届くかな。",
    "何を頼んだの？",
    "有給。",
    "Think I’ll get a present?",
    "What did you ask for?",
    "Paid leave.",
  ],
  deer: [
    "帰り、乗ってく？",
    "ソリで？",
    "今日は電車。",
    "Need a ride home?",
    "By sleigh?",
    "Train tonight.",
  ],
  snow: [
    "ちょっと痩せたかも。",
    "暖炉から離れて！",
    "あ、足元が海だ。",
    "I’ve lost some weight.",
    "Step away from the fire!",
    "Oh. That puddle is me.",
  ],
  penguin: [
    "氷、足そうか？",
    "持ってきたの？",
    "うん。実家から。",
    "More ice?",
    "You brought ice?",
    "From home.",
  ],
  fox: [
    "その箱、何が入ってるの？",
    "開けてみる？",
    "しっぽでリボン結び直せるよ。",
    "What’s inside that box?",
    "Want to peek?",
    "I can retie the bow with my tail.",
  ],
  bear: [
    "春までひと眠りするね。",
    "ケーキは？",
    "やっぱり起きとく。",
    "Wake me up in spring.",
    "What about cake?",
    "I’m up.",
  ],
  cat: [
    "一曲、吹いてもいい？",
    "静かな曲でお願い。",
    "にゃー。",
    "Can I play a song?",
    "Something quiet, please.",
    "Meow.",
  ],
  rabbit: [
    "このケーキ、半分こね。",
    "大きい方をくれるの？",
    "耳の分は別腹だから。",
    "Let’s split this cake.",
    "I get the big slice?",
    "My ears get their own.",
  ],
  pigeon: [
    "まだ終電あるよね？",
    "もう始発だよ。",
    "じゃあ間に合った。",
    "Did I miss the last train?",
    "It’s the first train now.",
    "Perfect timing.",
  ],
  toast: [
    "起こしてくれてありがとう。",
    "もう夜だけど。",
    "じゃあ朝ごはん、明日で。",
    "Thanks for waking me.",
    "It’s evening already.",
    "Breakfast tomorrow, then.",
  ],
  capy: [
    "いい湯だったよ。",
    "そこ、パンチボウルだよ。",
    "柚子かと思った。",
    "Lovely hot bath.",
    "That’s the punch bowl.",
    "I wondered about the oranges.",
  ],
  sushi: [
    "無の境地に着いた。",
    "わさび、平気？",
    "涙は出る。",
    "I’ve reached inner peace.",
    "Even with wasabi?",
    "The tears remain.",
  ],
  alien: [
    "地球の冬ってきれい。",
    "お土産は決めた？",
    "この星、包める？",
    "Earth is beautiful.",
    "Found a souvenir?",
    "Can you wrap this planet?",
  ],
  radish: [
    "ダンス、教えようか？",
    "その足さばき、どうやるの？",
    "まず土から抜けます。",
    "Want a dance lesson?",
    "How do you move like that?",
    "First, get out of the soil.",
  ],
  pudding: [
    "緊張してないよ。",
    "ずっと震えてるけど。",
    "そういう素材なの。",
    "I’m not nervous.",
    "You’re shaking.",
    "That’s just my texture.",
  ],
  shrimp: [
    "今年の業績を発表します。",
    "拍手の準備できたよ。",
    "衣が前年比二倍です。",
    "Our annual results are in.",
    "Ready to applaud.",
    "Breading has doubled.",
  ],
};
const encore: Record<
  Character,
  [string, string, string, string, string, string, string, string]
> = {
  santa: [
    "何日にしたの？",
    "二十四日の夜。",
    "代わりは誰が？",
    "……今、目が合ったね。",
    "Which day?",
    "Christmas Eve.",
    "Who’s covering?",
    "Funny you should ask.",
  ],
  deer: [
    "ソリはどうしたの？",
    "駅前にとめた。",
    "駐車券ある？",
    "角に挟んでたのに。",
    "Where’s the sleigh?",
    "At the station.",
    "Got the parking ticket?",
    "It was between my antlers.",
  ],
  snow: [
    "バケツ持ってくる！",
    "青いのにして。",
    "色、そんなに大事？",
    "あれ、僕の帽子。",
    "I’ll grab a bucket!",
    "The blue one, please.",
    "Why blue?",
    "That’s my hat.",
  ],
  penguin: [
    "手紙も来てたよ。",
    "母さんからだ。",
    "なんて書いてある？",
    "『ちゃんと冷やしてる？』",
    "You got a letter, too.",
    "It’s from Mum.",
    "What does it say?",
    "“Are you keeping cool?”",
  ],
  fox: [
    "もう結び目が動いてる。",
    "箱の中に何かいるよ！",
    "しっぽ、何本ある？",
    "あ、一本巻き込んだ。",
    "That knot just moved.",
    "Something’s alive in there!",
    "Count your tails.",
    "Oh. I tied one in.",
  ],
  bear: [
    "目、閉じてるよ。",
    "耳は起きてるよ。",
    "じゃあ、いただきま…",
    "今フォークの音したよね？",
    "Your eyes are shut.",
    "My ears are awake.",
    "I’ll just take a bite…",
    "Was that a fork?",
  ],
  cat: [
    "今の、楽器の音？",
    "口で言った。",
    "そのラッパは？",
    "マイク。",
    "Was that the trumpet?",
    "That was me.",
    "What’s the trumpet for?",
    "It’s my microphone.",
  ],
  rabbit: [
    "いちごは一個だね。",
    "じゃんけんしよう。",
    "じゃんけん、ぽん！",
    "耳が勝手にチョキ出した。",
    "Only one strawberry.",
    "Rock, paper, scissors?",
    "Ready, set, go!",
    "My ears picked scissors.",
  ],
  pigeon: [
    "駅まで飛んだら？",
    "今日は飛べないの。",
    "羽、どうしたの？",
    "改札にタッチするのが好きで。",
    "Why not fly home?",
    "I’m taking the train.",
    "Sore wings?",
    "I like the beep at the gate.",
  ],
  toast: [
    "バターは塗る？",
    "今日はいいや。",
    "じゃあ、ジャム？",
    "この焼き色、見せたいんだ。",
    "Butter?",
    "Not today.",
    "Jam, then?",
    "I’m showing off my tan.",
  ],
  capy: [
    "そろそろ上がろうか。",
    "あと五分だけ。",
    "頭のみかん、落ちるよ。",
    "浮いたら上がる。",
    "Time to get out?",
    "Five more minutes.",
    "Your orange is slipping.",
    "I’ll get out when it floats.",
  ],
  sushi: [
    "お茶どうぞ。",
    "ありがとう。落ち着いた。",
    "今、一周した？",
    "ここ、回転するんだ。",
    "Have some tea.",
    "Much better.",
    "Did you just go past twice?",
    "This table rotates.",
  ],
  alien: [
    "包装紙が足りないよ。",
    "じゃあリボンだけ。",
    "何色にする？",
    "赤道に合わせて、赤。",
    "We’re out of wrapping paper.",
    "Just a ribbon, then.",
    "How long?",
    "About one equator.",
  ],
  radish: [
    "抜けたよ！ 次は？",
    "くるっと一回転。",
    "そのまま着地？",
    "しまった、また植わった。",
    "I’m out! Now what?",
    "One quick spin.",
    "And land?",
    "Oops. Planted again.",
  ],
  pudding: [
    "音楽、止めてみる？",
    "……。",
    "まだ踊ってるね。",
    "さっきの一曲目の揺れだよ。",
    "Shall I stop the music?",
    "…",
    "Still dancing?",
    "I’m still wobbling from song one.",
  ],
  shrimp: [
    "中身のほうは？",
    "現状維持です。",
    "来年の目標は？",
    "しっぽまで黒字です。",
    "And the shrimp inside?",
    "Holding steady.",
    "Next year’s goal?",
    "Profit from head to tail.",
  ],
};

const dessert: Record<Character, [string, string]> = {
  santa: ["有給よりうれしい。", "Better than a day off."],
  deer: ["これで北極まで走れる！", "Now I can run to the Pole!"],
  snow: ["冷凍庫で一緒に食べよう。", "Let’s eat in the freezer."],
  penguin: ["冷やすのは任せて。", "I’ll keep it chilled."],
  fox: ["しっぽにクリームついてる？", "Is there cream on my tail?"],
  bear: ["おかわりまで起きてる。", "I’ll stay up for seconds."],
  cat: ["お礼にもう一曲。にゃー。", "An encore for you. Meow."],
  rabbit: ["耳の分もある！", "You remembered my ears!"],
  pigeon: ["始発も逃しそう。", "I might miss the first train too."],
  toast: ["パン仲間だ。", "A fellow baked good!"],
  capy: ["お風呂上がりにちょうどいいね。", "Perfect after a soak."],
  sushi: ["煩悩がひとつ増えました。", "One more earthly desire."],
  alien: ["地球に住みます。", "I’m moving to Earth."],
  radish: ["踊るときはお皿を持っててね。", "Hold my plate while I dance."],
  pudding: ["隣に並べないで。食べられる。", "Don’t put us on the same plate!"],
  shrimp: ["経費で落ちます。", "We can expense this."],
};
export default function Guests({
  cast,
  en,
  leave,
}: {
  cast: AvatarId[];
  en: boolean;
  leave: () => void;
}) {
  const [turn, advance] = useState(0);
  const [first] = useState(() =>
    Math.floor(Math.random() * Math.max(cast.length, avatars.length)),
  );
  const list =
    cast.length > 1
      ? cast
      : cast.length
        ? [cast[0], ...avatars.filter((id) => id !== character(cast[0]))]
        : avatars;
  const scene = Math.floor(turn / 7),
    line = turn % 7;
  const index =
    cast.length === 1 && scene % 2 === 0 ? 0 : (first + scene) % list.length;
  const a = list[index],
    b =
      cast.length === 1 && index !== 0
        ? cast[0]
        : list[
            (index +
              1 +
              ((first +
                Math.floor(scene / list.length) +
                (cast.length === 1 ? scene : 0)) %
                (list.length - 1))) %
              list.length
          ];
  const right = line % 2 === 1;
  const speaker = character(right ? b : a);
  const [cakeScene, give] = useState(-1);
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const story = character(a);
  const say =
    cakeScene === scene && line === 6
      ? dessert[story][Number(en)]
      : line < 3
        ? scripts[story][line + (en ? 3 : 0)]
        : encore[story][line - 3 + (en ? 4 : 0)];
  const duration =
    line === 5
      ? 5100
      : Math.max(line === 6 ? 3950 : 2800, 1600 + say.length * (en ? 58 : 125));
  useEffect(() => {
    function update() {
      setVisible(!document.hidden);
    }
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    if (!auto || !visible || !ready) return;
    const timer = window.setTimeout(() => advance(turn + 1), duration);
    return () => clearTimeout(timer);
  }, [turn, duration, auto, visible, ready]);
  const next = () => {
    play("glass", turn);
    advance(turn + 1);
  };
  return (
    <div className={s.chat}>
      <button
        type="button"
        className={s.table}
        onClick={next}
        aria-label={en ? "Continue conversation" : "会話を進める"}
      >
        <PartyPhoto
          cast={[a, b]}
          ready={setReady}
          date=""
          take={scene}
          duet
          en={en}
        />
      </button>
      <div className={s.line} data-right={right} aria-live="polite">
        <small>
          {portraits[speaker][Number(en)]}　{line + 1} / 7
        </small>
        <div>{say}</div>
      </div>
      <div className={s.menu}>
        <button
          type="button"
          aria-label={en ? "Back to workbench" : "仕事部屋に戻る"}
          onClick={leave}
        >
          {en ? "Back" : "戻る"}
        </button>
        <button
          type="button"
          aria-pressed={auto}
          onClick={() => setAuto((v) => !v)}
        >
          {auto ? (en ? "Ⅱ Pause" : "Ⅱ 一時停止") : en ? "▷ Play" : "▷ 再生"}
        </button>
        {line === 5 && (
          <button
            type="button"
            className={s.cake}
            onClick={() => {
              give(scene);
              next();
            }}
          >
            {en ? "Share cake" : "ケーキを渡す"}
          </button>
        )}
        <button type="button" onClick={next}>
          {line === 6
            ? en
              ? "Another story"
              : "次のお話"
            : en
              ? "Next"
              : "つづき"}
          　→
        </button>
      </div>
    </div>
  );
}
