"use client";
import { useRef, useState, useEffect } from "react";
import {
  character,
  type Character,
  avatars,
  portraits,
  type AvatarId,
} from "@/lib/santa/avatars";
import s from "./avatars.module.css";
const cream = "#fff4da",
  red = "#ed4b3f",
  ink = "#251d29",
  pink = "#ff9a85",
  yellow = "#ffc049";
function Eyes({
  y = 39,
  x = 10,
  closed = false,
}: {
  y?: number;
  x?: number;
  closed?: boolean;
}) {
  return (
    <g transform={`translate(32 ${y})`}>
      {[-x, x].map((dx) => (
        <g key={dx} transform={`translate(${dx} 0)`}>
          <ellipse cy="4.5" rx="3.8" ry="2.2" fill={pink} opacity=".8" />
          {closed ? (
            <path d="M-3 0q3 3 6 0" fill="none" stroke={ink} strokeWidth="2" />
          ) : (
            <ellipse rx="2" ry="2.6" />
          )}
        </g>
      ))}
    </g>
  );
}
function Hat() {
  return (
    <g>
      <path d="M11 28Q13 5 32 6Q48 6 55 21L46 18L51 28Z" fill={red} />
      <path
        d="M18 20Q20 12 30 10"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        opacity=".35"
      />
      <circle cx="54" cy="20" r="5" fill={cream} />
      <rect x="9" y="23" width="44" height="8" rx="4" fill={cream} />
    </g>
  );
}
function Face({ id }: { id: Character }) {
  switch (id) {
    case "santa":
      return (
        <>
          <ellipse cx="32" cy="41" rx="21" ry="19" fill={cream} />
          <rect x="15" y="21" width="34" height="24" rx="12" fill="#ffc18c" />
          <g data-part="hat">
            {" "}
            <Hat />
          </g>
          <Eyes y={35} x={8} />
          <circle cx="32" cy="46" r="4" />
          <path
            fill="white"
            d="M32 40Q22 37 17 46Q26 50 32 44Q38 50 47 46Q42 37 32 40"
          />
          <ellipse cx="32" cy="40" rx="4.7" ry="3.5" fill="#ee8462" />
        </>
      );
    case "deer":
      return (
        <>
          <path
            d="M22 26Q12 17 15 8M15 16L8 12M42 26Q52 17 49 8M49 16L56 12"
            fill="none"
            stroke="#ffd394"
            strokeWidth="4"
          />
          <path
            fill="#bd692f"
            d="M19 37Q6 33 6 21Q17 21 23 28M45 37Q58 33 58 21Q47 21 41 28"
          />
          <ellipse cx="32" cy="37" rx="18" ry="20" fill="#d68b49" />
          <Eyes y={35} />
          <ellipse cx="32" cy="47" rx="12" ry="9" fill="#ffe2ae" />
          <g data-part="nose">
            {" "}
            <ellipse cx="32" cy="43" rx="6.7" ry="5.8" fill="#cf2a23" />
            <circle cx="30" cy="41" r="1.6" fill="white" />
          </g>
        </>
      );
    case "snow":
      return (
        <>
          <ellipse cx="32" cy="57" rx="23" ry="11" fill={cream} />
          <rect x="12" y="48" width="40" height="8" rx="4" fill={red} />
          <circle cx="32" cy="34" r="20" fill="#fffaf1" />
          <g data-part="topHat">
            {" "}
            <path d="M19 22L21 6H43L45 22Z" />
            <path stroke={red} strokeWidth="5" d="M20 17H44" />
            <path stroke={ink} strokeWidth="5" d="M13 22H51" />
          </g>
          <Eyes y={33} />
          <path d="M29 36L44 39L29 42" fill="#ff8831" />
          <path
            d="M26 44q6 6 12 0"
            fill="none"
            stroke={ink}
            strokeWidth="1.8"
            strokeDasharray="1 3"
          />
        </>
      );
    case "penguin":
      return (
        <>
          <rect x="10" y="9" width="44" height="56" rx="22" fill="#19263c" />
          <path fill={cream} d="M32 27C10 8 7 60 32 61C57 60 54 8 32 27" />
          <Eyes y={33} x={8} />
          <g data-part="beak">
            {" "}
            <path fill={yellow} d="M24 39L32 35L40 39L32 44Z" />
          </g>
          <path
            stroke="#40ae9e"
            strokeWidth="7"
            fill="none"
            d="M13 49Q32 57 51 49"
          />
        </>
      );
    case "fox":
      return (
        <>
          <path
            fill="#f17b31"
            d="M9 9L25 20Q32 18 39 20L55 9L53 32L59 43L32 58L5 43L11 32Z"
          />
          <path d="M13 16L16 28L21 22M51 16L48 28L43 22" fill="#6e3126" />
          <path fill={cream} d="M5 43Q22 36 32 47Q42 36 59 43L32 58Z" />
          <Eyes y={36} closed />
          <path d="M27 45Q32 42 37 45L32 50Z" />
        </>
      );
    case "bear":
      return (
        <>
          <g data-part="ears">
            {" "}
            <circle cx="16" cy="20" r="8" fill={cream} />
            <circle cx="48" cy="20" r="8" fill={cream} />
            <circle cx="16" cy="20" r="4" fill={pink} />
            <circle cx="48" cy="20" r="4" fill={pink} />
          </g>
          <rect x="10" y="15" width="44" height="41" rx="20" fill={cream} />
          <Eyes y={34} />
          <ellipse cx="32" cy="43" rx="10" ry="8" fill="white" />
          <ellipse cx="32" cy="40" rx="5" ry="3.5" />
          <path
            d="M32 41V45M27 46Q32 43 37 46"
            stroke={ink}
            fill="none"
            strokeWidth="1.5"
          />
        </>
      );
    case "cat":
      return (
        <>
          <path
            fill="#20202c"
            d="M10 36L12 10L25 20Q32 18 39 20L52 10L54 36C58 63 6 63 10 36"
          />
          <g data-part="blink">
            {" "}
            {[22, 42].map((x) => (
              <g key={x}>
                <circle cx={x} cy="35" r="6" fill="#ffe680" />
                <ellipse cx={x} cy="35" rx="2" ry="5" />
              </g>
            ))}
          </g>
          <path d="M29 41H35L32 44Z" fill={pink} />
          <path
            stroke={cream}
            d="M18 43L6 41M18 46L8 48M46 43L58 41M46 46L56 48"
          />
        </>
      );
    case "rabbit":
      return (
        <>
          {[23, 41].map((x) => (
            <g key={x} transform={`rotate(${x - 32} ${x} 29)`}>
              <ellipse cx={x} cy="20" rx="7" ry="16" fill={cream} />
              <ellipse cx={x} cy="20" rx="3" ry="11" fill={pink} />
            </g>
          ))}
          <ellipse cx="32" cy="40" rx="21" ry="17" fill={cream} />
          <Eyes />
          <path
            d="M27 46Q30 50 32 46Q34 50 37 46"
            stroke={ink}
            fill="none"
            strokeWidth="1.5"
          />
          <path d="M29 42H35L32 46" fill="#bf5d57" />
        </>
      );
    case "pigeon":
      return (
        <>
          <ellipse cx="32" cy="55" rx="23" ry="15" fill="#becad3" />
          <path fill="#348e88" d="M14 47Q32 60 50 47L44 28H20Z" />
          <circle cx="32" cy="28" r="17" fill="#a6b4c9" />
          <path d="M15 23L49 15" stroke="#fff6da" strokeWidth="7" />
          <path d="M29 16L23 8M29 16L35 7" stroke="#fff6da" strokeWidth="5" />
          {[22, 42].map((x) => (
            <g key={x}>
              <circle cx={x} cy="29" r="5" fill="#ffda76" />
              <circle cx={x + 1} cy="29" r="2" />
            </g>
          ))}
          <path fill={yellow} d="M24 36L32 31L40 36L32 42Z" />
          <path fill={red} d="M19 44L43 48L36 53L40 64H29L30 53Z" />
          <path d="M9 20L10 11" stroke="#ffa995" strokeWidth="4" />
        </>
      );
    case "toast":
      return (
        <>
          <g transform="rotate(-9 32 32)">
            <path
              d="M13 50V30C-5 6 67 2 51 30V50Q51 55 46 55H18Q13 55 13 50"
              fill="#ffcd77"
              stroke="#ad592e"
              strokeWidth="4"
            />
            <path
              fill="#562f25"
              d="M13 28C-3 6 64 4 51 28L44 25L40 32L32 26L23 31L19 25Z"
            />
            {[23, 41].map((x) => (
              <circle
                key={x}
                cx={x}
                cy="35"
                r="6"
                fill="white"
                stroke={ink}
                strokeWidth="1.4"
              />
            ))}
            <ellipse cx="32" cy="46" rx="4" ry="5" />
            <g data-part="steam">
              {" "}
              <path
                stroke="#fff"
                strokeWidth="2"
                fill="none"
                d="M26 12Q22 8 27 5M36 10Q31 6 37 3"
              />
            </g>
          </g>
        </>
      );
    case "capy":
      return (
        <>
          <circle cx="17" cy="23" r="5" fill="#a56840" />
          <circle cx="47" cy="23" r="5" fill="#a56840" />
          <rect x="12" y="17" width="40" height="39" rx="16" fill="#cf9156" />
          <Eyes y={32} closed />
          <ellipse cx="32" cy="42" rx="9" ry="8" fill="#89543b" />
          <path d="M29 38V40M35 38V40M32 42V46" stroke={ink} strokeWidth="2" />
          <g data-part="orange">
            {" "}
            <ellipse cx="32" cy="12" rx="8" ry="6" fill="#ffa120" />
            <path d="M32 8Q31 1 40 6Z" fill="#8fc650" />
          </g>
          <path d="M4 47Q13 43 22 47T41 47T60 47V65H4" fill="#6cbac6" />
          <path d="M12 52H21M33 55H45M46 50H52" stroke="#fff" strokeWidth="2" />
        </>
      );
    case "sushi":
      return (
        <>
          <rect x="12" y="26" width="40" height="25" rx="10" fill={cream} />
          <Eyes y={38} closed />
          <path stroke={ink} strokeWidth="1.6" d="M30 45H34" />
          <path d="M5 36Q2 14 22 14H43Q60 14 59 34Q33 26 5 36" fill="#fe6457" />
          <path
            d="M14 30L24 16M26 28L36 16M39 27L48 17M49 28L55 23"
            stroke="#ffb6a0"
            strokeWidth="2.4"
          />
          <g data-part="halo">
            {" "}
            <ellipse
              cx="32"
              cy="8"
              rx="11"
              ry="3"
              fill="none"
              stroke="#ffe483"
              strokeWidth="2"
            />
          </g>
        </>
      );
    case "alien":
      return (
        <>
          <path d="M32 53Q-7 14 32 10Q71 14 32 53" fill="#91df92" />
          <ellipse
            cx="23"
            cy="30"
            rx="5"
            ry="9"
            transform="rotate(-38 23 30)"
          />
          <ellipse cx="41" cy="30" rx="5" ry="9" transform="rotate(38 41 30)" />
          <path
            d="M28 40Q32 44 36 40"
            stroke={ink}
            strokeWidth="2"
            fill="none"
          />
          <ellipse cx="32" cy="50" rx="25" ry="7" fill="#c8d5fa" />
          {[17, 32, 47].map((x) => (
            <circle key={x} cx={x} cy="50" r="3" fill={red} />
          ))}
          <path d="M32 12V6" stroke="#91df92" strokeWidth="2" />
          <circle cx="32" cy="6" r="3" fill={yellow} />
        </>
      );
    case "radish":
      return (
        <>
          <path
            stroke="#83d36c"
            strokeWidth="6"
            d="M32 21L20 10M32 21L34 6M32 21L45 12"
          />
          <g fill="none" stroke={cream} strokeWidth="5">
            <path data-part="leftLeg" d="M27 37L22 51L11 47" />
            <path data-part="rightLeg" d="M37 37L43 46L36 57H43" />
          </g>
          <path d="M19 24C19 13 45 13 45 24L39 41H25Z" fill={cream} />
          <Eyes x={6} y={26} />
          <path d="M30 33L35 32" stroke={ink} strokeWidth="2" />
        </>
      );
    case "pudding":
      return (
        <>
          <ellipse cx="32" cy="49" rx="25" ry="6" fill="#faf2dc" />
          <path d="M18 21H46L52 47Q32 52 12 47Z" fill="#ffcf54" />
          <path
            d="M16 26L18 18Q32 13 46 18L48 26Q41 23 40 28T32 26Q22 22 16 26"
            fill="#853921"
          />
          <circle cx="32" cy="13" r="6" fill={red} />
          <Eyes y={34} x={8} />
          <path
            stroke={ink}
            d="M27 42L30 40L34 43L37 41"
            strokeWidth="2"
            fill="none"
          />
          <path
            stroke={cream}
            strokeWidth="2"
            fill="none"
            d="M11 20L7 25L10 29L6 35M53 20L57 25L54 29L58 35"
          />
        </>
      );
    case "shrimp":
      return (
        <>
          <path
            d="M33 23Q14 10 22 6Q28 4 33 16Q38 3 45 8Q48 13 33 23"
            fill="#ff6347"
          />
          <path
            fill="#ffb13c"
            d="M13 49L11 40L16 34L15 26L22 24L27 16L34 19L42 16L44 23L51 27L48 35L53 41L49 51Z"
          />
          <path d="M10 54L18 44L32 49L46 44L54 54V64H10" fill="#20273c" />
          <path fill={cream} d="M21 45L32 49L43 45L32 62Z" />
          <path fill={red} d="M28 49H36L34 53L36 59L32 63L28 59L30 53Z" />
          <g data-part="shades">
            {" "}
            <path
              d="M14 30H50M17 30Q22 47 30 30M34 30Q42 47 47 30"
              stroke={ink}
              strokeWidth="3"
            />
          </g>
          <path d="M24 43Q32 37 40 43L36 44L32 42L28 44Z" />
        </>
      );
  }
}

export function Avatar({ id }: { id: AvatarId }) {
  return (
    <svg className={s.icon} viewBox="0 0 64 64" aria-hidden="true">
      <Artwork id={id} />
    </svg>
  );
}
export const sheet = "/secret-santa/portraits.webp";
export function Artwork({
  id,
  shared = false,
}: {
  id: AvatarId;
  shared?: boolean;
}) {
  const base = character(id);
  if (base !== id) {
    const index = avatars.indexOf(base);
    const x = -(index % 4) * 64,
      y = -Math.floor(index / 4) * 64;
    return shared ? (
      <use href="#cast-sheet" x={x} y={y} />
    ) : (
      <image href={sheet} x={x} y={y} width={256} height={256} />
    );
  }
  return <Illustration id={base} />;
}
function Illustration({ id }: { id: Character }) {
  return (
    <g fill={ink} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="32" cy="32" r="32" fill={portraits[id][2]} />
      <path
        d="M7 29l1 2 2 1-2 1-1 2-1-2-2-1 2-1ZM54 10l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"
        fill="#ffe3a5"
      />
      <g data-character={id}>
        <Face id={id} />
        {id === "capy" && (
          <path
            data-part="steam"
            fill="none"
            stroke="#fff9"
            strokeWidth="2"
            d="M9 27q4-4 0-8t0-8M54 29q-4-4 0-8t0-8"
          />
        )}
        {id === "shrimp" && (
          <g data-part="eyes">
            <circle cx="23" cy="30" r="2" />
            <circle cx="41" cy="30" r="2" />
          </g>
        )}
      </g>
    </g>
  );
}

export function Picker({
  id,
  en,
  choose,
  compact = false,
  busy = false,
}: {
  id: AvatarId;
  en: boolean;
  choose: (v: AvatarId) => void;
  compact?: boolean;
  busy?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [real, setReal] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const origin = useRef([0, 0]);
  const suppress = useRef(false);
  const cancel = () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
  };
  useEffect(() => cancel, []);
  function reveal() {
    cancel();
    suppress.current = true;
    setUnlocked(true);
    setReal((x) => !x);
  }
  const selectedReal = character(id) !== id;
  const caption =
    portraits[character(id)][Number(en)] +
    (selectedReal ? (en ? " · Real" : "・リアル版") : "");
  const label = en ? "Choose your avatar" : "アイコンを選ぶ";
  return (
    <>
      <button
        className={s.trigger}
        type="button"
        aria-haspopup="dialog"
        disabled={busy}
        aria-label={label + " · " + caption}
        title={label + " · " + caption}
        onClick={() => {
          setReal(selectedReal);
          if (selectedReal) setUnlocked(true);
          suppress.current = false;
          dialog.current?.showModal();
        }}
      >
        <Avatar id={id} />
        <span aria-hidden="true">
          <svg viewBox="0 0 16 16">
            <path d="M2 14l1-4 8-8 3 3-8 8z" fill="currentColor" />
          </svg>
        </span>
      </button>
      {!compact && <input type="hidden" name="avatar" value={id} />}
      <dialog
        ref={dialog}
        aria-label={label}
        className={s.picker}
        onClose={cancel}
        data-real={real}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <section>
          <header>
            <h3 aria-live="polite">
              {real ? (en ? "Real portraits" : "リアル版") : label}
            </h3>
            {unlocked && (
              <button
                className={s.switcher}
                type="button"
                onClick={() => setReal((x) => !x)}
              >
                {real
                  ? en
                    ? "Illustrations"
                    : "イラストに戻る"
                  : en
                    ? "Real portraits"
                    : "リアル版へ"}
              </button>
            )}
            <button
              type="button"
              aria-label={en ? "Close" : "閉じる"}
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </header>
          <div className={s.options}>
            {avatars.map((key) => {
              const value: AvatarId = real ? `real-${key}` : key;
              return (
                <button
                  type="button"
                  key={key}
                  aria-pressed={id === value}
                  aria-keyshortcuts="Shift+Enter"
                  onContextMenu={(e) => e.preventDefault()}
                  onPointerDown={(e) => {
                    if (!e.isPrimary || e.button !== 0) return;
                    cancel();
                    suppress.current = false;
                    origin.current = [e.clientX, e.clientY];
                    timer.current = window.setTimeout(reveal, 680);
                  }}
                  onPointerMove={(e) => {
                    if (
                      timer.current !== undefined &&
                      Math.hypot(
                        e.clientX - origin.current[0],
                        e.clientY - origin.current[1],
                      ) > 12
                    ) {
                      cancel();
                      suppress.current = true;
                    }
                  }}
                  onPointerLeave={cancel}
                  onPointerUp={cancel}
                  onPointerCancel={cancel}
                  onBlur={cancel}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.shiftKey) {
                      e.preventDefault();
                      if (!e.repeat) reveal();
                    }
                  }}
                  onClick={(e) => {
                    cancel();
                    if (e.detail && suppress.current) {
                      suppress.current = false;
                      return;
                    }
                    dialog.current?.close();
                    if (id !== value) choose(value);
                  }}
                >
                  <Avatar id={value} />
                  <span>{portraits[key][Number(en)]}</span>
                </button>
              );
            })}
          </div>
        </section>
      </dialog>
    </>
  );
}
