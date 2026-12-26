import type { Hero } from "@/lib/sales";

type Line = readonly [Hero, string, string];
type Pair = readonly [Line, Line];
type Story = {
  opening: readonly [Line, Line, Line, Line, Line];
  shout: readonly [string, string];
  // In arrival order: mic hog, last train, chant queen, bar hopper.
  encounters: readonly [Pair, Pair, Pair, Pair];
  closing: readonly [Line, Line, Line];
};

export const kawaBarOpening = {
  opening: [
    ["kawa", "えー、なんか、\nMuneさんと飲みたいんですぅん", "Sooo… I kinda wanna have a drink\nwith you, Mune. Pretty please?"],
    ["manager", "満席だからイエガー飲むんだったら\nいれてやってもいい", "We're full. I'll let you in if you\ndo a shot of Jäger."],
    ["staff", "わたしも！", "Me too!"],
    ["kawa", "てめーらシネ！", "Drop dead, both of you!"],
  ],
  shout: ["飲むぞ！", "Let’s drink!"],
} as const satisfies { opening: readonly [Line, Line, Line, Line]; shout: Story["shout"] };

export const stories = {
  naoto: {
    opening: [
      ["naoto","生ひとつ！ あと、このテレビ……","A draft! And that TV…"],
      ["manager","また競馬？","The races again?"],
      ["kai","野球の九回裏やぞ！","Bottom of the ninth!"],
      ["mura","二人とも座り。ビール来たで。","Sit down, you two. Beer's here."],
      ["naoto","待て、もう最終コーナーだ！","Wait, they're on the final turn!"],
    ],
    shout:["差せぇぇぇ！","Go, go, GO!"],
    encounters:[
      [["kai","チャンネル返せ！","Give me the remote!"],["naoto","あと200メートル！","Just 200 meters!"]],
      [["mura","終電やで。","Last train."],["naoto","走れば間に合う！","I'll sprint!"]],
      [["manager","床が抜ける！","Mind the floor!"],["naoto","応援に力が入って……","I got carried away…"]],
      [["naoto","さっきは悪かった。","Sorry about earlier."],["mura","ほな、乾杯！","Cheers, then!"]],
    ],
    closing:[
      ["kai","で、馬券は？","So, did you win?"],
      ["naoto","……隣の馬だった。","…It was the next horse over."],
      ["mura","今日はうちが奢るわ。","My treat tonight."],
    ],
  },
  chi: {
    opening: [
      ["chi","今日は炭酸水にしとく！","Just sparkling water for me!"],
      ["manager","じゃあ、この赤は？","What about this red?"],
      ["mura","グラス、3つください。","Three glasses, please."],
      ["ping","もう開けちゃったよ。","Already opened it."],
      ["chi","あははは！ じゃ、一杯だけ！","Hahaha! Okay, just one!"],
    ],
    shout:["しょっ！","Sho!"],
    encounters:[
      [["chi","次、この曲歌って！","Sing this one!"],["kawa","サビすら知らないよ！","I don't even know the chorus!"]],
      [["ping","終電、間に合う？","Will we make the last train?"],["chi","馬なら間に合う！","On horseback!"]],
      [["chi","しょっ！","Sho!"],["staff","声でグラス揺れてるよ！","You're rattling the glasses!"]],
      [["mura","何本目やったっけ？","How many bottles now?"],["chi","数えてない！","Lost count!"]],
    ],
    closing:[
      ["chi","昨日、私なにした？","What did I do last night?"],
      ["manager","店で馬、走らせてたよ。","You raced a horse through the bar."],
      ["chi","……で、何着？","…Did I win?"],
    ],
  },
  rio: {
    opening: [
      ["rio","ここ、ステージないんだ。","No stage here?"],
      ["manager","今日は客席しか空いてないよ。","Just the floor tonight."],
      ["rio","最高。じゃ、真ん中でやるね。","Perfect. I’ll play right in the middle."],
      ["nana","景気づけに一杯！","One for the road!"],
      ["rio","待って、それ終演後にして！","Save that for after the set!"],
    ],
    shout:["全員、最前列！", "Everyone’s front row!"],
    encounters:[
      [["kawa","これ何拍子？","What time signature is this?"],["rio","数えないで、跳んで！","Stop counting and jump!"]],
      [["rio","マイク向けるから！","I’ll point the mic at you!"],["asa","歌詞、まだ聞いてないよ。","I haven’t heard the words yet."]],
      [["staff","おかわり？","Another round?"],["rio","水で！ 足がもう変拍子！","Water! My feet are in odd time!"]],
      [["manager","最後の一曲ね。","Last song."],["rio","うちの曲、長いよ？","Our songs run long, you know."]],
    ],
    closing:[
      ["rio","今日のフロア、すごい揺れたね。","The floor was really swaying."],
      ["manager","揺れてたの、Rioだけだよ。","That was just you, Rio."],
      ["rio","……一口しか飲んでないのに。","…But I only had a sip."],
    ],
  },
  nana: {
    opening: [
      ["nana","Muneさん、ここにいる人、全員に一杯！","Mune, a round for everyone!"],
      ["manager","全員？ 今日、満席だよ。","Everyone? We’re packed."],
      ["nana","じゃあ、全員踊れるね。","Then we’ve got a full dance floor."],
      ["staff","明日のお弁当、大丈夫？","What about tomorrow’s lunch boxes?"],
      ["nana","寝てても作れるよ。","I can pack those in my sleep."],
    ],
    shout:["私のおごり！", "This round’s on me!"],
    encounters:[
      [["kawa","一曲いい？","Can I sing one?"],["nana","この繋ぎだけ聴いて！","Wait for this transition!"]],
      [["nana","ちょっと一服。","Smoke break."],["mura","その間、回しとこか？","Want me on the decks?"]],
      [["staff","もう酔った？","Tipsy yet?"],["nana","まだ選曲中。","Still picking tracks."]],
      [["manager","もう朝だよ。","It’s morning."],["nana","あっ、ご飯炊けた。","Oh, the rice is done."]],
    ],
    closing:[
      ["nana","……昨日、何時に帰ったっけ。","When did I get home?"],
      ["staff","お弁当、もうできてるよ。","Lunch is already packed."],
      ["nana","あれ、朝ごはんもできてる。","Huh. Breakfast is ready too."],
    ],
  },
  mura: {
    opening: [
      ["mura", "Could I get a glass of red, please?", "Could I get a glass of red, please?"],
      ["manager", "赤ね。今日は何時まで？", "Red it is. How late are you staying?"],
      ["mura", "Just one glass. I promise.", "Just one glass. I promise."],
      ["ping", "それ昨日も言ってたよ。", "You said that yesterday."],
      ["mura", "……で、日本酒は何があるん？", "…So, what sake have ya got?"],
    ],
    shout:["朝まで付き合ってや！", "You’re staying till sunrise!"],
    encounters:[
      [["mura","May I have the mic?", "May I have the mic?"],["kawa","発音良すぎて譲っちゃった。","That was smooth. It’s yours."]],
      [["ping","終電だよ！","Last train!"],["mura","始発があるやん。","That’s what the first train’s for."]],
      [["staff","次も日本酒？","More sake?"],["mura","うち、もう飲んだっけ？","Wait, did I have some already?"]],
      [["manager","そろそろ閉めるよ。","Time to close up."],["mura","今エンジンかかったとこやで！","I’m just getting started!"]],
    ],
    closing:[
      ["mura","Good morning! 昨日、何杯飲んだ？","Good morning! How many did I have?"],
      ["ping","カルダモンだけで数えるのやめた。","I lost count at the cardamom."],
      ["mura","ほな、数え直そか。","Let’s start over then."],
    ],
  },
  ping: {
    opening: [
      ["manager","Asa、今日はひとり？","Just you tonight, Asa?"],
      ["asa","ううん。うちの奥さんも。","My wife’s coming too."],
      ["ping","こんばんは。猪、持ってきたよ。","Hi! I brought wild boar."],
      ["manager","肉だよね？","You mean the meat, right?"],
      ["ping","……あ、今そっち行った。","…Oh, there he goes."],
    ],
    shout:["みんな、足元気をつけて！","Watch your step!"],
    encounters:[
      [["ping","そのマイク、罠だよ。","That mic’s a trap."],["kawa","先に言えよ！","Tell me sooner!"]],
      [["asa","終電、間に合う？","Can we make the last train?"],["ping","たぬきに聞いて。","Ask the tanuki."]],
      [["ping","今の曲、結婚式で流れたら……","Imagine this at a wedding…"],["staff","誰の？","Whose?"]],
      [["kawa","もう一軒！","One more bar!"],["ping","その前にitoやろう。","One round of ito first."]],
    ],
    closing:[
      ["asa","また結婚式のこと考えてた？","Thinking about a wedding again?"],
      ["ping","うん。いい式だった……","It was beautiful…"],
      ["asa","誰のか知らないのにね。","We don’t even know them."],
    ],
  },
  tomo: {
    opening: [
      ["manager", "Tomo、今日は客だよね？", "Tomo, you’re off tonight, right?"],
      ["tomo", "うん。まず飲もー！", "Yep. First round!"],
      ["staff", "そのギターは？", "What’s the guitar for?"],
      ["manager", "また朝まで？", "Another all-nighter?"],
      ["tomo", "今日は一曲だけ。", "Just one song tonight."],
    ],
    shout: ["まず飲もー！", "First round!"],
    encounters: [
      [["tomo", "マイク貸して。", "Pass the mic."], ["staff", "一曲だけね。", "Just one song."]],
      [["manager", "終電だよ。", "Last train."], ["tomo", "俺もう帰ります。", "I’m going home."]],
      [["staff", "帰るんじゃなかったの？", "Weren’t you leaving?"], ["tomo", "帰りません！", "Not leaving!"]],
      [["kawa", "次は何飲む？", "What’s next?"], ["tomo", "どれにします？", "Which one?"]],
    ],
    closing: [
      ["staff", "何曲歌った？", "How many songs was that?"],
      ["tomo", "最後の一曲だけ。", "Just the last one."],
      ["manager", "それ、十回聞いたよ。", "I heard it ten times."],
    ],
  },
  kai: {
    opening: [
      ["manager", "Kai、もう店じまい？", "Kai, closing early?"],
      ["kai", "イカがなくなった。", "Sold out of squid."],
      ["staff", "そのケース、また増えてない？", "More dolls in that case?"],
      ["manager", "今日は何匹いるの？", "How many are in there?"],
      ["kai", "今日はみんな連れてきた。", "Brought the whole gang."],
    ],
    shout: ["はい、順番にどうぞ。", "One at a time, please."],
    encounters: [
      [
        ["staff", "またマイク独占してる。", "Still hogging the mic."],
        ["kai", "次、うさぎの番。", "Rabbit is next."],
      ],
      [
        ["manager", "終電、間に合う？", "Will you make the last train?"],
        ["kai", "象に聞いて。", "Ask the elephant."],
      ],
      [
        ["staff", "いつもの濃さ？", "Usual strength?"],
        ["kai", "ちょっと濃いめ。", "A little stronger."],
      ],
      [
        ["kawa", "次も行く？", "Another stop?"],
        ["kai", "仕込みがあるから。", "Got prep to do."],
      ],
    ],
    closing: [
      ["kai", "一匹足りない。", "One is missing."],
      ["staff", "ポケット見た？", "Check your pocket."],
      ["kai", "……いた。", "…There you are."],
    ],
  },
  fuji: {
    opening: [
      [
        "manager",
        "Fuji、そのリュック何入ってんの？",
        "Fuji, what's in that bag?",
      ],
      ["fuji", "PCとボール。あと銭湯セット。", "Laptop, basketball, bath kit."],
      ["staff", "今日、何しに来たの？", "What are you here for?"],
      ["manager", "まさか、また一杯だけ？", "Just one drink again?"],
      ["fuji", "うん。とりあえずハイボール。", "Yep. A highball to start."],
    ],
    shout: ["じゃ、一本決めて帰るか！", "One more shot and I'm out!"],
    encounters: [
      [
        ["manager", "マイク返してくれない！", "He won't give back the mic!"],
        ["fuji", "音量、スマホから落とせるよ。", "I can mute it from here."],
      ],
      [
        ["kawa", "終電は？", "Last train?"],
        ["fuji", "もうタクシー呼んだ。", "Cab's on its way."],
      ],
      [
        ["staff", "ワイン開ける？", "Wine?"],
        [
          "fuji",
          "昨日の記憶、探してからで。",
          "Let me remember yesterday first.",
        ],
      ],
      [
        ["dj", "次、どこ行く？", "Next stop?"],
        ["fuji", "銭湯。タオルあるよ。", "Bathhouse. I brought towels."],
      ],
    ],
    closing: [
      ["fuji", "昨日、何本決めた？", "How many shots did I make?"],
      ["staff", "スリー？ ハイボール？", "Threes or highballs?"],
      ["fuji", "……ログ見よ。", "…Let me check the logs."],
    ],
  },

  ten: {
    opening: [
      ["manager", "Ten、今日は何杯まで？", "How many tonight, Ten?"],
      ["ten", "数えてない。", "I lost count."],
      ["staff", "そのクマ、今動いた？", "Did your bear just move?"],
      ["manager", "え、シャツの柄だろ？", "Isn't that a print?"],
      ["ten", "この子も飲むよ。", "He drinks too."],
    ],
    shout: ["小鉢、人数分ね！", "A bowl for everyone!"],
    encounters: [
      [
        [
          "manager",
          "マイク返してくれないんだよ。",
          "He won't give back the mic.",
        ],
        ["ten", "じゃ、飲み比べしよ。", "Let's have a drinking contest."],
      ],
      [
        ["kawa", "終電だよ！", "Last train!"],
        ["ten", "始発でいいよ。", "I'll take the first one."],
      ],
      [
        ["staff", "また怒ってる？", "Mad again?"],
        ["ten", "親指立ててるじゃん。", "See? Thumbs up."],
      ],
      [
        ["dj", "次どこ行く？", "Where next?"],
        ["ten", "Mune連れて帰る。", "I'm taking Mune home."],
      ],
    ],
    closing: [
      ["ten", "白い天井……。", "A white ceiling…"],
      ["ten", "よかった、夢か。", "Oh good, just a dream."],
      ["manager", "じゃあこの小鉢は？", "Then what's with all these bowls?"],
    ],
  },

  asa: {
    opening: [
      ["kawa", "Asa、新曲できた？", "Asa, is the song done?"],
      ["asa", "うん。静かな曲。", "Yeah. A quiet one."],
      ["manager", "悪い、団体さん来たぞ。", "Bad timing. Big group coming in."],
      ["kawa", "げち楽しい！", "This is a blast!"],
      ["asa", "一番うるさいの、君ね。", "You’re the loudest one."],
    ],
    shout: ["……針、落とすよ。", "Dropping the needle."],
    encounters: [
      [
        ["kawa", "あの人、ずっと歌ってるね。", "He’s still singing."],
        ["asa", "休符も音楽だよ。", "Rests are music too."],
      ],
      [
        ["staff", "終電だって！", "Last train!"],
        ["asa", "じゃ、巻きで。", "Let’s pick up the tempo."],
      ],
      [
        ["dj", "コール入れる？", "Want a chant?"],
        ["asa", "無音でお願い。", "Silence, please."],
      ],
      [
        ["kawa", "もう一軒、行く？", "One more bar?"],
        ["asa", "一曲なら。", "One more song."],
      ],
    ],
    closing: [
      ["kawa", "さっきの曲、録った？", "Did you record that?"],
      ["asa", "うん。君の寝息も。", "Yes. Your snoring too."],
      ["asa", "……リズムはいいね。", "…Good rhythm, though."],
    ],
  },
  kawa: {
    opening: [
      [
        "manager",
        "満席だ。悪い、椅子借りるぞ。",
        "Full house. Mind if I take that stool?",
      ],
      [
        "kawa",
        "どうぞどうぞ。僕、立って弾けるんで。",
        "Of course! I can play standing up.",
      ],
      ["staff", "じゃ、空いた手にウィスキー！", "Here, have a whiskey!"],
      ["dj", "両手ふさがってんじゃん。", "What free hand?"],
      ["kawa", "じゃあ、一杯だけ。", "All right, just one."],
    ],
    shout: ["一曲、いいですか？", "Mind if I play a song?"],
    encounters: [
      [
        ["dj", "マイク、離さないねえ。", "He won’t give up the mic."],
        ["kawa", "じゃ、僕が伴奏しますよ。", "I’ll play along."],
      ],
      [
        ["manager", "終電、間に合うか？", "Can you make the last train?"],
        ["kawa", "あと一曲なら。", "Time for one more."],
      ],
      [
        ["staff", "次、何歌う？", "What’s next?"],
        ["kawa", "ちょっと古い曲、いいですか？", "How about an oldie?"],
      ],
      [
        ["dj", "まだ飲むの？", "Another round?"],
        ["kawa", "げち楽しい！", "This is a blast!"],
      ],
    ],
    closing: [
      ["kawa", "昨日、僕なんか言いました？", "Did I say anything last night?"],
      ["staff", "全部録ってあるよ。", "I got it all on tape."],
      ["kawa", "……消してもらっていいですか。", "…Could you erase that?"],
    ],
  },
  manager: {
    opening: [
      [
        "manager",
        "おいおい、開けた途端に\n満席かよ！",
        "We just opened and we’re\nalready packed?!",
      ],
      [
        "dj",
        "朝までいくぜ！\nMegu、俺にも一杯！",
        "All night, baby!\nMegu, pour me one!",
      ],
      ["staff", "じゃ、イエガーで乾杯ね！", "Jäger shots it is!"],
      ["dj", "……俺、水で。", "…Just water for me."],
      ["manager", "そんなに飲みてぇなら……", "You wanna drink that bad?"],
    ],
    shout: ["とことん飲もうや！", "Then let’s go all night!"],
    encounters: [
      [
        ["staff", "部長、もう三曲目だよ。", "That’s his third song."],
        ["manager", "一曲ごとに注文取れ。", "Take an order per song."],
      ],
      [
        ["dj", "終電、あと二分だって！", "Last train in two minutes!"],
        ["manager", "走るなら駅のほう行け！", "Run toward the station!"],
      ],
      [
        ["staff", "店長コール来てるよ！", "They’re chanting your name!"],
        ["manager", "洗い物コールも頼む。", "Get them to chant “Dishes!”"],
      ],
      [
        ["dj", "あの人、今日もう五軒目。", "This is his fifth bar."],
        ["manager", "うちだけで三回目だぞ。", "Three of them were here."],
      ],
    ],
    closing: [
      ["manager", "……で、誰が片付けんだよ。", "So who’s cleaning up?"],
      ["staff", "とことんやるって言った人。", "Who said he’d go all night?"],
      [
        "manager",
        "……水、出しっぱなしにしといて。",
        "…Leave the tap running for me.",
      ],
    ],
  },
  staff: {
    opening: [
      ["staff", "ちょっと待って、あの団体……", "Hang on, that whole crowd…"],
      ["manager", "知り合いか？", "Friends of yours?"],
      [
        "staff",
        "うん。一杯だけって誘った。",
        "Yeah. I invited them for one drink.",
      ],
      ["dj", "何人に送ったの、それ。", "How many people did you text?"],
      ["staff", "え、グループに一回だけだよ。", "I only sent one group text."],
    ],
    shout: ["てか、まず飲もー！", "Anyway, cheers!"],
    encounters: [
      [
        ["manager", "マイク、返してもらえるか？", "Can you get the mic back?"],
        ["staff", "両手にジョッキ持たせるね。", "I’ll give him two beers."],
      ],
      [
        ["dj", "あの人、終電間に合う？", "Will he make the last train?"],
        ["staff", "始発なら余裕だよ。", "He’ll make the first one."],
      ],
      [
        ["manager", "おい、張り合うなよ。", "Don’t try to outdo her."],
        ["staff", "次、私の番だよね？", "My turn next, right?"],
      ],
      [
        ["dj", "まだ次の店探してるよ。", "He’s looking for another bar."],
        ["staff", "ラーメン屋なら知ってる！", "I know a ramen place!"],
      ],
    ],
    closing: [
      ["staff", "締めのラーメン、行く人ー？", "Who’s up for ramen?"],
      ["dj", "またグループに送ったの？", "Did you text the group again?"],
      [
        "manager",
        "店の前、もう列できてるぞ。",
        "There’s already a line outside.",
      ],
    ],
  },
  dj: {
    opening: [
      ["dj", "今日、俺は一曲だけね。", "Just one track from me tonight."],
      [
        "manager",
        "お、珍しい。明日早いの？",
        "That’s new. Early start tomorrow?",
      ],
      [
        "dj",
        "いや、フロアが帰してくれたらね。",
        "Well, if the crowd lets me go.",
      ],
      [
        "staff",
        "じゃ、一杯だけ付き合って。",
        "Then have just one shot with me.",
      ],
      ["dj", "……俺、水で。", "…Just water for me."],
    ],
    shout: ["音は朝までいけるぜ！", "I can spin till sunrise!"],
    encounters: [
      [
        ["staff", "部長がキー下げてって。", "He wants a lower key."],
        ["dj", "これ、俺の曲なんだけど。", "That’s my track he’s singing."],
      ],
      [
        ["manager", "終電いいのか、Tai？", "What about your train, Tai?"],
        ["dj", "このつなぎ聴いてから！", "Wait till you hear this mix!"],
      ],
      [
        ["staff", "一気！ 一気！", "Chug! Chug!"],
        ["dj", "水でも一気はきついって！", "Even water’s hard to chug!"],
      ],
      [
        ["manager", "次の店で回せるかって。", "Can you DJ the next bar?"],
        ["dj", "機材ある？ ……何時から？", "Got decks? …What time?"],
      ],
    ],
    closing: [
      ["manager", "一曲だけじゃなかったっけ？", "Didn’t you say one track?"],
      ["dj", "つないでる間は一曲だから。", "It’s one track if I never stop."],
      [
        "staff",
        "じゃ、次の店までつないで。",
        "Great. Keep it going to the next bar.",
      ],
    ],
  },
} as const satisfies Record<Hero, Story>;

export const voice = {
  manager: "#ffcf70",
  kawa: "#ffad55",
  asa: "#76ebff",
  ten: "#ff99cb",
  fuji: "#ffad52",
  rio: "#ffad57",
  nana: "#ff78c3",
  naoto: "#ffbc58",
  chi: "#91dcff",
  mura: "#ff91b0",
  ping: "#b6ed82",
  tomo: "#ffcb83",
  kai: "#68ffd4",
  staff: "#63ffe0",
  dj: "#ff879c",
} as const;
export function lead(g: {
  isStaff: boolean;
  isDj: boolean;
  isKawa?: boolean;
  isAsa?: boolean;
  isTen?: boolean;
  isRio?: boolean;
  isNana?: boolean;
  isNaoto?: boolean;
  isChi?: boolean;
  isMura?: boolean;
  isPing?: boolean;
  isTomo?: boolean;
  isKai?: boolean;
  isFuji?: boolean;
}): Hero {
  if (g.isNaoto) return "naoto";
  if (g.isChi) return "chi";
  if (g.isRio) return "rio";
  if (g.isNana) return "nana";
  if (g.isMura) return "mura";
  if (g.isPing) return "ping";
  if (g.isTomo) return "tomo";
  if (g.isKai) return "kai";
  return g.isFuji
    ? "fuji"
    : g.isTen
      ? "ten"
      : g.isAsa
        ? "asa"
        : g.isKawa
          ? "kawa"
          : g.isStaff
            ? "staff"
            : g.isDj
              ? "dj"
              : "manager";
}

// Tomo hosts the karaoke bar. Keep Tai's own lines when he is the player.
export function venueLine(line: Line, hero: Hero, karaoke: boolean): Line {
  return karaoke && hero !== "dj" && line[0] === "dj" ? ["tomo", line[1], line[2]] : line;
}

export class Banter {
  private pair?: Pair;
  private elapsed = 0;
  start(hero: Hero, index: number, karaoke = false) {
    const [a, b] = stories[hero].encounters[index];
    this.pair = [venueLine(a, hero, karaoke), venueLine(b, hero, karaoke)];
    this.elapsed = 0;
  }
  get line() {
    return this.pair?.[this.elapsed < 2.6 ? 0 : 1];
  }
  tick(dt: number) {
    if (!this.pair) return;
    this.elapsed += dt;
    if (this.elapsed >= 5.2) this.pair = undefined;
  }
}
