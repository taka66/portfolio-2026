import { useEffect, useRef, useState } from "react";
import { type Fighter, moves, descriptions } from "./skills";
import { bartender } from "./bartender";
import { runner } from "./skaters";
import { scenery } from "./scenery";
import { features, maps, theme } from "./field";
import { initial, step, over } from "./fight";
import { createCpu } from "./snowCpu";
import { rink } from "./rink";
import Arcade from "./Arcade";
import s from "./snowball.module.css";

const lines: Record<Fighter, [string, string]> = {
  santa: ["配達は二個口です。", "Two parcels for you!"],
  deer: ["そりは置いてきた。", "Left my sleigh at home."],
  snow: ["当たるたびに育つぞ。", "Snow makes me stronger."],
  penguin: ["腹ですべる派です。", "Belly slides only."],
  fox: ["後ろの壁、見た？", "Checked the wall behind you?"],
  bear: ["ちょっと丸めすぎた。", "I packed it a bit big."],
  cat: ["その雪、動かして。", "Make it move. I dare you."],
  rabbit: ["月まで投げてみる？", "Race you to the moon!"],
  pigeon: ["終電まで、あと一戦。", "One more before the last train."],
  toast: ["冷める前に決める！", "While I'm still hot!"],
  capy: ["肩までつかってからね。", "Just one more minute in the tub."],
  sushi: ["次は雪玉が流れます。", "Snowballs coming down the belt."],
  alien: ["地球、白くしといたよ。", "I painted Earth white."],
  radish: ["足元、見といて。", "Watch the footwork."],
  pudding: ["震えてるのは仕様です。", "I wobble by design."],
  shrimp: ["今日は社長のおごりだ。", "This round is on me."],
  bar: ["一杯だけ、のつもり。", "Just one. Probably."],
  royal: ["王冠は狙うなよ。", "Mind the crown."],
};
export function Portrait({
  id,
  large = false,
}: {
  id: Fighter;
  large?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    const img = new Image(),
      media = matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let frame = 0;
    function paint(now: number) {
      if (!c) return;
      const t = large && !media.matches ? Math.min(1, (now - start) / 650) : 1;
      c.resetTransform();
      c.clearRect(0, 0, 100, 100);
      // Anchor each entrance at the feet so even the tall hats stay in frame.
      const hop = Math.sin(Math.PI * t),
        wave = Math.sin(Math.PI * 2 * t),
        wobble = wave * hop;
      const squash =
        id === "pudding"
          ? 0.23 * Math.sin(6 * Math.PI * t) * hop
          : id === "snow"
            ? 0.14 * hop
            : id === "bear"
              ? 0.09 * hop
              : 0;
      const slide =
        id === "penguin"
          ? 14 * wave
          : id === "deer"
            ? -18 * hop
            : id === "alien"
              ? 10 * wobble
              : id === "pigeon"
                ? 12 * wave
                : 0;
      const lift =
        id === "rabbit"
          ? 10 * Math.abs(wave)
          : id === "toast"
            ? 14 * hop
            : id === "royal" || id === "bar"
              ? 0
              : id === "capy"
                ? 2 * hop
                : 6 * hop;
      const angle: Record<Fighter, number> = {
        santa: 0.22 * wobble,
        deer: 0.29 * hop,
        snow: 0,
        penguin: 0.21 * wave,
        fox: -0.44 * wobble,
        bear: 0.12 * hop,
        cat: -0.23 * wave,
        rabbit: 0.14 * wave,
        pigeon: 0.27 * hop,
        toast: -0.37 * hop,
        capy: 0.08 * wave,
        sushi: 2 * Math.PI * t,
        alien: -0.19 * wave,
        radish: 0.4 * wobble,
        pudding: 0.09 * wobble,
        shrimp: -0.22 * hop,
        royal: 0,
        bar: 0.12 * hop,
      };
      c.translate(50 + slide, 77 - lift);
      c.scale(2 * (1 + squash), 2 * (1 - squash));
      c.translate(0, -10);
      c.rotate(angle[id]);
      c.translate(0, 10);
      if (id === "bar") bartender(c, 0, false, false, 0, false, true);
      else
        runner(
          c,
          img,
          id,
          t * 7,
          t < 1 && id !== "royal",
          t > 0.3 && t < 0.76 && id !== "capy",
          true,
          false,
        );
      if (t < 1) frame = requestAnimationFrame(paint);
    }
    img.onload = () => paint(performance.now());
    img.src = "/secret-santa/runners.png";
    return () => {
      img.onload = null;
      cancelAnimationFrame(frame);
    };
  }, [id, large]);
  return <canvas aria-hidden="true" ref={ref} width={100} height={100} />;
}
export function Spotlight({
  id,
  name,
  en,
  unlock = false,
}: {
  id: Fighter;
  name: string;
  en: boolean;
  unlock?: boolean;
}) {
  return (
    <div className={s.spot} role="status">
      <strong>
        {unlock
          ? en
            ? "★ FIGHTER UNLOCKED ★"
            : "★ 新キャラ解放 ★"
          : "★ PLAYER SELECT ★"}
      </strong>
      <div>
        <Portrait id={id} large />
        <section>
          <b>{name}</b>
          <span>{lines[id][Number(en)]}</span>
          <small>
            ★ {moves[id].name[Number(en)]} · {descriptions[id][Number(en)]}
          </small>
        </section>
      </div>
    </div>
  );
}
function Mini({ map }: { map: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (c) scenery(c, map);
  }, [map]);
  return <canvas width={440} height={264} ref={ref} aria-hidden="true" />;
}
export function Stages({
  map,
  en,
  select,
}: {
  map: number;
  en: boolean;
  select: (id: number) => void;
}) {
  return (
    <div className={s.gallery}>
      {maps.map((name, i) => (
        <button
          key={i}
          aria-pressed={theme(map) === i}
          onClick={() => select(i)}
        >
          <Mini map={theme(map) === i ? map : i} />
          {name[Number(en)]}
        </button>
      ))}
      <small>{features[theme(map)][Number(en)]}</small>
    </div>
  );
}
function Demo({
  hero,
  rival,
  map,
  en,
}: {
  hero: Fighter;
  rival: Fighter;
  map: number;
  en: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const img = new Image(),
      cast = [hero, rival],
      draw = rink(ref.current!, img, cast, map, en);
    const game = initial(map);
    game.time = 0;
    const bots = [createCpu("normal", 0), createCpu("hard", 1)];
    let frame = 0,
      last = 0,
      acc = 0;
    function tick(now: number) {
      if (now - last >= 33) {
        acc += Math.min(0.1, (now - last) / 1000);
        last = now;
        while (acc >= 1 / 60 && !over(game)) {
          step(
            game,
            bots.map((cpu) => cpu(game)),
            1 / 60,
            cast,
            game.players.map((p) => (p.meter >= 100 ? "special" : undefined)),
          );
          acc -= 1 / 60;
        }
        draw(game, 0, now / 1000);
      }
      if (!over(game)) frame = requestAnimationFrame(tick);
    }
    img.onload = () => {
      frame = requestAnimationFrame(tick);
    };
    img.src = "/secret-santa/runners.png";
    return () => {
      img.onload = null;
      cancelAnimationFrame(frame);
    };
  }, [hero, rival, map, en]);
  return (
    <>
      <canvas width={440} height={264} ref={ref} />
      <span className={s.demo}>
        DEMO　·　{en ? "TAP TO PLAY" : "タップでスタート"}
      </span>
    </>
  );
}
export function Attract({
  hero,
  rival,
  map,
  en,
}: {
  hero: Fighter;
  rival: Fighter;
  map: number;
  en: boolean;
}) {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    let timer = 0;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function reset() {
      clearTimeout(timer);
      setDemo(false);
      if (!media.matches && !document.hidden)
        timer = window.setTimeout(() => {
          setDemo(true);
          timer = window.setTimeout(reset, 15000);
        }, 18000);
    }
    const events = ["click", "keydown", "visibilitychange", "wheel"];
    events.forEach((name) => document.addEventListener(name, reset, true));
    media.addEventListener("change", reset);
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((name) => document.removeEventListener(name, reset, true));
      media.removeEventListener("change", reset);
    };
  }, []);
  return demo ? (
    <Demo hero={hero} rival={rival} map={map} en={en} />
  ) : (
    <Arcade hero={hero} rival={rival} />
  );
}
