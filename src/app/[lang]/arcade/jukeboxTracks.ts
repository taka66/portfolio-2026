import { staffUnlocked, djUnlocked, type Ledger } from "./ledger";

export function jukeboxTracks(record: Ledger) {
  const bar = staffUnlocked(record),
    alley = record.unlocked >= 2,
    club = djUnlocked(record);
  const afterBar = ["店内クリア", "Clear the bar"];
  const afterStreet = ["駅前横丁クリア", "Clear the alley"];
  const afterClub = ["地下クラブクリア", "Clear the club"];
  return [
    { file: "lounge", title: ["開店前", "Before opening"], tag: "LOUNGE" },
    { file: "mune", title: ["Mune Night", "Mune Night"], tag: "INDIE ROCK · 160" },
    {
      file: "mune-super",
      title: ["ボトルストーム", "Bottle storm"],
      tag: "MUNE · SUPER",
      short: true,
    },
    {
      file: "megu",
      title: ["Megu", "Megu"],
      tag: "SOUL POP · 100",
      lock: !bar && afterBar,
    },
    {
      file: "megu-super",
      title: ["乾杯ツーリング", "Shot riders"],
      tag: "MEGU · SUPER",
      short: true,
      lock: !bar && afterBar,
    },
    {
      file: "tai",
      title: ["Tai", "Tai"],
      tag: "EDM · 144",
      lock: !club && afterClub,
    },
    {
      file: "tai-super",
      title: ["フロアジャック", "Floor takeover"],
      tag: "TAI · SUPER",
      short: true,
      lock: !club && afterClub,
    },
    {
      file: "kawa",
      title: ["雨宿り、もう一杯", "One More in the Rain"],
      tag: "KAWA · 94",
      lock: !bar && afterBar,
    },
    {
      file: "kawa-super",
      title: ["千鳥足スウィング", "Stagger Swing"],
      tag: "KAWA · SUPER",
      short: true,
      lock: !bar && afterBar,
    },
    {
      file: "asa",
      title: ["曇りガラス", "Fogged Glass"],
      tag: "ASA · 106",
      lock: !bar && afterBar,
    },
    {
      file: "asa-super",
      title: ["深夜の共作", "After-hours duet"],
      tag: "ASA × KAWA · SUPER",
      short: true,
      lock: !bar && afterBar,
    },
    { file: "fever", title: ["フィーバー", "Fever"], tag: "FEVER" },
    {
      file: "royal",
      title: ["レア宝箱", "Royal chest"],
      tag: "JACKPOT",
      short: true,
    },
    {
      file: "boss",
      title: ["ラストオーダー", "Last orders"],
      tag: "BOSS",
      lock: !bar && afterBar,
    },
    {
      file: "alley",
      title: ["駅前横丁", "Station alley"],
      tag: "STAGE 02",
      lock: !bar && afterBar,
    },
    {
      file: "club",
      title: ["地下クラブ", "Underground club"],
      tag: "STAGE 03",
      lock: !alley && afterStreet,
    },
    {
      file: "battle",
      title: ["初代の店内戦", "Original bar theme"],
      tag: "BONUS TRACK",
      lock: !bar && afterBar,
    },
  ];
}
