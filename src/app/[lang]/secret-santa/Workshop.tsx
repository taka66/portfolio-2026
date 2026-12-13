import { useRef, useState, useEffect } from "react";
import { atmosphere } from "./atmosphere";
import { play } from "./sound";
import s from "./workshop.module.css";

function until(date: string, en: boolean) {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((Date.parse(date) - today) / 86400000);
  if (!date || !Number.isFinite(days)) return "NORTH POLE";
  if (days < 0) return date;
  if (days === 0) return en ? "Today!" : "今日が交換日！";
  return en
    ? days + " day" + (days === 1 ? "" : "s") + " to go"
    : "交換まであと" + days + "日";
}

export function Workshop({
  en,
  date,
  sound,
  toggle,
}: {
  en: boolean;
  date: string;
  sound: boolean;
  toggle: () => void;
}) {
  const wasQuiet = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false),
    [lit, setLit] = useState(true),
    [storm, shake] = useState(0),
    [music, setMusic] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const effects = useRef<ReturnType<typeof atmosphere>>(undefined);
  useEffect(() => {
    if (!open || !canvas.current) return;
    const scene = atmosphere(canvas.current);
    effects.current = scene;
    return () => {
      scene?.destroy();
      effects.current = undefined;
    };
  }, [open]);
  useEffect(() => {
    if (open) effects.current?.update(lit, music, storm);
  }, [open, lit, music, storm]);
  const label = en ? "Santa’s workshop" : "サンタの仕事部屋";
  const secret = storm > 0 && storm % 5 === 0;
  useEffect(() => {
    if (!music || !open || !sound) return;
    const tune = [0, 2, 4, 3, 2, 1, 0, -1, 1, 3, 4, 2, 1, 0, -1, -1];
    let i = 0;
    const id = setInterval(() => {
      const note = tune[i++ % tune.length];
      if (note >= 0) play("glass", note);
    }, 395);
    return () => clearInterval(id);
  }, [music, open, sound]);
  function snow() {
    shake((x) => x + 1);
    play("glass", storm);
  }
  const drag = useRef<number | null>(null);
  return (
    <>
      <button
        className={s.enter}
        type="button"
        onClick={() => {
          wasQuiet.current = !sound;
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        ✧　{label}　↗
      </button>
      <dialog
        className={s.room}
        ref={dialog}
        aria-label={label}
        onClose={() => {
          setOpen(false);
          setMusic(false);
          shake(0);
          if (wasQuiet.current && sound) toggle();
        }}
      >
        {open && (
          <div className={s.stage}>
            <div className={s.top}>
              <span>✦　{until(date, en)}</span>
              <button onClick={() => dialog.current?.close()}>
                {en ? "Close" : "閉じる"}　×
              </button>
            </div>
            <div className={s.scene}>
              {secret && <div aria-hidden className={s.pigeon} />}
              <canvas aria-hidden ref={canvas} width={1536} height={1024} />
              <button
                className={s.globe}
                aria-label={en ? "Shake the globe" : "スノードームを振る"}
                onPointerDown={(e) => {
                  drag.current = e.clientX;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (
                    drag.current !== null &&
                    Math.abs(e.clientX - drag.current) > 28
                  ) {
                    drag.current = null;
                    snow();
                  }
                }}
                onPointerCancel={() => (drag.current = null)}
                onClick={(e) => {
                  if (!e.detail || drag.current !== null) snow();
                  drag.current = null;
                }}
              />
              <button
                className={s.hearth}
                aria-label={en ? "Fireplace" : "暖炉"}
                aria-pressed={lit}
                onClick={() => {
                  setLit(!lit);
                  play("paper");
                }}
              />
              <button
                className={s.music}
                aria-label={en ? "Music box" : "オルゴール"}
                aria-pressed={music}
                onClick={() => {
                  if (!sound && !music) toggle();
                  else if (music && sound && wasQuiet.current) toggle();
                  setMusic(!music);
                }}
              />
              <button
                className={s.box}
                aria-pressed={secret}
                aria-label={en ? "Unwrap the gift" : "プレゼントを開く"}
                onClick={() => {
                  shake(secret ? 0 : 5);
                  play("join");
                }}
              />
            </div>
            <p aria-live="polite">
              {secret
                ? en
                  ? "The pigeon missed the last train."
                  : "終電を逃したハトが泊まりに来ました。"
                : en
                  ? "Touch the globe, gramophone, fireplace or gift."
                  : "スノードームをなでたり、蓄音機を鳴らしたりしてみてください。"}
            </p>
          </div>
        )}
      </dialog>
    </>
  );
}
