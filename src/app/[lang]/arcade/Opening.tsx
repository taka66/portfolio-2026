import { useEffect, useState } from "react";
import type { Mixer } from "./audio";
import css from "./opening.module.css";
export function Opening({
  en,
  finish,
  audio,
}: {
  en: boolean;
  finish: () => void;
  audio: () => Mixer | null;
}) {
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    const cues = [180, 2950, 4250, 6250];
    const timers = cues.map((delay, i) =>
      setTimeout(() => {
        if (i === 3) {
          finish();
          return;
        }
        setBeat(i + 1);
        const m = audio();
        if (i === 0) m?.fx("bell");
        if (i === 1) m?.fx("bass");
        if (i === 2) m?.fx("cheers");
      }, delay),
    );
    const skip = (event: KeyboardEvent) => {
      if (
        !event.repeat &&
        ["Escape", "Enter", " "].includes(event.key) &&
        !(event.target instanceof HTMLButtonElement)
      ) {
        event.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", skip);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", skip);
    };
  }, [audio, finish]);
  return (
    <section className={css.stage}>
      <div className={css.scene} aria-hidden="true">
        <div className={css.rush} />
        <div className={css.cut} data-show={beat >= 2} />
      </div>
      <div className={css.label}>20:00　/　LAST CALL</div>
      <div className={css.box} aria-live="polite">
        <b>{en ? "BARTENDER" : "店長"}</b>
        {beat < 2 ? (
          <p key="crowd">
            {en ? (
              "What the…? A whole mob of drunks just stormed in!"
            ) : (
              <>
                おいおい、酔っ払いが大勢
                <br />
                なだれ込んできやがった……
              </>
            )}
          </p>
        ) : (
          <p key="reply">
            {en ? "You wanna drink that bad?" : "そんなに飲みてぇなら……"}
            <br />
            {beat === 3 && (
              <strong>
                {en ? "Then let’s go all night!" : "とことん飲もうや！"}
              </strong>
            )}
          </p>
        )}
      </div>
      <button onClick={finish}>{en ? "SKIP" : "スキップ"} ▶▶</button>
    </section>
  );
}
