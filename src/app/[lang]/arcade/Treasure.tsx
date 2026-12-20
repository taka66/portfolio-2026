import { ScrollHint } from "./ScrollHint";
import { useEffect } from "react";
import type { Mixer } from "./audio";
import { rewardAt, type Prize } from "./vault";
import type { Hero } from "@/lib/sales";
import { skillTitle } from "./game";
import { SkillIcon } from "./SkillIcon";
import css from "./treasure.module.css";

export function Treasure({
  hero,
  prizes,
  en,
  resume,
  audio,
}: {
  hero: Hero;
  prizes: Prize[];
  en: boolean;
  resume: () => void;
  audio: () => Mixer | null;
}) {
  const count = prizes.length;
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (count >= 7 && !reduced) {
      const release = audio()?.playRoyal();
      if (release) return release;
    }
    const timers = prizes.map((_, i) =>
      setTimeout(
        () => audio()?.reward(i, i === count - 1),
        reduced ? 100 * i : rewardAt(count, i),
      ),
    );
    if (count >= 7 && !reduced) {
      [0, 180, 330, 460, 570, 660, 760, 2110, 2470].forEach((at, i) =>
        timers.push(setTimeout(() => audio()?.royal(i), at)),
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [prizes, count, audio]);
  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label={en ? "VIP rewards" : "VIPの宝箱"}
      className={css.stage}
      data-royal={count >= 7 || undefined}
    >
      <ScrollHint en={en} />
      {count >= 7 && (
        <div className={css.cascade} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <div
              key={i}
              style={{ transform: "rotate(" + (i - 3) * 16 + "deg)" }}
            >
              <i
                style={{
                  backgroundColor: [
                    "#ff4a88",
                    "#ffa841",
                    "#ffde55",
                    "#87fff8",
                    "#95baff",
                    "#bb72ff",
                    "#ff62ca",
                  ][i],
                }}
              />
              {[0, 1, 2, 3].map((j) => (
                <b
                  key={j}
                  style={{ animationDelay: 700 + j * 290 + i * 34 + "ms" }}
                >
                  {["✦", "◆", "★", "7"][(i + j) % 4]}
                </b>
              ))}
            </div>
          ))}
        </div>
      )}
      <div className={css.rays} aria-hidden="true">
        {Array.from(
          {
            length: count >= 7 ? 80 : count >= 5 ? 56 : count === 4 ? 28 : 16,
          },
          (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 100) + "%",
                animationDelay:
                  (count >= 7 ? (i % 2 ? 0.74 : 2.42) : 0.28) +
                  (i % 13) * 0.07 +
                  "s",
                background: ["#ffd451", "#ff578b", "#86fff2", "#fffad0"][i % 4],
              }}
            />
          ),
        )}
      </div>
      <div className={css.panel}>
        <div className={css.kicker}>
          {count > 7
            ? "★　RANK UP　★"
            : count >= 7
              ? "♛　ROYAL RESERVE　♛"
              : "✦　VIP SPECIAL　✦"}
        </div>
        <h2>
          {count >= 12
            ? "JACKPOT!"
            : count === 10
              ? "LEGENDARY!"
              : count >= 7
                ? "LUCKY 7!"
                : count === 5
                  ? "GOLD!"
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
              fill={count >= 7 ? "#662ebe" : "#b52b3c"}
              d="M18 12H62V25H18Z"
            />
            <path fill="#ff6840" d="M19 13h42v3H19z" />
            <path fill="#fff0a2" d="M12 13h3v9h-3zm53 0h3v9h-3z" />
          </g>
          <path fill="#4a2130" d="M7 24h66v25H7z" />
          <path fill="#ffe985" d="M9 25h62v5H9zM10 44h60v3H10z" />
          <path
            fill={count >= 7 ? "#9142ce" : "#e84b30"}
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
        <div className={css.list} data-multi={count > 7 || undefined}>
          {prizes.map(({ id, level }, i) => (
            <div key={i} style={{ animationDelay: rewardAt(count, i) + "ms" }}>
              <span>{id < 0 ? "✦" : <SkillIcon id={id} />}</span>
              <strong>
                {id < 0 ? (en ? "Reserve" : "秘蔵酒") : skillTitle(id, hero, en)}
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
      </div>
      <div className={css.resume}>
        <button onClick={resume}>
          {en ? "BACK TO THE BAR" : "営業再開"}　▶
        </button>
      </div>
    </section>
  );
}
