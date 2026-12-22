import { ScrollHint } from "./ScrollHint";
import { useEffect, useState, useRef } from "react";
import {
  cleanRate,
  cleanStart,
  sales,
  position,
  qualifies,
  crewNames,
  heroes,
  type Boards,
  type Hero,
  type Row,
  type Result,
} from "@/lib/sales";
import type { Mixer } from "./audio";
import { labels, releasedStages, type ReleasedStage } from "./ledger";
import css from "./ranking.module.css";
import { canRegisterRankingName, rankingNameDraft } from "./rankingName";
const url = "/api/arcade/ranking";
async function request(data?: unknown, stage: ReleasedStage = "bar") {
  const res = await fetch(data ? url : url + "?stage=" + stage, {
    method: data ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw Error();
  return res.json();
}
export const beginRun = (hero: Hero, stage: ReleasedStage): Promise<string | null> =>
  request({ action: "start", hero, stage })
    .then((r) => r.id)
    .catch(() => null);
export type Run = {
  stage: ReleasedStage;
  hero: Hero;
  overtime?: boolean;
  ticket: Promise<string | null>;
  result: Result;
};
const elapsed = (n: number) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(n % 60).padStart(2, "0");
const yen = (n: number) => "¥" + n.toLocaleString("ja-JP");
export function Ranking({
  en,
  run,
  mixer,
}: {
  en: boolean;
  run?: Run;
  mixer: () => Mixer | null;
}) {
  const [open, setOpen] = useState(false),
    [idle, setIdle] = useState(false);
  useEffect(() => {
    if (run || open) return;
    let timer: number;
    const reset = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!document.hidden) {
          setIdle(true);
          setOpen(true);
        }
      }, 15000);
    };
    const events = ["pointerdown", "keydown", "visibilitychange"];
    events.forEach((k) => document.addEventListener(k, reset));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((k) => document.removeEventListener(k, reset));
    };
  }, [run, open]);
  const [boards, setBoards] = useState<Boards>({
      rows: [],
      byHero: { manager: [], staff: [], dj: [], kawa: [], asa: [], ten: [], fuji: [], kai: [], tomo: [], ping: [], mura: [], nana: [], rio: [], chi: [], naoto: [] },
    }),
    [error, setError] = useState(false),
    [entry, setEntry] = useState(false),
    [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);
  const score = run
    ? run.overtime
      ? run.result.seconds
      : sales(run.result)
    : 0;
  useEffect(() => {
    if (((!run || done) && !open) || (open && entry)) return;
    let dead = false;
    Promise.all([request(undefined, run?.stage), run?.ticket])
      .then(([data, id]) => {
        if (dead) return;
        setError(false);
        setBoards(data);
        setReady(true);
        if (
          run &&
          !open &&
          (run.overtime
            ? score > 0 && position(data.overtime ?? [], score) < 10
            : qualifies(data, run.hero, score))
        ) {
          if (!id) {
            setError(true);
            return;
          }
          setEntry(true);
          setOpen(true);
          [392, 523, 659, 784, 1047].forEach((f, i) =>
            mixer()?.note(f, 0.32, 0.06, "triangle", i * 0.085),
          );
        }
      })
      .catch(() => {
        if (!dead) setError(true);
      });
    return () => {
      dead = true;
    };
  }, [run, score, mixer, open, done, entry]);

  const close = () => {
    setIdle(false);
    setEntry(false);
    setOpen(false);
    setDone(true);
  };
  return (
    <>
      <button
        disabled={!!run && !ready && !error}
        className={css.link}
        onClick={() => setOpen(true)}
      >
        TOP 10
      </button>
      {run && error && !open && (
        <small>{en ? "Ranking offline" : "ランキングに接続できません"}</small>
      )}
      {open && (
        <Panel
          {...{ en, run, boards, score, error, ready, idle, mixer, close }}
          entry={entry && !done}
        />
      )}
    </>
  );
}
function Panel({
  en,
  run,
  boards: initialBoards,
  score,
  error: initialError,
  ready: initialReady,
  idle,
  mixer,
  close,
  entry,
}: {
  en: boolean;
  run?: Run;
  boards: Boards;
  score: number;
  error: boolean;
  ready: boolean;
  idle: boolean;
  mixer: () => Mixer | null;
  close: () => void;
  entry: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const composingRef = useRef(false);
  const [composing, setComposing] = useState(false);
  const [name, setName] = useState(""),
    [seconds, setSeconds] = useState(30),
    [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false),
    [posted, setPosted] = useState<{
      rank: number;
      rows: Row[];
      heroRank: number;
      heroRows: Row[];
    }>();
  const [tab, setTab] = useState<Hero | "all" | "ot">(
    run?.overtime ? "ot" : "all",
  );
  const typing = entry && !posted && !failed;
  const exit = useRef(close);
  useEffect(() => {
    exit.current = close;
  });
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    const timer = idle ? setTimeout(() => exit.current(), 10000) : undefined;
    const stay = () => clearTimeout(timer);
    node.addEventListener("pointerdown", stay);
    node.addEventListener("keydown", stay);
    return () => {
      node.removeEventListener("pointerdown", stay);
      node.removeEventListener("keydown", stay);
      node.close();
      clearTimeout(timer);
    };
  }, [idle]);
  useEffect(() => {
    if (!typing) return;
    const end = Date.now() + 30000;
    const timer = setInterval(
      () => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000))),
      250,
    );
    return () => clearInterval(timer);
  }, [typing]);
  useEffect(() => {
    if (typing && !seconds && !busy) exit.current();
  }, [seconds, busy, typing]);
  const initialStage = run?.stage ?? "bar";
  const [stage, setStage] = useState(initialStage);
  const [others, setOthers] = useState<Partial<Record<ReleasedStage, Boards | null>>>({});
  const home = stage === initialStage;
  const boards = home ? initialBoards : others[stage] ?? initialBoards;
  const ready = home ? initialReady : !!others[stage];
  const error = home ? initialError : others[stage] === null;
  const normal = home && !run?.overtime ? posted : undefined;
  const extra = home && run?.overtime ? posted : undefined;
  async function selectStage(next: ReleasedStage) {
    setStage(next);
    if (tab === "ot") setTab("all");
    if (next === initialStage || others[next]) return;
    const data = await request(undefined, next).catch(() => null);
    setOthers((prev) => ({ ...prev, [next]: data }));
  }
  const list =
    tab === "ot"
      ? (extra?.rows ?? boards.overtime ?? [])
      : tab === "all"
        ? (normal?.rows ?? boards.rows)
        : tab === run?.hero && normal
          ? normal.heroRows
          : boards.byHero[tab];
  const mine =
    tab === "ot"
      ? extra?.rank
      : tab === "all"
        ? normal?.rank
        : tab === run?.hero
          ? normal?.heroRank
          : undefined;
  const otLabel = en ? "OT" : "延長";
  const overall = en ? "ALL" : "総合";
  function rankLabel(rows: Row[]) {
    const rank = position(rows, score) + 1;
    return rank <= 10 ? "#" + rank : "—";
  }
  return (
    <dialog
      ref={ref}
      aria-label={en ? "Leaderboard" : "ランキング"}
      className={css.panel}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <ScrollHint en={en} />
      {typing && <header>{labels[releasedStages.indexOf(stage)][+en]}</header>}
      {!typing && (
        <div className={css.tabs + " " + css.stageTabs} role="group" aria-label={en ? "Stage" : "ステージ"}>
          {releasedStages.map((id, i) => (
            <button key={id} aria-pressed={stage === id} onClick={() => selectStage(id)}>
              {labels[i][+en]}
            </button>
          ))}
        </div>
      )}
      <h2>
        {typing
          ? run?.overtime
            ? "OVERTIME RECORD!"
            : "NEW HIGH SCORE!"
          : mine === 1
            ? "★ NO. 1 ★"
            : tab === "ot"
              ? en
                ? "OVERTIME TOP 10"
                : "延長時間 TOP 10"
              : en
                ? "ALL-TIME TOP 10"
                : "歴代売上 TOP 10"}
      </h2>
      {typing && run ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy || !seconds || !canRegisterRankingName(name, composingRef.current)) return;
            setBusy(true);
            try {
              const data = await request({
                action: "submit",
                id: await run.ticket,
                name,
                result: run.result,
                overtime: run.overtime,
                hero: run.hero,
                stage: run.stage,
              });
              setPosted(data);
              if (data.heroRank < data.rank) setTab(run.hero);
              if (data.rank === 1 || data.heroRank === 1)
                [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) =>
                  mixer()?.note(f, 0.5, 0.075, "triangle", i * 0.115),
                );
            } catch {
              setFailed(true);
            } finally {
              setBusy(false);
            }
          }}
        >
          <strong>{run.overtime ? elapsed(score) : yen(score)}</strong>
          <p>
            {en ? "Projected" : "暫定"}　
            {run.overtime ? (
              <>
                {otLabel} {rankLabel(boards.overtime ?? [])}
              </>
            ) : (
              <>
                {overall} {rankLabel(boards.rows)}　{crewNames[run.hero]}{" "}
                {rankLabel(boards.byHero[run.hero])}
              </>
            )}
          </p>
          <label>
            NAME ENTRY　{seconds}s
            <input
              aria-label="NAME"
              value={name}
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              inputMode="text"
              enterKeyHint="done"
              placeholder="AAA"
              onCompositionStart={() => {
                composingRef.current = true;
                setComposing(true);
              }}
              onCompositionEnd={(e) => {
                composingRef.current = false;
                setComposing(false);
                setName(rankingNameDraft(e.currentTarget.value, false));
              }}
              onChange={(e) => {
                const duringComposition = composingRef.current ||
                  (e.nativeEvent as InputEvent).isComposing === true;
                setName(rankingNameDraft(e.currentTarget.value, duringComposition));
              }}
            />
          </label>
          <p>
            {en ? "3 letters or digits · Public" : "英数字3文字で公開されます"}
          </p>
          <button disabled={busy || !seconds || !canRegisterRankingName(name, composing)}>
            {busy ? "…" : en ? "REGISTER" : "登録する"}
          </button>
        </form>
      ) : (
        <>
          {failed || error ? (
            <p>{en ? "Ranking unavailable" : "ランキング通信エラー"}</p>
          ) : !ready ? (
            <p>LOADING…</p>
          ) : (
            <>
              <div
                className={css.tabs}
                role="group"
                aria-label={en ? "Leaderboard" : "ランキング切替"}
              >
                {(["all", ...heroes, "ot"] as const).filter(id => id !== "ot" || stage === "bar").map((id) => (
                  <button
                    key={id}
                    aria-pressed={tab === id}
                    onClick={() => setTab(id)}
                  >
                    {id === "all"
                      ? overall
                      : id === "ot"
                        ? otLabel
                        : crewNames[id]}
                  </button>
                ))}
              </div>
              {mine === 11 && (
                <p>{en ? "Outside top 10" : "このランキングでは圏外です"}</p>
              )}
              <ol
                aria-label={
                  tab === "all"
                    ? overall
                    : tab === "ot"
                      ? otLabel
                      : crewNames[tab]
                }
              >
                {Array.from({ length: 10 }, (_, i) => (
                  <li key={i} className={mine === i + 1 ? css.mine : undefined}>
                    <span>
                      {i === 0 ? "★" : String(i + 1).padStart(2, "0")}
                    </span>
                    <b>{list[i]?.name ?? "---"}</b>
                    <small>
                      {list[i]?.hero ? crewNames[list[i].hero] : ""}
                    </small>
                    <span>
                      {list[i]
                        ? (tab === "ot" ? elapsed : yen)(list[i].score)
                        : "—"}
                    </span>
                  </li>
                ))}
              </ol>
              <p>
                {tab === "ot"
                  ? en
                    ? "Time survived after closing"
                    : "店内クリア後に生き残った時間"
                  : en
                    ? "KO × 500 + best combo × 100 + clear 50,000"
                    : "KO × 500円 ＋ 最大コンボ × 100円 ＋ クリア5万円"}
                {tab !== "ot" && (
                  <>
                    <br />
                    {en
                      ? `No-hit from KO ${cleanStart} +¥${cleanRate}–500 · Graze +¥1,000–50,000 · Fast KOs, VIP & golden guest bonuses`
                      : `ノーダメージ${cleanStart}人目から＋${cleanRate}〜500円　紙一重＋1,000〜50,000円　早期撃破・VIP・金色の客でさらに加算`}
                  </>
                )}
              </p>
            </>
          )}
        </>
      )}
      <button disabled={busy} onClick={close}>
        {typing ? "SKIP" : en ? "BACK" : "戻る"}
      </button>
    </dialog>
  );
}
