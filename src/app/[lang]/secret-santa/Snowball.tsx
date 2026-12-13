import { useCallback, useEffect, useRef, useState } from "react";
import type { View, Person } from "@/lib/santa/game";
import {
  avatars,
  character,
  portraits,
  type Character,
} from "@/lib/santa/avatars";
import { Avatar } from "./Avatar";
import { connect, type Sync } from "./link";
import { traits } from "./traits";
import { cpu, initial, step, snapshot, over } from "./fight";
import { rink } from "./rink";
import { play } from "./sound";
import s from "./snowball.module.css";

const codes: Record<string, number> = {
  ArrowLeft: 1,
  KeyA: 1,
  ArrowRight: 2,
  KeyD: 2,
  ArrowUp: 4,
  KeyW: 4,
  ArrowDown: 8,
  KeyS: 8,
  Space: 16,
};
type Battle = { side: number; cast: Character[]; channel?: RTCDataChannel };
export default function Snowball({
  en,
  view,
  close,
  sync,
}: {
  en: boolean;
  view: View | null;
  close: () => void;
  sync: Sync;
}) {
  const t = (ja: string, enText: string) => (en ? enText : ja);
  const dialog = useRef<HTMLDialogElement>(null);
  const [roster, setRoster] = useState(view?.people ?? []);
  const me = roster.find((p) => p.id === view?.me);
  const [bot, setBot] = useState<Character>("shrimp");
  const [hero, choose] = useState<Character>(character(me?.avatar ?? "pigeon"));
  const [opponent, pick] = useState<Person>(),
    [match, start] = useState<Battle>(),
    [error, setError] = useState(false);
  const [waiting, wait] = useState(false),
    [done, finish] = useState("");
  const disconnect = useRef<() => void>(() => {}),
    finished = useRef(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    touch = useRef(0);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => {
      disconnect.current();
      el.close();
    };
  }, []);
  const back = useCallback(() => {
    disconnect.current();
    disconnect.current = () => {};
    start(undefined);
    pick(undefined);
    wait(false);
    finish("");
    finished.current = false;
    touch.current = 0;
    setError(false);
  }, []);
  const lost = useCallback(() => {
    if (!finished.current) {
      back();
      setError(true);
    }
  }, [back]);
  function battle() {
    if (!opponent || !me) {
      start({ side: 0, cast: [hero, bot] });
      return;
    }
    const host = me.id < opponent.id;
    wait(true);
    disconnect.current = connect(
      host,
      opponent.id,
      sync,
      (channel) => {
        // Repeat the character selection until both views have entered play.
        const announce = () => {
          if (channel.readyState === "open") channel.send("pick:" + hero);
        };
        const timer = setInterval(announce, 250);
        const expiry = setTimeout(lost, 10000);
        const stop = disconnect.current;
        disconnect.current = () => {
          clearInterval(timer);
          clearTimeout(expiry);
          stop();
        };
        channel.onmessage = (event) => {
          const other = avatars.find((id) => event.data === "pick:" + id);
          if (!other) return;
          clearInterval(timer);
          clearTimeout(expiry);
          announce();
          channel.onmessage = null;
          wait(false);
          start({
            side: host ? 0 : 1,
            cast: host ? [hero, other] : [other, hero],
            channel,
          });
        };
        announce();
      },
      lost,
    );
  }
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const cast = match?.cast ?? [hero, character(opponent?.avatar ?? bot)];
    const faces = Array.from(
      dialog.current!.querySelectorAll("[data-face] svg"),
      (svg) => {
        const image = new Image();
        const clone = svg.cloneNode(true) as SVGElement;
        clone.setAttribute("width", "64");
        clone.setAttribute("height", "64");
        image.src =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(new XMLSerializer().serializeToString(clone));
        return image;
      },
    );
    const draw = rink(el, cast, faces);
    let state = initial();
    const side = match?.side ?? 0,
      channel = match?.channel;
    draw(state, side, 0);
    if (!match) {
      faces.forEach((img) => {
        img.onload = () => draw(state, side, 0);
      });
      return () =>
        faces.forEach((img) => {
          img.onload = null;
        });
    }
    let keys = 0,
      remote = 0,
      last = performance.now(),
      heard = last,
      sent = 0,
      frame = 0,
      acc = 0,
      total = 0,
      received = -3;
    const clear = () => {
      keys = 0;
      touch.current = 0;
    };
    const key = (e: KeyboardEvent) => {
      const bit = codes[e.code];
      if (!bit || e.altKey || e.metaKey || e.ctrlKey) return;
      if (
        e.code === "Space" &&
        e.target instanceof HTMLButtonElement &&
        e.target !== dialog.current?.querySelector("[data-throw]")
      )
        return;
      e.preventDefault();
      keys = e.type === "keydown" ? keys | bit : keys & ~bit;
    };
    dialog.current
      ?.querySelector<HTMLButtonElement>("[data-throw]")
      ?.focus({ preventScroll: true });
    window.addEventListener("blur", clear);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    const listen = ({ data }: MessageEvent) => {
      if (typeof data !== "string" || data.length > 5000) return;
      if (data.startsWith("pick:")) return;
      try {
        const v = JSON.parse(data);
        if (side === 1 && snapshot(v) && v.time >= received) {
          received = v.time;
          state = v;
        } else if (side === 0 && Number.isInteger(v) && v >= 0 && v <= 31)
          remote = v;
        else return;
        heard = performance.now();
      } catch {
        return;
      }
    };
    channel?.addEventListener("message", listen);
    function run(now: number) {
      const input = keys | touch.current;
      if (channel && now - heard > 7500 && !over(state)) {
        lost();
        return;
      }
      acc += Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!channel || side === 0) {
        while (acc >= 1 / 60) {
          step(state, [input, channel ? remote : cpu(state)], 1 / 60, cast);
          acc -= 1 / 60;
        }
      }
      if (
        channel?.readyState === "open" &&
        now - sent >= 32 &&
        channel.bufferedAmount < 32000
      ) {
        channel.send(JSON.stringify(side ? input : state));
        sent = now;
      }
      const score = state.players[0].score + state.players[1].score;
      if (score !== total) {
        play("glass", score);
        total = score;
      }
      draw(state, side, now / 1000);
      if (over(state)) {
        const a = state.players[side].score,
          b = state.players[1 - side].score;
        finished.current = true;
        finish(a + " – " + b);
        play("join");
        if (!side && channel?.readyState === "open")
          for (let i = 0; i < 3; i++) channel.send(JSON.stringify(state));
        return;
      }
      frame = requestAnimationFrame(run);
    }
    frame = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("blur", clear);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      channel?.removeEventListener("message", listen);
      clear();
    };
  }, [match, hero, opponent, lost, bot]);
  const lineup = match?.cast ?? [hero, character(opponent?.avatar ?? bot)];
  const side = match?.side ?? 0;
  return (
    <dialog
      ref={dialog}
      aria-label={t("雪合戦", "Snowball fight")}
      className={s.game}
      onCancel={close}
    >
      <div className={s.top}>
        <b>❄　SNOWBALL CLUB</b>
        <button onClick={close}>{t("閉じる", "Close")} ×</button>
      </div>
      <div className={s.lineup}>
        {lineup.map((id, i) => (
          <div key={i}>
            <div data-face="">
              <Avatar id={id} />
            </div>
            <span>
              {i === side ? t("あなた", "YOU") : (opponent?.name ?? "CPU")}
              <small>{portraits[id][Number(en)]}</small>
            </span>
          </div>
        ))}
      </div>
      <canvas
        width={320}
        height={208}
        ref={canvas}
        aria-label={t("雪合戦のフィールド", "Snowball arena")}
      />
      {match ? (
        <>
          {done ? (
            <div className={s.bottom}>
              <b>{done}</b>
              <button className={s.go} onClick={back}>
                {t("もう一度", "Play again")}
              </button>
            </div>
          ) : (
            <div className={s.pad}>
              <div
                role="group"
                aria-label={t("移動", "Move")}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  move(e);
                }}
                onPointerMove={(e) => {
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
                }}
                onLostPointerCapture={() => (touch.current &= 16)}
              >
                ✥
              </div>
              <button onClick={back}>{t("やめる", "Quit")}</button>
              <button
                data-throw=""
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  touch.current |= 16;
                }}
                onLostPointerCapture={() => (touch.current &= 15)}
              >
                {t("投げる", "Fire")}
              </button>
            </div>
          )}
          <p>
            {traits[lineup[0]][Number(en)]}　/　
            {traits[lineup[1]][Number(en)]}
          </p>
        </>
      ) : waiting ? (
        <div className={s.bottom}>
          <p role="status">
            {t(
              "対戦相手を待っています。相手にもあなたを選んでもらってください。",
              "Waiting for your opponent to select you…",
            )}
          </p>
          <button onClick={back}>{t("戻る", "Back")}</button>
        </div>
      ) : (
        <>
          <p>
            {t(
              "45秒で5点先取。移動は左のパッドか矢印キー。投げるボタンかスペースを長押しで自動照準・連投。",
              "First to five in 45s. Move with the pad or arrows. Hold Fire or Space to throw. Auto aim.",
            )}
          </p>
          <div className={s.choose}>
            <button
              aria-label={t("前のキャラ", "Previous fighter")}
              onClick={() => choose(avatars[(avatars.indexOf(hero) + 15) % 16])}
            >
              ◀
            </button>
            <span>{traits[hero][Number(en)]}</span>
            <button
              aria-label={t("次のキャラ", "Next fighter")}
              onClick={() => choose(avatars[(avatars.indexOf(hero) + 1) % 16])}
            >
              ▶
            </button>
          </div>
          {!opponent && (
            <div className={s.choose}>
              <button
                aria-label={t("前のCPU", "Previous CPU")}
                onClick={() =>
                  setBot(avatars[(avatars.indexOf(bot) + 15) % 16])
                }
              >
                ◀
              </button>
              <span>CPU　{traits[bot][Number(en)]}</span>
              <button
                aria-label={t("次のCPU", "Next CPU")}
                onClick={() => setBot(avatars[(avatars.indexOf(bot) + 1) % 16])}
              >
                ▶
              </button>
            </div>
          )}
          {me && (
            <div className={s.bottom}>
              <select
                aria-label={t("対戦相手", "Opponent")}
                value={opponent?.id ?? ""}
                onChange={(e) =>
                  pick(roster.find((p) => p.id === e.target.value))
                }
              >
                <option value="">{t("CPUと練習", "CPU practice")}</option>
                {roster
                  .filter((p) => p.id !== me.id)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
              <button
                onClick={() => {
                  setError(false);
                  sync()
                    .then((v) => {
                      setRoster(v.people);
                      pick(undefined);
                    })
                    .catch(() => setError(true));
                }}
              >
                {t("更新", "Refresh")}
              </button>
            </div>
          )}
          {opponent && (
            <p>
              {t(
                "お互いに相手を選んでスタート。直接通信のため相手にIPアドレスが伝わる場合があります。",
                "Select each other and start. Direct play may expose your IP address to your opponent.",
              )}
            </p>
          )}
          {error && (
            <p role="alert">
              {t(
                "接続できませんでした。両方の画面を開いたまま再試行するか、CPUと遊んでください。",
                "Connection failed. Keep both windows open and retry, or try CPU practice.",
              )}
            </p>
          )}
          <button className={s.go} onClick={battle}>
            ▶　
            {opponent
              ? t("対戦スタート", "Start match")
              : t("練習スタート", "Start practice")}
          </button>
        </>
      )}
    </dialog>
  );
  function move(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    touch.current =
      (touch.current & 16) |
      (Math.abs(x) > Math.max(7, Math.abs(y) * 0.45) ? (x < 0 ? 1 : 2) : 0) |
      (Math.abs(y) > Math.max(7, Math.abs(x) * 0.45) ? (y < 0 ? 4 : 8) : 0);
  }
}
