import { useRef, useState, useEffect } from "react";
import { atmosphere } from "./atmosphere";
import Guests from "./Guests";
import type { AvatarId } from "@/lib/santa/avatars";
import type { useMusic } from "./useMusic";
import { fireplace, play } from "./sound";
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
  player,
  cast,
}: {
  en: boolean;
  date: string;
  sound: boolean;
  player: ReturnType<typeof useMusic>;
  cast: AvatarId[];
}) {
  const music = player.playing;
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false),
    [lit, setLit] = useState(true),
    [storm, shake] = useState(0),
    [chat, setChat] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const effects = useRef<ReturnType<typeof atmosphere>>(undefined);
  useEffect(() => {
    if (!open || chat || !canvas.current) return;
    const scene = atmosphere(canvas.current);
    effects.current = scene;
    return () => {
      scene?.destroy();
      effects.current = undefined;
    };
  }, [open, chat]);
  useEffect(() => {
    if (open) effects.current?.update(lit, music, storm);
  }, [open, lit, music, storm, chat]);
  const label = en ? "Santa’s workshop" : "サンタの仕事部屋";
  const secret = storm > 0 && storm % 5 === 0;
  useEffect(() => {
    if (open && lit && sound && !chat) return fireplace();
  }, [open, lit, sound, chat]);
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
          setChat(false);
          shake(0);
        }}
      >
        {open && (
          <div className={s.stage} data-chat={chat}>
            <div className={s.top}>
              <span>✦　{until(date, en)}</span>
              <button onClick={() => dialog.current?.close()}>
                {en ? "Close" : "閉じる"}　×
              </button>
            </div>
            {chat ? (
              <Guests cast={cast} en={en} leave={() => setChat(false)} />
            ) : (
              <>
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
                    onClick={player.toggle}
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
                <div className={s.menu}>
                  <button
                    type="button"
                    onClick={player.toggle}
                    aria-pressed={music}
                  >
                    {music ? "Ⅱ" : "♫"}　
                    {player.failed
                      ? en
                        ? "Retry"
                        : "再生を再試行"
                      : player.title}
                  </button>
                  <button type="button" onClick={player.next}>
                    {en ? "Next track" : "次の曲"} ↻
                  </button>
                  <button type="button" onClick={() => setChat(true)}>
                    {en ? "Eavesdrop" : "会話をのぞく"}　↗
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
