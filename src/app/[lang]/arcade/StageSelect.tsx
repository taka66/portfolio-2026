import { ScrollHint } from "./ScrollHint";
import {
  hardUnlocked,
  bestKO,
  type BestKOs,
  labels,
  releasedStages,
  type ReleasedStage,
} from "./ledger";
import css from "./game.module.css";

const artwork = {
  bar: "room",
  street: "izakaya",
  club: "karaoke",
};

type Props = {
  en: boolean;
  unlocked: number;
  bestKOs?: BestKOs;
  selected: ReleasedStage;
  hard: boolean;
  onHard: (hard: boolean) => void;
  chooseCrew: boolean;
  unlocks: string;
  tutorial: boolean;
  setTutorial: (enabled: boolean) => void;
  onSelect: (stage: ReleasedStage) => void;
  onBack: () => void;
  onConfirm: () => void;
};

export function StageSelect({
  en,
  unlocked,
  bestKOs,
  selected,
  hard,
  onHard,
  chooseCrew,
  unlocks,
  tutorial,
  setTutorial,
  onSelect,
  onBack,
  onConfirm,
}: Props) {
  const heading = en ? "SELECT STAGE" : "ステージ選択";
  return (
    <div className={css.crewScreen}>
      <div className={css.selectCrew}>
        <ScrollHint en={en} />
        <h1>{heading}</h1>
        <div
          className={css.stages}
          role="group"
          aria-label={heading}
          onKeyDown={(event) => {
            const dir = ["ArrowLeft", "ArrowUp"].includes(event.key)
              ? -1
              : ["ArrowRight", "ArrowDown"].includes(event.key)
                ? 1
                : 0;
            if (!dir) return;
            event.preventDefault();
            const cards = Array.from(
              event.currentTarget.querySelectorAll<HTMLButtonElement>(
                "button:enabled",
              ),
            );
            const index = cards.indexOf(event.target as HTMLButtonElement);
            if (index < 0) return;
            const next = cards[(index + dir + cards.length) % cards.length];
            next.focus();
            next.click();
          }}
        >
          {releasedStages.map((stage, i) => {
            const locked = i > unlocked;
            const active = stage === selected;
            return (
              <button
                key={stage}
                disabled={locked}
                aria-pressed={active}
                autoFocus={active}
                onClick={() => onSelect(stage)}
              >
                <span
                  className={css.stageImage}
                  style={{
                    backgroundImage: "url(/arcade/" + artwork[stage] + ".webp)",
                  }}
                />
                <span className={css.stageInfo}>
                  <span className={css.stageNumber}>STAGE 0{i + 1}</span>
                  <strong>{labels[i][+en]}</strong>
                  <small>
                    {locked ? (
                      <>
                        <svg
                          width="12"
                          height="14"
                          viewBox="0 0 12 14"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path
                            fillRule="evenodd"
                            d="M2 6V2h2V0h4v2H4v4h4V2h2v4h2v8H0V6zm3 3v3h2V9z"
                          />
                        </svg>
                        {en ? `Clear stage ${i}` : `ステージ${i}クリアで解放`}
                      </>
                    ) : active ? (
                      en ? (
                        "▶ SELECTED"
                      ) : (
                        "▶ 選択中"
                      )
                    ) : en ? (
                      "OPEN"
                    ) : (
                      "解放済み"
                    )}
                    {!locked && <span>BEST KO {bestKO(bestKOs, stage)}</span>}
                  </small>
                </span>
              </button>
            );
          })}
        </div>
        {hardUnlocked(unlocked, selected) && (
          <div
            className={css.difficulty}
            role="group"
            aria-label={en ? "Difficulty" : "難易度"}
          >
            <button aria-pressed={!hard} onClick={() => onHard(false)}>
              NORMAL
            </button>
            <button aria-pressed={hard} onClick={() => onHard(true)}>
              HARD
            </button>
            <small>
              {en
                ? "HARD · Enemies gain HP and hit harder. Regulars chase faster. Difficulty rises from 2 to 8 min."
                : "HARDは敵のHPと攻撃力が上がり、固有敵の追跡も高速化。2〜8分でさらに強くなります"}
            </small>
          </div>
        )}
        {unlocks && (
          <div className={css.unlockNotice}>
            <strong>{en ? "Clear to unlock" : "クリアで仲間に"}</strong>{" "}
            {unlocks}
          </div>
        )}
        {selected === "bar" && !hard && (
          <label className={css.teachToggle}>
            <input
              type="checkbox"
              checked={tutorial}
              onChange={(e) => setTutorial(e.target.checked)}
            />
            {en
              ? "Guide me through the first minute"
              : "最初の1分間、遊び方を表示"}
          </label>
        )}
      </div>
      <div className={css.confirmCrew}>
        <button onClick={onBack}>{en ? "BACK" : "戻る"}</button>
        <button className={css.start} onClick={onConfirm}>
          ▶{" "}
          {chooseCrew
            ? en
              ? "SELECT CREW"
              : "キャラ選択へ"
            : en
              ? "START"
              : "店内で開始"}
        </button>
      </div>
    </div>
  );
}
