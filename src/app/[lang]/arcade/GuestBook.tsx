import { useState } from "react";
import { guestFrame, profiles } from "./guests";
import type { Ledger } from "./ledger";
import { secrets } from "./secrets";
import css from "./guestBook.module.css";

export function GuestSprite({
  index,
  animated = false,
}: {
  index: number;
  animated?: boolean;
}) {
  return (
    <i aria-hidden="true" className={css.sprite}>
      {(animated ? [0, 1, 2, 3] : [0]).map((step) => {
        const { frame, steps, sheet } = guestFrame(profiles[index].skin, step);
        const rows = sheet ? 4 : steps ? 6 : 3;
        return (
          <i
            key={step}
            style={{
              backgroundImage:
                "url(/arcade/" +
                (sheet ?? (steps ? "steps" : "stride")) +
                ".webp)",
              backgroundSize: "400% " + rows * 100 + "%",
              backgroundPosition:
                ((frame % 4) * 100) / 3 +
                "% " +
                (Math.floor(frame / 4) * 100) / (rows - 1) +
                "%",
              animationDelay: step * 0.16 + "s",
            }}
          />
        );
      })}
      {guestFrame(profiles[index].skin, 0).sheet === "maltese" && (
        <span className={css.dog} />
      )}
    </i>
  );
}
export function GuestBook({
  record,
  en,
  fresh,
  sample = false,
}: {
  record: Ledger;
  en: boolean;
  fresh: number;
  sample?: boolean;
}) {
  const mask = sample ? (1 << profiles.length) - 1 : (record.seen ?? 0);
  const open = profiles.filter((_, i) => mask & (1 << i)).length;
  const first = (bits: number) => profiles.findIndex((_, i) => bits & (1 << i));
  const [choice, select] = useState(() => first(fresh || mask));
  const guest = profiles[choice];
  const count = record.guestKOs[choice];
  return (
    <details className={css.book} open={sample || !!fresh}>
      <summary>
        {en ? "Regulars" : "常連客図鑑"}　{open}/{profiles.length}{" "}
        <em>{Math.round((open * 100) / profiles.length)}%</em>
      </summary>
      <div className={css.grid}>
        {profiles.map((p, i) => {
          const known = !!(mask & (1 << i));
          return (
            <button
              type="button"
              key={i}
              aria-pressed={i === choice}
              aria-label={i + 1 + " " + (known ? p.name[+en] : "???")}
              disabled={!known}
              onClick={() => select(i)}
            >
              {known ? <GuestSprite index={i} /> : <i className={css.lock}>?</i>}
              <em>
                {fresh & (1 << i) ? "NEW" : String(i + 1).padStart(2, "0")}
              </em>
            </button>
          );
        })}
      </div>
      {guest && (
        <div aria-live="polite" className={css.card}>
          <GuestSprite index={choice} animated key={choice} />
          <div>
            <strong>{guest.name[+en]}</strong>{" "}
            <em>
              {sample
                ? "DEMO"
                : count
                  ? count + " KO"
                  : en
                    ? "Not tracked yet"
                    : "集計前"}
            </em>
            <q>{guest.quote[+en]}</q>
            <small>{guest.tip[+en]}</small>
          </div>
        </div>
      )}
      <p>
        {en
          ? "Defeat a regular to reveal their profile. KOs are counted from this update at shift end."
          : "常連を倒すとプロフィールが開きます。撃破数は今回の更新以降、営業終了時に集計します。"}
      </p>
    </details>
  );
}
export function skillProgress(mask: number) {
  const count = secrets.filter((_, i) => mask & (1 << i)).length;
  return (
    count +
    "/" +
    secrets.length +
    " · " +
    Math.round((100 * count) / secrets.length) +
    "%"
  );
}
