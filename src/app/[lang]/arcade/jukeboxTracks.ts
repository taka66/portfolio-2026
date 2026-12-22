import { staffUnlocked, djUnlocked, type Ledger } from "./ledger";

type Track = {
  file: string;
  title: string[];
  tag: string;
  short?: boolean;
  lock?: false | string[];
  art:
    | { image: string; panel: "top" | "center" | "bottom"; rows?: number }
    | { image: string; position: "top" | "center" }
    | { canvas: "alley" | "royal" };
};

export function jukeboxTracks(record: Ledger): Track[] {
  const bar = staffUnlocked(record),
    alley = record.unlocked >= 2,
    club = djUnlocked(record);
  const afterBar = ["店内クリア", "Clear the bar"];
  const afterStreet = ["立ち飲み居酒屋クリア", "Clear the izakaya"];
  const afterClub = ["カラオケバークリア", "Clear the karaoke bar"];
  const mune = { image: "awakening", panel: "top" } as const;
  const megu = { image: "awakening", panel: "center" } as const;
  const tai = { image: "awakening", panel: "bottom" } as const;
  return [
    {
      file: "lounge",
      art: { image: "room", position: "top" },
      title: ["開店前", "Before opening"],
      tag: "LOUNGE",
    },
    {
      file: "mune",
      art: mune,
      title: ["Mune Night", "Mune Night"],
      tag: "INDIE ROCK · 160",
    },
    {
      file: "mune-super",
      art: mune,
      title: ["ボトルストーム", "Bottle storm"],
      tag: "MUNE · SUPER",
      short: true,
    },
    {
      file: "megu",
      art: megu,
      title: ["Megu", "Megu"],
      tag: "SOUL POP · 100",
      lock: !bar && afterBar,
    },
    {
      file: "megu-super",
      art: megu,
      title: ["乾杯ツーリング", "Shot riders"],
      tag: "MEGU · SUPER",
      short: true,
      lock: !bar && afterBar,
    },
    {
      file: "ten",
      art: { image: "ten-scenes", panel: "top" },
      title: ["夏の終電", "Last Train of Summer"],
      tag: "TEN · 103",
      lock: !bar && afterBar,
    },
    {
      file: "ten-super",
      art: { image: "ten-scenes", panel: "center" },
      title: ["白い天井まで", "To the White Ceiling"],
      tag: "TEN · SUPER",
      short: true,
      lock: !bar && afterBar,
    },
    {
      file: "fuji-band",
      art: { image: "fuji-scenes", panel: "top" },
      title: ["スリーポイント", "Three Pointer"],
      tag: "FUJI · 131",
      lock: !bar && afterBar,
    },
    {
      file: "fuji-hiphop",
      art: { image: "fuji-scenes", panel: "center" },
      title: ["深夜のタクシー", "Midnight Taxi"],
      tag: "FUJI · 94",
      lock: !bar && afterBar,
    },
    {
      file: "kai-heat",
      art: { image: "kai-scenes", panel: "top" },
      title: ["HEAT", "HEAT"],
      tag: "KAI · 100",
      lock: !alley && afterStreet,
    },
    {
      file: "kai-thorn",
      art: { image: "kai-scenes", panel: "center" },
      title: ["THORN", "THORN"],
      tag: "KAI · 120",
      lock: !alley && afterStreet,
    },
    {
      file: "SIGNAL-alt",
      art: { image: "karaoke", position: "center" },
      title: ["SIGNAL", "SIGNAL"],
      tag: "TOMO · BOSS · 125",
      lock: !alley && afterStreet,
    },
    {
      file: "tomo-signal-inst",
      art: { image: "karaoke", position: "center" },
      title: ["SIGNAL（インスト）", "SIGNAL (Instrumental)"],
      tag: "TOMO · INST · 128",
      lock: !alley && afterStreet,
    },
    {
      file: "tomo-velvet",
      art: { image: "karaoke", position: "center" },
      title: ["VELVET", "VELVET"],
      tag: "TOMO · 90",
      lock: !alley && afterStreet,
    },
    {
      file: "tai",
      art: tai,
      title: ["Tai", "Tai"],
      tag: "EDM · 144",
      lock: !club && afterClub,
    },
    {
      file: "tai-super",
      art: tai,
      title: ["フロアジャック", "Floor takeover"],
      tag: "TAI · SUPER",
      short: true,
      lock: !club && afterClub,
    },
    {
      file: "kawa",
      art: { image: "kawa-scenes", panel: "top" },
      title: ["雨宿り、もう一杯", "One More in the Rain"],
      tag: "KAWA · 130",
      lock: !bar && afterBar,
    },
    {
      file: "kawa-super",
      art: { image: "kawa-scenes", panel: "center" },
      title: ["朝までリサイタル", "All-night Recital"],
      tag: "KAWA · SUPER",
      short: true,
      lock: !bar && afterBar,
    },
    {
      file: "asa",
      art: { image: "asa-scenes", panel: "top" },
      title: ["曇りガラス", "Fogged Glass"],
      tag: "ASA · 106",
      lock: !bar && afterBar,
    },
    {
      file: "asa-super",
      art: { image: "asa-scenes", panel: "center" },
      title: ["深夜の共作", "After-hours duet"],
      tag: "ASA × KAWA · SUPER",
      short: true,
      lock: !bar && afterBar,
    },
    {
      file: "ping",
      art: { image: "ping-scenes", panel: "top" },
      title: ["雨ノ照準", "Rain in the Crosshairs"],
      tag: "PING · 196",
      lock: !bar && afterBar,
    },
    {
      file: "ping-riff",
      art: { image: "ping-scenes", panel: "center" },
      title: ["雨ノ照準（Riff）", "Rain in the Crosshairs (Riff)"],
      tag: "PING · 190",
      lock: !bar && afterBar,
    },
    {
      file: "ping-melody",
      art: { image: "ping-scenes", panel: "bottom" },
      title: ["雨ノ照準（Melody）", "Rain in the Crosshairs (Melody)"],
      tag: "PING · 189",
      lock: !bar && afterBar,
    },
    {
      file: "chi",
      art: { image: "chi-scenes", panel: "top" },
      title: ["プリズム", "Prism"],
      tag: "CHI · 122",
      lock: !bar && afterBar,
    },
    {
      file: "chi-super",
      art: { image: "chi-scenes", panel: "center" },
      title: ["青が弾けた", "Burst of Blue"],
      tag: "CHI · SUPER",
      short: true,
      lock: !bar && afterBar,
    },
    {
      file: "chi-coast",
      art: { image: "chi-scenes", panel: "bottom" },
      title: ["海岸線", "Coast"],
      tag: "CHI · 122",
      lock: !bar && afterBar,
    },
    {
      file: "mura",
      art: { image: "mura-scenes", panel: "top" },
      title: ["Rhodes", "Rhodes"],
      tag: "MURA · 88",
      lock: !bar && afterBar,
    },
    {
      file: "mura-super",
      art: { image: "mura-scenes", panel: "center" },
      title: ["Take the Long Way", "Take the Long Way"],
      tag: "MURA · SUPER",
      short: true,
      lock: !bar && afterBar,
    },
    {
      file: "mura-coast",
      art: { image: "mura-scenes", panel: "bottom" },
      title: ["Coast", "Coast"],
      tag: "MURA · 89",
      lock: !bar && afterBar,
    },
    {
      file: "naoto",
      art: { image: "naoto-scenes", panel: "top" },
      title: ["One More Beer", "One More Beer"],
      tag: "NAOTO · 212",
      lock: !bar && afterBar,
    },
    {
      file: "naoto-super",
      art: { image: "naoto-scenes", panel: "center" },
      title: ["俺がNaotoだ", "I’m Naoto"],
      tag: "NAOTO · SUPER",
      short: true,
      lock: !bar && afterBar,
    },
    {
      file: "naoto-melody",
      art: { image: "naoto-scenes", panel: "bottom" },
      title: ["Melody", "Melody"],
      tag: "NAOTO · 197",
      lock: !bar && afterBar,
    },
    {
      file: "fever",
      art: { image: "team-acts", panel: "bottom", rows: 4 },
      title: ["フィーバー", "Fever"],
      tag: "FEVER",
    },
    {
      file: "royal",
      art: { canvas: "royal" },
      title: ["レア宝箱", "Royal chest"],
      tag: "JACKPOT",
      short: true,
    },
    {
      file: "boss",
      art: { image: "holdout", panel: "center" },
      title: ["ラストオーダー", "Last orders"],
      tag: "BOSS",
      lock: !bar && afterBar,
    },
    {
      file: "alley",
      art: { image: "izakaya", position: "top" },
      title: ["立ち飲み居酒屋", "Standing bar"],
      tag: "STAGE 02",
      lock: !bar && afterBar,
    },
    {
      file: "club",
      art: { image: "club", position: "center" },
      title: ["旧・地下クラブ", "Original club theme"],
      tag: "BONUS TRACK",
      lock: !alley && afterStreet,
    },
    {
      file: "battle",
      art: { image: "rush", position: "center" },
      title: ["初代の店内戦", "Original bar theme"],
      tag: "BONUS TRACK",
      lock: !bar && afterBar,
    },
  ];
}
