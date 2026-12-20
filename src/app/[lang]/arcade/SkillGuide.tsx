import { personalLimit, sharedLimit } from "./slots";
import { useEffect, useRef, useState } from "react";
import { crewNames, heroes, type Hero } from "@/lib/sales";
import { pathsByHero, menu, skillTitle, caps, startingSkill } from "./game";
import { playableHeroes } from "./ledger";
import { drunkMoves } from "./chi";
import { conditions, skillGuide, skillGrowth } from "./guideData";
import { SkillIcon } from "./SkillIcon";
import { ScrollHint } from "./ScrollHint";
import css from "./skillGuide.module.css";

type Props = {
  initial: Hero;
  en: boolean;
  describe: (name: string) => string;
  close: () => void;
  current: { hero: Hero; upgrades: number[] } | null;
};
const portraits: Partial<Record<Hero, string>> = {
  manager: "mune-walk",
  staff: "select-staff-floor",
  dj: "dj-floor",
};
const tabs = [
  ["固有技", "Signature"],
  ["組み合わせ", "Combos"],
  ["共通技", "Shared"],
];
export function SkillGuide({ initial, en, describe, close, current }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [hero, setHero] = useState(initial);
  const [page, setPage] = useState(0);
  const lang = +en;
  const levels = current?.hero === hero ? current.upgrades : null;
  const data = skillGuide(hero);
  const paths = pathsByHero[hero];
  const paused = !playableHeroes.includes(hero);
  const cycle = (step: number) =>
    setHero(
      heroes[(heroes.indexOf(hero) + heroes.length + step) % heroes.length],
    );
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const ingredient = (id: number, level: number) => {
    const owned = levels?.[id] ?? 0;
    return (
      <span data-ready={!!levels && owned >= level}>
        <SkillIcon id={id} />
        {skillTitle(id, hero, en)}{" "}
        <b>
          {levels && owned >= level ? "✓ " : ""}Lv.{levels ? owned + "/" : ""}
          {level}
        </b>
      </span>
    );
  };
  return (
    <dialog
      ref={dialog}
      className={css.guide}
      aria-labelledby="skill-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <div className={css.top}>
          <h2 id="skill-title">{en ? "Skill guide" : "技図鑑"}</h2>
          <button onClick={close}>{en ? "Close" : "閉じる"} ×</button>
        </div>
        <div className={css.switcher}>
          <button
            onClick={() => cycle(-1)}
            aria-label={en ? "Previous character" : "前のキャラ"}
          >
            ◀
          </button>
          <i
            aria-hidden="true"
            style={{
              backgroundImage:
                "url(/arcade/" +
                (portraits[hero] ?? "select-" + hero) +
                ".webp)",
              backgroundSize:
                (hero === "fuji" ? 800 : hero === "rio" ? 200 : 400) + "% auto",
            }}
          />
          <select
            aria-label={en ? "Character" : "キャラクター"}
            value={hero}
            onChange={(e) => setHero(e.target.value as Hero)}
          >
            {heroes.map((id) => (
              <option key={id} value={id}>
                {crewNames[id]}
                {playableHeroes.includes(id)
                  ? ""
                  : en
                    ? " (Paused)"
                    : "（休止中）"}
              </option>
            ))}
          </select>
          <button
            onClick={() => cycle(1)}
            aria-label={en ? "Next character" : "次のキャラ"}
          >
            ▶
          </button>
        </div>
        <div
          className={css.tabs}
          role="group"
          aria-label={en ? "Category" : "技の種類"}
        >
          {tabs.map((label, i) => (
            <button
              key={i}
              aria-pressed={page === i}
              onClick={() => setPage(i)}
            >
              {label[lang]}
            </button>
          ))}
        </div>
      </header>
      <div
        key={hero + page}
        className={css.body}
        tabIndex={0}
        role="region"
        aria-label={crewNames[hero] + " " + tabs[page][lang]}
      >
        <ScrollHint en={en} />
        <p className={css.intro}>{en
          ? `${personalLimit} personal slots (including your starter), ${sharedLimit} shared. Meals and new path gifts are free. Evolve a pair in the same category to free a slot. Two personal skills at Lv.2 unlock follow-up damage.`
          : `初期技を含めて固有${personalLimit}枠、共通${sharedLimit}枠。まかないと分岐で覚える新技は枠外。同じ枠種の2技を進化させると1枠空きます。固有技2つがLv.2になると追撃が発動します。`}</p>
        {!page && (
          <p className={css.intro}>
            {paused &&
              (en ? "Currently unavailable. " : "現在はプレイ休止中。")}
            {describe(crewNames[hero])}
          </p>
        )}
        {page === 1 ? (
          <>
            <p className={css.intro}>
              {levels
                ? en
                  ? "Current / required level. ✓ means ready."
                  : "現在Lv. / 必要Lv.　✓ は条件達成"
                : en
                  ? "Raise both skills to the levels shown."
                  : "2つの技をそれぞれ表示のレベルまで上げると発動。"}
            </p>
            <ul>
              {data.recipes.map((r) => (
                <li key={r.name[0]} data-super={"line" in r}>
                  <div className={css.label}>
                    <strong>{r.name[lang]}</strong>
                    {"line" in r && <em>{en ? "SUPER" : "超必殺技"}</em>}
                  </div>
                  <div className={css.ingredients}>
                    {ingredient(r.base, r.level)} ＋{" "}
                    {ingredient(r.partner, r.level)}
                  </div>
                  <p>{r.effect[lang]}</p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <ul>
              {(page === 0 ? data.personal : data.shared).map((id) => {
                const delta = skillGrowth(
                  id,
                  levels?.[id] ?? (id < 8 ? 0 : 1),
                  levels ? levels[id] + 1 : caps[id],
                  en,
                );
                return (
                  <li key={id} className={css.skill}>
                    <SkillIcon id={id} level={levels?.[id] || 1} />
                    <div>
                      <div className={css.label}>
                        <strong>{skillTitle(id, hero, en)}</strong>
                        {startingSkill[hero] === id && (
                          <em>{en ? "START" : "初期技"}</em>
                        )}
                        {Number.isFinite(caps[id]) && (
                          <small>
                            {levels ? "Lv." + levels[id] + "/" : "MAX "}
                            {caps[id]}
                          </small>
                        )}
                      </div>
                      <p>
                        {id === 0 && hero !== "manager"
                          ? en
                            ? "Add one shot to each basic attack."
                            : "通常攻撃の同時発射数が1つ増える。"
                          : menu[id][lang + 2]}
                      </p>
                      {delta && (levels?.[id] ?? 0) < caps[id] && (
                        <small>
                          {levels
                            ? en
                              ? "Base · "
                              : "基本値　"
                            : id < 8
                              ? "Lv.0 → MAX · "
                              : "Lv.1 → MAX · "}
                          {delta}
                        </small>
                      )}
                      {conditions.has(id) && (
                        <small>{conditions.get(id)?.[lang]}</small>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
            {!page && hero === "chi" && (
              <>
                <h3>
                  {en ? "Blackout · 50% spirit" : "記憶なし · 酔い度50％以上"}
                </h3>
                <p>{drunkMoves.map((m) => m[lang]).join(" ／ ")}</p>
              </>
            )}
            {!page && paths.length > 0 && (
              <>
                <h3>
                  {en ? "Lv.5 · Choose one path" : "Lv.5 分岐進化 · 1つ選択"}
                </h3>
                <ul>
                  {paths.map((path) => (
                    <li key={path.id}>
                      <div className={css.label}>
                        <strong>{path.name[lang]}</strong>
                        <small>{menu[path.id][lang]}</small>
                      </div>
                      <p>{path.effect[lang]}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}
