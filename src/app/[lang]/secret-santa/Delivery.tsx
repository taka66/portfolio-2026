"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import type { Person } from "@/lib/santa/game";
import { Avatar } from "./Avatar";
import type { AvatarId } from "@/lib/santa/avatars";
import { play } from "./sound";
import { Stardust } from "./Stardust";
import Tree from "./Tree";
import s from "./santa.module.css";

export function Ceremony({
  people,
  en,
  finish,
}: {
  people: Person[];
  en: boolean;
  finish: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const timer = window.setTimeout(finish, 5450);
    return () => {
      clearTimeout(timer);
      el.close();
    };
  }, [finish]);
  return (
    <dialog
      ref={dialog}
      className={s.ceremony}
      onCancel={finish}
      aria-label={en ? "Draw complete" : "抽選完了"}
    >
      <div className={s.finale}>
        <div className={s.kicker}>
          SECRET SANTA　/　{String(people.length).padStart(2, "0")}
        </div>
        <Tree en={en} people={people} celebrate />
        <div aria-hidden className={s.post}>
          {people.map((p, i) => (
            <span
              key={p.id}
              style={
                {
                  "--fall": (i % 7) * 0.08 + "s",
                  "--dest": ((i + 0.5) * 90) / people.length + 5 + "%",
                  "--drift": ((i * 37) % 46) + 42 + "%",
                  "--rot": ((i * 59) % 80) - 40 + "deg",
                } as CSSProperties
              }
            />
          ))}
          <Stardust />
          <b />
        </div>
        <p>{en ? "Your letters are ready." : "みんなの手紙ができました。"}</p>
        <button onClick={finish}>{en ? "Continue" : "先に進む"}　→</button>
      </div>
    </dialog>
  );
}

function Seal({ side }: { side: "left" | "right" }) {
  return (
    <span className={s.wax} data-half={side}>
      <svg
        viewBox="-32 -32 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <circle r="27" opacity=".65" strokeWidth=".8" />
        <circle r="24" strokeDasharray="1 3" opacity=".8" />
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${60 * i})`}
            d="M0 0V-20 M-5 -15L0 -10L5 -15 M-4 -8L0 -5L4 -8"
          />
        ))}
      </svg>
    </span>
  );
}

export function Letter({
  en,
  name,
  recipient,
  portrait,
  busy,
  open,
  close,
}: {
  en: boolean;
  name: string;
  recipient?: string;
  portrait?: AvatarId;
  busy: boolean;
  open: () => void;
  close: () => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = button.current;
    if (!el || el.getBoundingClientRect().bottom < innerHeight) return;
    if (matchMedia("(max-width:820px)").matches) {
      el.parentElement?.scrollIntoView({
        block: "center",
        behavior: "instant",
      });
    }
  }, []);
  const hold = useRef<number | undefined>(undefined);
  const held = useRef(false);
  useEffect(() => () => window.clearTimeout(hold.current), []);
  function stopPress() {
    window.clearTimeout(hold.current);
    button.current?.parentElement?.removeAttribute("data-press");
  }
  function reveal() {
    stopPress();
    button.current?.parentElement?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    play("paper");
    open();
  }
  const label = en ? "Open your letter" : "封を開ける";
  const hide = en ? "Close" : "閉じる";
  return (
    <div className={s.letter} data-open={!!recipient}>
      <div className={s.mail}>
        <div className={s.back} />
        <div className={s.lantern} />
        <div className={s.flap}>
          <div />
        </div>
        {recipient && (
          <article className={s.card} aria-live="polite">
            {portrait ? (
              <span className={s.recipientAvatar} data-play="true">
                <Avatar id={portrait} />
              </span>
            ) : (
              <div aria-hidden="true">✧　✦　✧</div>
            )}
            <small>{en ? "Your gift goes to" : "あなたが贈る相手は"}</small>
            <h2 data-long={Array.from(recipient).length > 10}>{recipient}</h2>
            <i>Merry Christmas</i>
          </article>
        )}
        <div className={s.pocket} />
        <div className={s.stamp} aria-hidden="true">
          <Seal side="left" />
          <Seal side="right" />
          <span data-long={Array.from(name).length > 10}>
            {en ? "For " + name : name + "さんへ"}
          </span>
        </div>
        {recipient && (
          <div aria-hidden="true" className={s.sparks}>
            {Array.from({ length: 24 }, (_, i) => (
              <i
                key={i}
                style={
                  {
                    "--angle": i * 15 + "deg",
                    "--travel": 90 + ((i * 47) % 135) + "px",
                    "--delay": 460 + ((i * 91) % 425) + "ms",
                  } as CSSProperties
                }
              >
                ✦
              </i>
            ))}
          </div>
        )}
      </div>
      <button
        ref={button}
        className={s.unseal}
        aria-label={recipient ? hide : name + " · " + label}
        disabled={busy}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          held.current = false;
          if (recipient || busy) return;
          stopPress();
          e.currentTarget.parentElement?.setAttribute("data-press", "true");
          hold.current = window.setTimeout(() => {
            held.current = true;
            reveal();
          }, 520);
        }}
        onContextMenu={(e) => {
          if (!recipient) e.preventDefault();
        }}
        onPointerCancel={stopPress}
        onPointerUp={stopPress}
        onPointerLeave={stopPress}
        onKeyDown={() => {
          held.current = false;
        }}
        onClick={() => {
          if (held.current) {
            held.current = false;
            return;
          }
          if (recipient) close();
          else reveal();
        }}
      >
        {recipient ? hide : label}
        <span aria-hidden="true">{recipient ? " ×" : " ↗"}</span>
      </button>
    </div>
  );
}
