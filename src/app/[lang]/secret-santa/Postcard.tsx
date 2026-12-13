import { useRef, useState } from "react";
import { PartyPhoto } from "./PartyPhoto";
import { Artwork, sheet } from "./Avatar";
import type { AvatarId } from "@/lib/santa/avatars";
import s from "./festival.module.css";

// Export only the illustration. No room identifier, names or draw data.
export function Postcard({
  cast,
  en,
  date,
}: {
  cast: AvatarId[];
  en: boolean;
  date: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    art = useRef<SVGSVGElement>(null);
  const photo = useRef<HTMLCanvasElement>(null);
  const [party, setParty] = useState(false),
    [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pose, setPose] = useState(0);
  const count = cast.length,
    cols = Math.ceil(Math.sqrt(count * 1.44)),
    rows = Math.ceil(count / cols);
  const cell = Math.min(258, 918 / cols, 690 / rows);
  async function save() {
    setFailed(false);
    if (party && photo.current) {
      try {
        const link = document.createElement("a");
        link.download = "secret-santa-party.png";
        link.href = photo.current.toDataURL("image/png");
        link.click();
      } catch {
        setFailed(true);
      }
      return;
    }
    const image = new Image();
    const snapshot = art.current!.cloneNode(true) as SVGSVGElement;
    const atlas = snapshot.querySelector("image");
    if (atlas) {
      try {
        const response = await fetch(sheet);
        if (!response.ok) throw Error();
        const bytes = await response.blob();
        const inline = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(bytes);
        });
        atlas.setAttribute("href", inline);
      } catch {
        setFailed(true);
        return;
      }
    }
    const blob = new Blob([new XMLSerializer().serializeToString(snapshot)], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    try {
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const context = canvas.getContext("2d");
      if (!context) throw Error();
      context.drawImage(image, 0, 0);
      const link = document.createElement("a");
      link.download = "secret-santa.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      setFailed(true);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const label = en ? "Group portrait" : "みんなの集合写真";
  return (
    <>
      <button
        className={s.portrait}
        type="button"
        onClick={() => dialog.current?.showModal()}
      >
        ✧　{label}　↗
      </button>
      <dialog className={s.modal} aria-label={label} ref={dialog}>
        <div className={s.content + " " + s.album}>
          <div className={s.modes}>
            <button
              type="button"
              aria-pressed={!party}
              onClick={() => {
                setParty(false);
                setFailed(false);
              }}
            >
              {en ? "Postcard" : "記念カード"}
            </button>
            <button
              type="button"
              aria-pressed={party}
              onClick={() => {
                if (!party) {
                  setReady(false);
                  setParty(true);
                  setFailed(false);
                }
              }}
            >
              {en ? "Party photo" : "パーティー写真"}
            </button>
          </div>
          <div className={s.frame}>
            {party ? (
              <PartyPhoto
                en={en}
                photo={photo}
                ready={setReady}
                cast={cast}
                take={pose}
                date={date}
              />
            ) : (
              <svg
                ref={art}
                role="img"
                aria-label={label}
                className={s.art}
                width="1080"
                height="1350"
                viewBox="0 0 1080 1350"
                textAnchor="middle"
                fill="#ffedc9"
              >
                <defs>
                  {cast.some((id) => id.startsWith("real-")) && (
                    <image
                      id="cast-sheet"
                      href={sheet}
                      width="256"
                      height="256"
                    />
                  )}
                  <clipPath id="crop">
                    <circle cx="32" cy="32" r="32" />
                  </clipPath>
                  <radialGradient id="polar">
                    <stop stopColor="#23505c" />
                    <stop offset="1" stopColor="#091426" />
                  </radialGradient>
                  <radialGradient id="aura">
                    <stop stopColor="#ffd783" stopOpacity=".85" />
                    <stop offset="1" stopColor="#ffa737" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <path fill="url(#polar)" d="M0 0H1080V1350H0Z" />
                <rect
                  x="33"
                  y="33"
                  width="1014"
                  height="1284"
                  rx="32"
                  stroke="#eabe78"
                  strokeWidth="3"
                  fill="none"
                />
                <rect
                  x="45"
                  y="45"
                  width="990"
                  height="1260"
                  rx="24"
                  stroke="#eabe78"
                  fill="none"
                />
                {Array.from({ length: 240 }, (_, i) => (
                  <circle
                    key={i}
                    cx={60 + ((i * 373) % 960)}
                    cy={66 + ((i * i * 109) % 1210)}
                    r={1 + (i % 4)}
                    opacity={0.12 + (i % 9) * 0.075}
                  />
                ))}
                <text
                  x="540"
                  y="125"
                  fontFamily="monospace"
                  fontSize="26"
                  letterSpacing="9"
                >
                  NORTH POLE • NO. {String(count).padStart(2, "0")}
                </text>
                <text
                  x="540"
                  y="265"
                  fontSize="138"
                  fontFamily="Georgia, serif"
                  fontStyle="italic"
                >
                  Secret Santa
                </text>
                <circle cx="540" cy="353" r="102" fill="url(#aura)" />
                <path d="M540 295L551 342L602 353L551 364L540 411L529 364L478 353L529 342Z" />
                {[-1, 1].map((sign) => (
                  <g
                    key={sign}
                    transform={`translate(540 353) scale(${sign} 1)`}
                  >
                    <path
                      d="M73 0Q240 75 475 -25"
                      fill="none"
                      stroke="#dba560"
                      strokeWidth="3"
                    />
                    {Array.from({ length: 9 }, (_, i) => {
                      const t = (i + 1) / 10;
                      return (
                        <circle
                          key={i}
                          cx={73 + 334 * t + 68 * t * t}
                          cy={150 * t - 175 * t * t}
                          r="8"
                          fill={i % 2 ? "#ff8565" : "#ffdc8a"}
                        />
                      );
                    })}
                  </g>
                ))}
                {cast.map((id, i) => {
                  const row = Math.floor(i / cols),
                    n = Math.min(cols, count - row * cols),
                    col = i % cols;
                  const x = 540 + (col - (n - 1) / 2) * cell,
                    y =
                      792 +
                      (row - (rows - 1) / 2) * cell +
                      Math.sin(i * 6.82 + pose * 2) * cell * 0.05;
                  const r = cell * 0.427;
                  return (
                    <g
                      key={i}
                      transform={`translate(${x} ${y}) rotate(${Math.sin(i * 2.12 + pose * 2.2 + 1) * 15})`}
                    >
                      <circle r={r + 6} fill="#ebbd74" />
                      <g transform={`translate(${-r} ${-r}) scale(${r / 32})`}>
                        <g clipPath="url(#crop)">
                          <Artwork id={id} shared />
                        </g>
                      </g>
                    </g>
                  );
                })}
                <path
                  d="M45 1160Q235 1110 555 1173T1035 1147V1280Q1035 1305 1010 1305H70Q45 1305 45 1280Z"
                  fill="#f7ebd7"
                />
                <text
                  x="540"
                  y="1256"
                  fontFamily="Georgia,serif"
                  fontSize="42"
                  fill="#8d2e32"
                  letterSpacing="5"
                >
                  {date ? date.replaceAll("-", "  ✦  ") : "Happy Holidays"}
                </text>
              </svg>
            )}
          </div>
          <p>
            {en
              ? "Names and matches stay private."
              : "名前と抽選結果は画像に入りません。"}
          </p>
          <div className={s.actions}>
            <button
              type="button"
              onClick={() => {
                if (party) setReady(false);
                setPose((v) => v + 1);
              }}
            >
              {en ? "New pose" : "撮り直す"}
            </button>
            <button type="button" disabled={party && !ready} onClick={save}>
              {en ? "Save PNG" : "画像を保存"}
            </button>
            <button type="button" onClick={() => dialog.current?.close()}>
              {en ? "Close" : "閉じる"}
            </button>
          </div>
          {failed && (
            <p role="alert">
              {en
                ? "Could not save the image."
                : "画像を保存できませんでした。"}
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}
