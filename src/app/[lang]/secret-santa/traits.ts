import type { Fighter } from "./skills";
export const traits: Record<Fighter, [string, string]> = {
  royal: [
    "皇帝の行進・ダッシュ回復が速い",
    "Royal march · faster dash recharge",
  ],
  bar: ["とあるbarの店長・イエガーを投げる", "Bartender · Jäger toss"],
  santa: ["プレゼント便・2球ずつ投げる", "Special delivery · twin shots"],
  deer: ["そりダッシュ・横移動が速い", "Sleigh sprint · fast sideways"],
  snow: [
    "雪のよろい・被弾後の無敵が長い",
    "Snow armor · longer hit protection",
  ],
  penguin: ["氷のスライダー・上下移動が速い", "Ice slide · fast up and down"],
  fox: ["きつね返し・上下の壁で跳ね返る", "Trick shot · bank off the rails"],
  bear: ["豪雪球・大玉でも雪壁の脇を通せる", "Boulder · bigger snowballs"],
  cat: ["猫の手・投げる間隔が短い", "Quick paws · rapid fire"],
  rabbit: ["うさぎ跳び・斜め移動が速い", "Bunny hop · fast diagonals"],
  pigeon: [
    "急行・どの方向にも素早く動く",
    "Express · faster in all directions",
  ],
  toast: ["焼きたて・近づくほど球が加速", "Hot toast · accelerating shots"],
  capy: ["湯けむり・大玉と素早い補充", "Hot spring · large shots, fast refill"],
  sushi: ["回転ずし・上下に分かれる2球", "Conveyor · split shots"],
  alien: ["宇宙の引力・少しだけ相手を追う", "Gravity · gentle homing"],
  radish: ["美脚キック・球速が速い", "Power kick · high velocity"],
  pudding: ["ぷるぷる・雪壁ぎわで波が小さくなる", "Wobble · wavy shots"],
  shrimp: [
    "社長のおごり・最大3球、補充はゆっくり",
    "Spread · up to 3 balls, slow refill",
  ],
};
