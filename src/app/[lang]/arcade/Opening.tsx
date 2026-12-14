import { useCallback, useEffect, useRef, useState } from "react";
import type { Mixer } from "./audio";
import css from "./opening.module.css";

export const crewNames = { manager: "Mune", staff: "Megu", dj: "Tai" };

const lines = [
  [
    "manager",
    2800,
    "おいおい、開けた途端に\n満席かよ！",
    "We just opened and we’re\nalready packed?!",
  ],
  [
    "dj",
    2500,
    "Megu、そのショット全部、\n何人分だよ？",
    "Megu, how many people\nare those shots for?",
  ],
  ["staff", 2100, "これ？　私の分だけど。", "These? They’re mine."],
  ["dj", 2200, "……まだ一曲目だぞ。", "…We’re still on the first song."],
  ["manager", 3400, "そんなに飲みてぇなら……", "You wanna drink that bad?"],
] as const;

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
  const [shout, setShout] = useState(false);
  const done = useRef(false);
  const [speaker, duration, ja, english] = lines[beat];
  const last = beat === lines.length - 1;
  const skip = useCallback(() => {
    if (done.current) return;
    done.current = true;
    finish();
  }, [finish]);
  const next = useCallback(() => {
    if (last) skip();
    else setBeat(beat + 1);
  }, [beat, last, skip]);

  useEffect(() => {
    const timer = setTimeout(next, duration);
    const cue = setTimeout(
      () => {
        if (last) {
          setShout(true);
          audio()?.fx("cheers");
        } else if (beat === 0) audio()?.fx("bell");
        else if (speaker === "staff") audio()?.fx("bass");
      },
      last ? 1250 : 180,
    );
    return () => {
      clearTimeout(timer);
      clearTimeout(cue);
    };
  }, [audio, beat, duration, last, next, speaker]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.key === "Escape") skip();
      else if (
        ["Enter", " "].includes(event.key) &&
        !(event.target instanceof HTMLButtonElement)
      ) {
        event.preventDefault();
        skip();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [skip]);

  return (
    <section className={css.stage} data-speaker={speaker}>
      <div className={css.scene} aria-hidden="true">
        <div className={css.rush} />
        <div className={css.crew} data-show={beat > 0 && !last} />
        <div className={css.cut} data-show={last} />
      </div>
      <div className={css.label}>20:00　/　LAST CALL</div>
      <div className={css.box} aria-live="polite" aria-atomic="true">
        <b>{crewNames[speaker]}</b>
        <p key={beat}>
          {en ? english : ja}
          {shout && (
            <>
              <br />
              <strong>
                {en ? "Then let’s go all night!" : "とことん飲もうや！"}
              </strong>
            </>
          )}
        </p>
      </div>
      <button
        className={css.advance}
        onClick={next}
        aria-label={en ? "Next line" : "次のセリフ"}
      />
      <button className={css.skip} onClick={skip}>
        {en ? "SKIP" : "スキップ"} ▶▶
      </button>
    </section>
  );
}
