import { useRef, useState, useEffect, type CSSProperties } from "react";
import { Artwork } from "./Avatar";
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
            <svg viewBox="0 0 800 650" aria-hidden="true" className={s.paint}>
              <defs>
                <linearGradient id="wall" x2="0" y2="1">
                  <stop stopColor="#0c1423" />
                  <stop offset="1" stopColor="#3f2530" />
                </linearGradient>
                <linearGradient id="wood" x2="0" y2="1">
                  <stop stopColor="#a35431" />
                  <stop offset=".12" stopColor="#693425" />
                  <stop offset="1" stopColor="#271722" />
                </linearGradient>
                <radialGradient id="lamp">
                  <stop stopColor="#ffdc70" />
                  <stop offset="1" stopColor="#ff7020" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="glass" cx=".38" cy=".34" r=".69">
                  <stop stopColor="#386079" />
                  <stop offset=".65" stopColor="#11243e" />
                  <stop offset=".91" stopColor="#34475b" />
                  <stop offset="1" stopColor="#e8cead" />
                </radialGradient>
                <clipPath id="round">
                  <circle cx="400" cy="336" r="189" />
                </clipPath>
              </defs>
              <path fill="url(#wall)" d="M0 0H800V650H0Z" />
              {Array.from({ length: 20 }, (_, i) => (
                <path
                  key={i}
                  d={`M${40 * i} 0v476`}
                  stroke="#ffd498"
                  opacity=".06"
                />
              ))}
              <path
                fill="#142a45"
                stroke="#714239"
                strokeWidth="13"
                d="M-10 402V212a94 94 0 0 1 188 0v190Z"
              />
              <circle cx="65" cy="195" r="30" fill="#ffe7bb" />
              <path
                fill="#52728c"
                d="M0 335L47 247L99 311L156 221L178 255V389H0Z"
              />
              <path d="M0 315Q60 360 178 302V402H0Z" fill="#cee1eb" />
              <path
                d="M96 119V401M0 262H175"
                stroke="#492930"
                strokeWidth="12"
              />
              <path d="M625 397V195H800V397" fill="#764134" />
              {Array.from({ length: 7 }, (_, i) => (
                <path
                  key={i}
                  d={`M625 ${212 + i * 26}h175m-${i % 2 ? 60 : 116} 0v26`}
                  stroke="#432435"
                  strokeWidth="4"
                />
              ))}
              <path d="M650 400V312a66 66 0 0 1 132 0v88" fill="#190f1b" />
              <rect x="605" y="178" width="200" height="25" fill="url(#wood)" />
              <g opacity={lit ? 1 : 0}>
                <circle
                  cx="715"
                  cy="341"
                  r="215"
                  fill="url(#lamp)"
                  opacity=".65"
                />
                <g className={s.fire}>
                  <path
                    fill="#ff8137"
                    d="M678 382Q649 360 682 309L697 338Q724 315 707 269Q753 309 742 341L760 311Q790 365 747 382Z"
                  />
                  <path
                    fill="#ffed93"
                    d="M688 381L712 322L725 353L744 338L735 381Z"
                  />
                </g>
              </g>
              <path d="M0 424H800V650H0Z" fill="url(#wood)" />
              {[459, 497, 552, 622].map((y) => (
                <path
                  key={y}
                  d={`M0 ${y}H800`}
                  stroke="#291321"
                  strokeWidth="3"
                  opacity=".6"
                />
              ))}
              <path
                d="M0 72Q400 140 800 72"
                stroke="#966240"
                strokeWidth="5"
                fill="none"
              />
              {Array.from({ length: 17 }, (_, i) => (
                <g
                  key={i}
                  transform={`translate(${i * 50} ${72 + i * (16 - i) * 0.53})`}
                >
                  <circle r="35" fill="url(#lamp)" opacity=".4" />
                  <circle r="6" fill="#ffe3a6" />
                </g>
              ))}
              <ellipse
                cx="399"
                cy="551"
                rx="222"
                ry="29"
                fill="#1a0e19"
                opacity=".7"
              />
              <circle
                cx="400"
                cy="336"
                r="192"
                fill="url(#glass)"
                stroke="#ffe1ab"
                strokeWidth="3"
              />
              <g clipPath="url(#round)">
                <circle
                  cx="400"
                  cy="306"
                  r="128"
                  fill="url(#lamp)"
                  opacity=".24"
                />
                {[-95, 95, 0].map((x, i) => (
                  <g
                    key={x}
                    transform={`translate(${400 + x} ${i === 2 ? 226 : 299}) scale(${i === 2 ? 1 : 0.64})`}
                  >
                    <path
                      d="M0 0L-60 100H-38L-90 171H-60L-110 224H110L60 171H90L38 100H60Z"
                      fill="#123838"
                      stroke="#ffe7ab"
                      strokeWidth="4"
                    />
                    <path
                      d="M-40 77Q0 110 46 75M-68 142Q12 180 67 144M-90 204Q20 234 86 196"
                      stroke="#ffd480"
                      strokeWidth="7"
                      strokeDasharray="2 14"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M0 -31L7 -7L30 0L7 7L0 31L-7 7L-30 0L-7 -7Z"
                      fill="#fff0af"
                    />
                  </g>
                ))}
                <path
                  d="M180 416Q275 391 391 435Q510 411 620 426V558H180Z"
                  fill="#ffefdb"
                />
                {secret && (
                  <g transform="translate(331 310) scale(2.15)">
                    <Artwork id="pigeon" />
                  </g>
                )}
                <g
                  key={storm}
                  transform={
                    storm % 2 ? "translate(800 0) scale(-1 1)" : undefined
                  }
                >
                  {Array.from({ length: 104 }, (_, i) => (
                    <circle
                      key={i}
                      cx={213 + ((i * 163) % 375)}
                      cy={151 + ((i * 113) % 357)}
                      r={1 + (i % 4)}
                      fill="#fff"
                      className={storm ? s.flake : undefined}
                      style={
                        {
                          "--x": (i % 2 ? 1 : -1) * (10 + (i % 70)) + "px",
                          "--y": -60 - (i % 160) + "px",
                          animationDelay: (i % 17) * 0.022 + "s",
                        } as CSSProperties
                      }
                    />
                  ))}
                </g>
                <path
                  d="M249 283Q267 219 339 192"
                  stroke="#fff"
                  strokeWidth="18"
                  strokeLinecap="round"
                  opacity=".4"
                  fill="none"
                />
                <path
                  d="M554 364Q550 414 506 451"
                  stroke="#fff"
                  strokeWidth="7"
                  strokeLinecap="round"
                  opacity=".3"
                  fill="none"
                />
              </g>
              <path
                fill="url(#wood)"
                stroke="#dbaa6b"
                strokeWidth="4"
                d="M278 485H522L552 550H248Z"
              />
              <text
                x="400"
                y="532"
                textAnchor="middle"
                fill="#ffe2a0"
                fontFamily="Georgia"
                fontSize="31"
                fontStyle="italic"
              >
                Secret Santa
              </text>
              <g transform="translate(108 496) rotate(-9)">
                <rect
                  x="-90"
                  y="-69"
                  width="180"
                  height="140"
                  rx="12"
                  fill="#c88c53"
                />
                <circle r="62" fill="#151320" />
                {[28, 41, 49, 56].map((r) => (
                  <circle
                    key={r}
                    r={r}
                    fill="none"
                    stroke="#443842"
                    strokeWidth="2"
                  />
                ))}
                <g className={music ? s.spin : undefined}>
                  <circle r="22" fill="#c9473a" />
                  <circle cy="-12" r="5" fill="#ffe7a0" />
                </g>
                <path
                  d="M70 -48V12L44 31"
                  stroke="#fff1c9"
                  strokeWidth="8"
                  fill="none"
                />
              </g>
              <g transform="translate(694 480) rotate(8)">
                <rect x="-56" y="-39" width="112" height="113" fill="#b42b33" />
                <path
                  d="M-65 -34H65M0 -38V75"
                  stroke="#ffc46f"
                  strokeWidth="19"
                />
                <path
                  d="M0 -44Q-55 -95 -45 -50L0 -44Q60 -99 40 -50Z"
                  fill="none"
                  stroke="#ffcd71"
                  strokeWidth="10"
                />
              </g>
            </svg>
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
              aria-label={en ? "Unwrap the gift" : "プレゼントを開く"}
              onClick={() => {
                shake(secret ? 0 : 5);
                play("join");
              }}
            />
            <p aria-live="polite">
              {secret
                ? en
                  ? "The pigeon missed the last train."
                  : "終電を逃したハトが泊まりに来ました。"
                : en
                  ? "Try the globe, fireplace or record."
                  : "ガラスの中や暖炉、レコードに触れてみてください。"}
            </p>
          </div>
        )}
      </dialog>
    </>
  );
}
