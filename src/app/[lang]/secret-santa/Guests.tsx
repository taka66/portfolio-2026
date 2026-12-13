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
type Ending = [string, string, string, string, string, string, string];
const endings: Record<Character, [Ending, Ending]> = {
  santa: [
    [
      "何日にしたの？",
      "二十四日の夜。",
      "代わりの人、見つかった？",
      "うん。さっき採寸も済んだ。",
      "なんで僕の肩幅、知ってるの？",
      "その赤いの、ちょっと着てみて。",
      "ケーキ付きの夜勤です。",
    ],
    [
      "Which day?",
      "Christmas Eve.",
      "Found someone to cover?",
      "Yes. Even got the measurements.",
      "How do you know my jacket size?",
      "Try this red one on.",
      "Night shift comes with cake.",
    ],
  ],
  deer: [
    [
      "ソリはどうしたの？",
      "駅前の駐輪場。",
      "自転車しか置けないよ。",
      "だから今、駅から電話が。",
      "なんて？",
      "自転車にトナカイをつながないでって。",
      "迎えに来いって。ケーキ持って。",
    ],
    [
      "Where’s the sleigh?",
      "Bike rack at the station.",
      "That’s for bikes only.",
      "The station just called.",
      "What did they say?",
      "Please untie the reindeer from the bikes.",
      "Bring cake and collect your reindeer.",
    ],
  ],
  snow: [
    [
      "タオル持ってくる！",
      "待って、そこ踏まないで。",
      "そこも君なの？",
      "うん。端っこのほう。",
      "どこまでが君？",
      "今、廊下の角を曲がったとこ。",
      "お皿の下、僕のひじ。",
    ],
    [
      "I’ll get a towel!",
      "Careful where you step!",
      "Is that you too?",
      "Just the very edge.",
      "How far do you go?",
      "I just turned the corner in the hall.",
      "Your plate is on my elbow.",
    ],
  ],
  penguin: [
    [
      "大きな箱だね。",
      "母さん、心配性でさ。",
      "手紙も入ってるよ。",
      "ちゃんと冷やしてるかって？",
      "ううん。家の鍵、忘れてるよって。",
      "……氷の真ん中に見えるね。",
      "鍵が溶け出すまで、お茶にしよう。",
    ],
    [
      "Big delivery.",
      "Mum worries.",
      "There’s a note.",
      "Keep it chilled?",
      "No. You forgot your keys.",
      "I can see them. In the middle of the ice.",
      "Cake while we wait for the keys to thaw?",
    ],
  ],
  fox: [
    [
      "もう結び目が動いてる。",
      "中に何かいる！",
      "ちょっと右を向いて。",
      "わっ、箱も動いた。",
      "左を向いて。",
      "……ほどいて。僕のしっぽだ。",
      "ケーキより先にしっぽをほどいて。",
    ],
    [
      "That knot just moved.",
      "Something’s alive in there!",
      "Turn right.",
      "The box moved too!",
      "Now left.",
      "Untie me. That’s my tail.",
      "Free my tail first, then cake.",
    ],
  ],
  bear: [
    [
      "もう目、閉じてるよ。",
      "耳は起きてる。",
      "じゃあ一切れいただきま…",
      "フォーク、置いて。",
      "本当に寝てるの？",
      "寝言です。そっちは僕のいちごです。",
      "寝言です。もう一切れください。",
    ],
    [
      "Your eyes are shut.",
      "My ears are awake.",
      "I’ll just take a bite…",
      "Put the fork down.",
      "Are you really asleep?",
      "I’m sleep-talking. That’s my strawberry.",
      "I’m sleep-talking. Seconds, please.",
    ],
  ],
  cat: [
    [
      "今の、口で言った？",
      "うん。次は合奏ね。",
      "楽譜、読めないよ。",
      "大丈夫。一文字だけ。",
      "にゃ？",
      "はい、本番終わり。拍手！",
      "今の「にゃ」でケーキ稼いだね。",
    ],
    [
      "Did you just say that?",
      "Yep. Next up, a duet.",
      "I can’t read music.",
      "It’s just one word.",
      "Meow?",
      "And that’s a wrap! Take a bow.",
      "Our first paid gig. In cake.",
    ],
  ],
  rabbit: [
    [
      "いちごは一個だね。",
      "じゃんけんで決めよう。",
      "じゃんけん、ぽん！",
      "また負けた……。",
      "なんで出す前にわかるんだろう。",
      "耳でずっとチョキ出てた？",
      "よかった。耳にも参加賞だ。",
    ],
    [
      "Only one strawberry.",
      "Rock, paper, scissors?",
      "Ready, set, go!",
      "I lost again…",
      "I always know your move.",
      "Have my ears been showing scissors?",
      "A consolation slice for my ears!",
    ],
  ],
  pigeon: [
    [
      "駅まで飛んだら？",
      "もう駅にいるよ。",
      "え、どこ？",
      "時計の上。",
      "さっきから時報が鳴らないね。",
      "ごめん。ポッポー。",
      "ポッ……先にひと口いい？",
    ],
    [
      "Fly to the station!",
      "I’m already here.",
      "Where?",
      "On the clock.",
      "Why hasn’t it chimed yet?",
      "Sorry. Coo, coo!",
      "Coo… can I have a bite first?",
    ],
  ],
  toast: [
    [
      "朝は何時に起きる？",
      "七時。自動で飛び出すよ。",
      "便利な目覚ましだね。",
      "二度寝防止機能もある。",
      "寝過ごしたら？",
      "昨日まで、もう少し色白だった。",
      "二度寝したらチョコ味に見えるよ。",
    ],
    [
      "What time do you get up?",
      "Seven. I pop right up.",
      "Nice alarm clock.",
      "It even stops me hitting snooze.",
      "What if you sleep in?",
      "I used to be a lot paler.",
      "One snooze and I look like chocolate cake.",
    ],
  ],
  capy: [
    [
      "みんなの飲み物、どうしよう。",
      "もう一つボウルあるよ。",
      "そっちも湯気が出てるけど。",
      "熱いうちにどうぞ。",
      "この小さいタオルは？",
      "二名様でご予約ですよね？",
      "湯上がりセット、二名様ですね。",
    ],
    [
      "What will everyone drink?",
      "There’s another bowl.",
      "That one’s steaming too.",
      "Get in while it’s hot.",
      "Why the tiny towel?",
      "You booked a bath for two, right?",
      "Two bath and cake specials, coming up.",
    ],
  ],
  sushi: [
    [
      "一度、お皿から降りてみたら？",
      "もう少しで悟れそう。",
      "さっきもそう言ってたよ。",
      "何分くらい前？",
      "三周前。",
      "道理で。ずっと同じ景色だ。",
      "後ろのケーキ、二周目で消えたよ。",
    ],
    [
      "Try getting off that plate.",
      "I’m close to enlightenment.",
      "You said that before.",
      "How long ago?",
      "Three laps.",
      "So that’s why the scenery never changes.",
      "That cake disappeared on lap two.",
    ],
  ],
  alien: [
    [
      "包装紙が足りないよ。",
      "じゃあリボンだけ。",
      "長さは？",
      "赤道一周で。",
      "持って帰って、どこに置くの？",
      "ここ。僕が引っ越してくる。",
      "ここ。ケーキ屋の隣に住む。",
    ],
    [
      "Not enough paper.",
      "Just a ribbon, then.",
      "How long?",
      "One equator.",
      "Where will you put it?",
      "Right here. I’m moving in.",
      "Right here. I’m moving in next to the bakery.",
    ],
  ],
  radish: [
    [
      "抜けたよ！ 次は？",
      "くるっと回って着地。",
      "あれ、先生が消えた。",
      "……ここです。",
      "葉っぱしか見えないよ。",
      "はい、最初のステップに戻ります。",
      "そこの葉っぱに一口のせて。",
    ],
    [
      "I’m out! Now what?",
      "Spin and land.",
      "Where did you go?",
      "Down here.",
      "All I see is leaves.",
      "And we’re back to step one.",
      "Just put a slice on the leaves.",
    ],
  ],
  pudding: [
    [
      "音楽止めるね。",
      "ありがとう。",
      "まだ揺れてる。",
      "じきに止まるよ。",
      "いつから踊ってたの？",
      "昨日、冷蔵庫のドアを閉めたときから。",
      "昨日の揺れだよ。お皿、置くならそっとね。",
    ],
    [
      "I’ll stop the music.",
      "Thanks.",
      "Still wobbling.",
      "It’ll pass.",
      "When did you start dancing?",
      "Yesterday. Someone shut the fridge.",
      "Since yesterday. Set that plate down gently.",
    ],
  ],
  shrimp: [
    [
      "中身のほうは？",
      "現状維持です。",
      "株主から質問です。",
      "どうぞ。",
      "社長、ずいぶん大きく見えますね？",
      "そのための衣です。",
      "ケーキも衣に含めてください。",
    ],
    [
      "And the shrimp inside?",
      "Holding steady.",
      "A shareholder has a question.",
      "Go ahead.",
      "How did you double in size?",
      "That’s the breading, too.",
      "Book the cake under breading.",
    ],
  ],
};
const turns = 9;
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
  const scene = Math.floor(turn / turns),
    line = turn % turns;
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
  const ending = endings[story][Number(en)];
  const say =
    line < 3
      ? scripts[story][line + (en ? 3 : 0)]
      : ending[line === turns - 1 && cakeScene === scene ? 6 : line - 3];
  const duration =
    line === turns - 2
      ? 5400
      : Math.max(
          line === turns - 1 ? 4400 : 2800,
          1600 + say.length * (en ? 58 : 125),
        );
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
          {portraits[speaker][Number(en)]}　{line + 1} / {turns}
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
        {line === turns - 2 && (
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
          {line === turns - 1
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
