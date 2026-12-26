import { useCallback, useEffect, useRef, useState } from "react";
import type { Mixer } from "./audio";
import css from "./opening.module.css";

import { crewNames, type Hero } from "@/lib/sales";
import { kawaBarOpening, stories, venueLine } from "./story";

export function Opening({
  hero,
  bar,
  karaoke,
  en,
  finish,
  audio,
}: {
  hero: Hero;
  bar: boolean;
  karaoke: boolean;
  en: boolean;
  finish: () => void;
  audio: () => Mixer | null;
}) {
  const [beat, setBeat] = useState(0);
  const [shout, setShout] = useState(false);
  const done = useRef(false);
  const kawaIntro = bar && hero === "kawa";
  const { opening: lines, shout: finalLine } = kawaIntro ? kawaBarOpening : stories[hero];
  const [speaker, ja, english] = venueLine(lines[beat], hero, karaoke);
  const duration = kawaIntro
    ? [3500, 3900, 1500, 3500][beat]
    : [bar ? 4800 : 2800, 2600, 2700, 2400, 3500][beat];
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
      <div className={css.scene} data-karaoke={karaoke && hero !== "dj"} aria-hidden="true">
        {kawaIntro ? (
          lines.map((_, index) => (
            <div
              key={index}
              className={css.kawaPanel}
              data-show={beat === index}
              style={{
                backgroundImage: `url(/arcade/kawa-opening-${index}.webp)`,
                backgroundPosition: ["48% 0%", "63% 36%", "40% 36%", "64% 36%"][index],
              }}
            />
          ))
        ) : (
          <>
            <div className={css.rush} data-pan={bar} />
            <div className={css.crew} data-show={beat > 0 && !last} />
            <div className={css.cut} data-show={last} data-hero={hero} />
          </>
        )}
      </div>
      <div className={css.label}>20:00　/　LAST CALL</div>
      <div className={css.box} aria-live="polite" aria-atomic="true">
        <b>{crewNames[speaker]}</b>
        <p key={beat}>
          {en ? english : ja}
          {shout && (
            <>
              <br />
              <strong>{finalLine[+en]}</strong>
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
