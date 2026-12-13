import { useEffect, useRef, useState, type RefObject } from "react";
import type { AvatarId } from "@/lib/santa/avatars";
import { partyAssets, partyScene } from "./party";
import s from "./festival.module.css";

export function PartyPhoto({
  cast,
  take,
  date,
  en,
  photo,
  ready,
  duet = false,
}: {
  cast: AvatarId[];
  take: number;
  date: string;
  en: boolean;
  photo?: RefObject<HTMLCanvasElement | null>;
  ready?: (ok: boolean) => void;
  duet?: boolean;
}) {
  const local = useRef<HTMLCanvasElement>(null),
    ref = photo ?? local;
  const [state, setState] = useState("loading");
  const key = cast.join(",");
  useEffect(() => {
    let alive = true;
    partyAssets()
      .then((images) => {
        if (!alive || !ref.current) return;
        partyScene(
          ref.current,
          images,
          key.split(",") as AvatarId[],
          take,
          date,
          duet,
        );
        setState("done");
        ready?.(true);
      })
      .catch(() => {
        if (alive) {
          setState("error");
          ready?.(false);
        }
      });
    return () => {
      alive = false;
    };
  }, [key, take, date, duet, ready, ref]);
  return (
    <div className={duet ? s.duet : s.photo}>
      <canvas
        width={duet ? 900 : 1500}
        height={duet ? 900 : 1500}
        ref={ref}
        role="img"
        aria-label={en ? "Christmas party" : "クリスマスパーティー"}
      />
      {state !== "done" && (
        <span role="status">
          {state === "error"
            ? en
              ? "Could not load the party."
              : "写真を読み込めませんでした。"
            : en
              ? "Setting the table…"
              : "テーブルを準備中…"}
        </span>
      )}
    </div>
  );
}
