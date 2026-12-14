import { useEffect } from "react";
import type { Mixer } from "./audio";
import type { Prize } from "./vault";
import { menu } from "./game";
import css from "./treasure.module.css";

export function Treasure({
  prizes,
  en,
  resume,
  audio,
}: {
  prizes: Prize[];
  en: boolean;
  resume: () => void;
  audio: () => Mixer | null;
}) {
  const count = prizes.length;
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers = prizes.map((_, i) =>
      setTimeout(
        () => audio()?.reward(i, i === count - 1),
        reduced ? 100 * i : 420 + 180 * i,
      ),
    );
    return () => timers.forEach(clearTimeout);
  }, [prizes, count, audio]);
  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label={en ? "VIP rewards" : "VIPの宝箱"}
      className={css.stage}
      data-royal={count === 7 || undefined}
    >
      <div className={css.rays} aria-hidden="true">
        {Array.from(
          { length: count >= 5 ? 56 : count === 4 ? 28 : 16 },
          (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 100) + "%",
                animationDelay: 0.28 + (i % 13) * 0.07 + "s",
                background: ["#ffd451", "#ff578b", "#86fff2", "#fffad0"][i % 4],
              }}
            />
          ),
        )}
      </div>
      <div className={css.panel}>
        <div className={css.kicker}>
          {count === 7 ? "♛　ROYAL RESERVE　♛" : "✦　VIP SPECIAL　✦"}
        </div>
        <h2>
          {count === 7
            ? "LUCKY 7!"
            : count === 5
              ? "JACKPOT!"
              : count === 4
                ? "EXTRA!"
                : "TRIPLE!"}
        </h2>
        <svg
          viewBox="0 0 80 52"
          className={css.chest}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <g className={css.lid}>
            <path fill="#260e26" d="M7 29V11H12V6H68V11H73V29Z" />
            <path fill="#ffbd3b" d="M10 26V12H15V9H65V12H70V26Z" />
            <path
              fill={count === 7 ? "#662ebe" : "#b52b3c"}
              d="M18 12H62V25H18Z"
            />
            <path fill="#ff6840" d="M19 13h42v3H19z" />
            <path fill="#fff0a2" d="M12 13h3v9h-3zm53 0h3v9h-3z" />
          </g>
          <path fill="#4a2130" d="M7 24h66v25H7z" />
          <path fill="#ffe985" d="M9 25h62v5H9zM10 44h60v3H10z" />
          <path
            fill={count === 7 ? "#9142ce" : "#e84b30"}
            d="M11 31h58v11H11z"
          />
          <path
            fill="#ffbd32"
            d="M14 28h5v16h-5zm47 0h5v16h-5zM32 25h16v14H32z"
          />
          <path fill="#371323" d="M37 29h6v4h-2v4h-2v-4h-2z" />
          <path
            fill="#fffeda"
            d="M19 24l-7-12 14 8 3-16 10 13 7-17 4 17 15-8-5 15z"
            className={css.light}
          />
        </svg>
        <div className={css.list}>
          {prizes.map(({ id, level }, i) => (
            <div key={i} style={{ animationDelay: 420 + i * 180 + "ms" }}>
              <span>{id < 0 ? "✦" : menu[id][4]}</span>
              <strong>
                {id < 0 ? (en ? "Reserve" : "秘蔵酒") : menu[id][+en]}
              </strong>
              <em>{id < 0 ? "+5%" : level === 1 ? "NEW!" : "Lv." + level}</em>
            </div>
          ))}
        </div>
        <p>
          {en
            ? count + " upgrades applied · All-around burst on return"
            : count + "つの強化を獲得！ 再開時に全方向へ一斉投げ"}
        </p>
        <button onClick={resume}>
          {en ? "BACK TO THE BAR" : "営業再開"}　▶
        </button>
      </div>
    </section>
  );
}
