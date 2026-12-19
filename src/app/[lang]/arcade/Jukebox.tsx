import { ScrollHint } from "./ScrollHint";
import { useEffect, useRef, useState } from "react";
import type { Ledger } from "./ledger";
import { jukeboxTracks } from "./jukeboxTracks";
import { street } from "./street";
import { drawChest } from "./vault";
import css from "./jukebox.module.css";

export function Jukebox({
  en,
  record,
  close,
}: {
  en: boolean;
  record: Ledger;
  close: () => void;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLAudioElement>(null);
  const tracks = jukeboxTracks(record);
  const first = tracks.findIndex((t) => t.file === "mune");
  const [index, select] = useState(first);
  const [error, setError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const track = tracks[index];
  const number = (i: number) => String(i + 1).padStart(2, "0");
  useEffect(() => {
    const dialog = panel.current!,
      audio = player.current!;
    audio.volume = 0.65;
    dialog.showModal();
    const hide = () => {
      if (document.hidden) audio.pause();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      audio.pause();
      dialog.close();
    };
  }, []);
  function choose(i: number) {
    const audio = player.current!;
    if (tracks[i].lock) return;
    if (i === index && !audio.paused) {
      audio.pause();
      return;
    }
    setError(false);
    select(i);
    if (i !== index || audio.error)
      audio.src = "/arcade/" + tracks[i].file + ".mp3";
    audio.loop = !tracks[i].short;
    void audio.play().catch((e) => {
      if (e.name !== "AbortError") setError(true);
    });
  }
  const { art } = track;
  return (
    <dialog
      ref={panel}
      className={css.box}
      aria-label="Jukebox"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <ScrollHint en={en} />
      <header>
        <div className={css.head}>
          <b>JUKEBOX</b>
          <small>
            {tracks.filter((t) => !t.lock).length} / {tracks.length}
          </small>
          <button onClick={close}>{en ? "BACK" : "戻る"}</button>
        </div>
        <div
          className={css.art}
          style={
            "image" in art
              ? {
                  backgroundImage: "url(/arcade/" + art.image + ".webp)",
                  backgroundSize: "panel" in art
                    ? `100% ${(art.rows ?? 3) * 100}%`
                    : "cover",
                  backgroundPosition: "panel" in art ? art.panel : art.position,
                }
              : undefined
          }
        >
          {"canvas" in art && (
            <canvas
              aria-hidden="true"
              width={360}
              height={120}
              ref={(canvas) => {
                const ctx = canvas?.getContext("2d");
                if (!ctx) return;
                ctx.clearRect(0, 0, 360, 120);
                if (art.canvas === "alley") {
                  ctx.drawImage(street(), 0, 0, 360, 120, 0, 0, 360, 120);
                } else {
                  ctx.save();
                  ctx.imageSmoothingEnabled = false;
                  ctx.scale(2, 2);
                  drawChest(ctx, { x: 90, y: 46, count: 7, born: 0 }, 1, true);
                  ctx.restore();
                }
              }}
            />
          )}
          <span>
            {number(index)}　{track.title[+en]}
          </span>
        </div>
        <audio
          controls
          preload="none"
          ref={player}
          src={"/arcade/" + tracks[first].file + ".mp3"}
          loop={!track.short}
          aria-label={track.title[+en]}
          onPlaying={() => {
            setError(false);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() => setError(true)}
        />
        {error && (
          <small role="alert">
            {en
              ? "Playback failed. Select a track to retry."
              : "再生できませんでした。曲を選び直してください。"}
          </small>
        )}
      </header>
      <div className={css.list}>
        {tracks.map((t, i) => (
          <button
            key={t.file}
            aria-current={i === index ? "true" : undefined}
            disabled={!!t.lock}
            onClick={() => choose(i)}
          >
            <b>{i === index && playing ? "Ⅱ" : number(i)}</b>
            <span>{t.title[+en]}</span>
            <small>{t.lock ? t.lock[+en] : t.tag}</small>
          </button>
        ))}
      </div>
    </dialog>
  );
}
