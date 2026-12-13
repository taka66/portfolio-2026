"use client";
import {
  useRef,
  useEffect,
  useState,
  useCallback,
  type FormEvent,
} from "react";
import type { View, Person } from "@/lib/santa/game";
import { Ceremony, Letter } from "./Delivery";
import { Avatar, Picker } from "./Avatar";
import { avatars, fallback, type AvatarId } from "@/lib/santa/avatars";
import { play, quiet, toggleSound } from "./sound";
import { Invitation } from "./Stardust";
import { Postcard } from "./Postcard";
import { useMusic } from "./useMusic";
import { Workshop } from "./Workshop";
import Snowfall from "./Snowfall";
import dynamic from "next/dynamic";

import Tree from "./Tree";
import s from "./santa.module.css";

const PixelLab =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("./PixelLab"), { ssr: false })
    : null;
const Snowball = dynamic(() => import("./Snowball"), { ssr: false });
const empty: Person[] = [];
const messages: Record<string, [string, string]> = {
  invalid: ["入力内容を確認してください。", "Check your entries."],
  date: [
    "交換日は作成から45日以内にしてください。",
    "Pick a date within 45 days.",
  ],
  duplicate: ["その呼び名は使われています。", "That name is taken."],
  denied: [
    "参加したブラウザで開いてください。",
    "Use the browser you joined with.",
  ],
  config: [
    "現在、抽選サービスの準備中です。",
    "Service is not configured yet.",
  ],
  missing: [
    "招待リンクが無効か、保存期限を過ぎています。",
    "This invitation is invalid or has expired.",
  ],
  conflict: [
    "参加者が変わりました。更新してからもう一度お試しください。",
    "Refresh the guest list and try again.",
  ],
  impossible: [
    "この組み合わせでは全員に贈れません。引かない組を減らしてください。",
    "No draw is possible. Remove an exclusion.",
  ],
  full: [
    "定員に達したか、すでに参加しています。",
    "The group is full or you already joined.",
  ],
  closed: [
    "抽選が終わりました。更新してください。",
    "The draw is complete. Refresh to continue.",
  ],
  limit: ["少し待ってからお試しください。", "Please try again in a minute."],
  storage: [
    "ブラウザで保存を許可してからお試しください。",
    "Please enable browser storage.",
  ],
  unavailable: [
    "接続できませんでした。ページを再読み込みしてください。",
    "Connection failed. Reload the page.",
  ],
};
function random(bytes: number) {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
function secret(room: string) {
  try {
    const key = "santa.v1." + room;
    let value = localStorage.getItem(key);
    if (!value) {
      value = random(32);
      localStorage.setItem(key, value);
    }
    return value;
  } catch {
    throw new Error("storage");
  }
}
async function request(
  room: string,
  op: string,
  data: Record<string, unknown> = {},
  token = secret(room),
): Promise<View> {
  const response = await fetch("/api/secret-santa", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, room, token, op, realAvatars: true }),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}
export default function Santa({ en }: { en: boolean }) {
  const t = (ja: string, english: string) => (en ? english : ja);
  const [view, setView] = useState<View | null>(null),
    [room, setRoom] = useState(""),
    [busy, setBusy] = useState(true);
  const [error, setError] = useState(""),
    [copied, setCopied] = useState(""),
    [invite, setInvite] = useState("");
  const [pair, setPair] = useState(["", ""]);
  const player = useMusic();
  const [sound, setSound] = useState(false);
  useEffect(() => quiet, []);
  const [showDraw, setShowDraw] = useState(false);
  const finish = useCallback(() => {
    setShowDraw(false);
  }, []);
  const [backup, setBackup] = useState("");

  const [preview, setPreview] = useState("");
  const [choice, setChoice] = useState<AvatarId>();
  const selected =
    choice ??
    avatars.find((a) => !view?.people.some((p) => p.avatar === a)) ??
    fallback(view?.people.length ?? 0);
  const storm = useRef(0),
    taps = useRef(0);
  const [lab, setLab] = useState(false);
  const [arena, setArena] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const mode = new URLSearchParams(location.search).get("preview");
    if (mode === "pixels" || mode === "bartender" || mode === "arcade") {
      const frame = requestAnimationFrame(() =>
        mode === "pixels" ? setLab(true) : setArena(true),
      );
      return () => cancelAnimationFrame(frame);
    }
  }, []);
  function snow() {
    const now = performance.now();
    taps.current = now < storm.current ? taps.current + 1 : 1;
    storm.current = now + 4200;
    if (taps.current === 3) {
      taps.current = 0;
      setArena(true);
    }
  }
  const host = !!view?.me && view.me === view.people[0].id;
  const mine = view?.people.find((p) => p.id === view.me);
  const existing = view?.people ?? empty;
  const previewing =
    !mine && !view?.drawn && existing.length < 30 && (preview || choice);
  const branches = previewing
    ? [
        ...existing,
        { id: "draft", name: preview || t("あなた", "You"), avatar: selected },
      ]
    : existing;
  const other = en ? "/secret-santa" : "/en/secret-santa";
  const home = en ? "/en/secret-santa" : "/secret-santa";
  const name = (id: string) => view?.people.find((p) => p.id === id)?.name;
  useEffect(() => {
    let alive = true;
    async function load() {
      const id = location.hash.slice(1);
      if (!alive) return;
      setRoom(id);
      try {
        if (!id) return;
        if (!/^[a-f0-9]{32}$/.test(id)) throw new Error("missing");
        const data = await request(id, "view");
        if (alive) {
          setView(data);
          setInvite(location.origin + home + "#" + id);
        }
      } catch (e) {
        if (alive) setError((e as Error).message);
      } finally {
        if (alive) setBusy(false);
      }
    }
    const reload = () => location.reload();
    window.addEventListener("hashchange", reload);
    void Promise.resolve().then(load);
    return () => {
      alive = false;
      window.removeEventListener("hashchange", reload);
    };
  }, [home]);
  async function act(
    op: string,
    fields: Record<string, unknown> = {},
    recovery?: string,
  ) {
    if (busy) return;
    setBusy(true);
    setError("");
    setCopied("");
    try {
      const id = room || random(16);
      const next = await request(
        id,
        op,
        { ...fields, revision: view?.revision },
        recovery,
      );
      if (recovery) {
        if (!next.me) throw new Error("denied");
        localStorage.setItem("santa.v1." + id, recovery);
      }
      if (!room) {
        history.replaceState(null, "", "#" + id);
        setRoom(id);
        setInvite(location.origin + home + "#" + id);
      }

      if (
        op === "draw" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        setShowDraw(true);
      if (
        op === "draw" ||
        op === "create" ||
        op === "join" ||
        (!view?.drawn && next.drawn)
      ) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      if (op === "create" || op === "join") play("join");
      if (op === "draw") play("draw");
      if (op === "reveal") play("open");
      setView(next);
      setPair(["", ""]);
      setBackup("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void act(
      room ? "join" : "create",
      Object.fromEntries(new FormData(e.currentTarget)),
    );
  }
  async function demo() {
    setBusy(true);
    setError("");
    try {
      const id = random(16);
      await request(id, "create", {
        name: "Haru",
        avatar: choice ?? "pigeon",
        title: t("冬の交換会", "Winter party"),
        date: "",
        budget: "3,000円",
        note: t("当日まで内緒で！", "Keep it a secret!"),
      });
      for (const [i, guest] of ["Yui", "Ren", "Mio", "Sora", "Kai"].entries()) {
        await request(
          id,
          "join",
          {
            name: guest,
            avatar: ["capy", "deer", "shrimp", "toast", "rabbit"][i],
          },
          random(32),
        );
      }
      const next = await request(id, "view");
      history.replaceState(null, "", "#" + id);
      setRoom(id);
      setInvite(location.origin + home + "#" + id);
      window.scrollTo({ top: 0, behavior: "instant" });
      setView(next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(t("コピーしました", "Copied"));
    } catch {
      window.prompt(t("リンクをコピーしてください", "Copy this link"), url);
    }
  }
  const help = t(
    "同じブラウザでまた開けます。LINEの中から開いた場合は、参加する前にSafariやChromeに切り替えてください。",
    "Return in this browser. Open in Safari or Chrome before joining from a messaging app.",
  );
  const yourName = (
    <div className={s.identity}>
      <Picker en={en} id={selected} choose={setChoice} busy={busy} />
      <label>
        {t("あなたの呼び名", "Your name")}
        <input
          required
          maxLength={24}
          name="name"
          onChange={(e) => setPreview(e.currentTarget.value.trim())}
          autoComplete="off"
          placeholder={t("みんなが分かる名前", "A name everyone knows")}
        />
      </label>
    </div>
  );
  if (lab && PixelLab) return <PixelLab close={() => setLab(false)} />;
  return (
    <main className={s.page}>
      <Snowfall storm={storm} />
      {arena && (
        <Snowball
          sound={sound}
          toggleEffects={() => setSound(toggleSound(() => setSound(false)))}
          player={player}
          en={en}
          view={mine ? view : null}
          close={() => setArena(false)}
          sync={(data) => request(room, data ? "ice" : "view", data)}
        />
      )}
      {showDraw && view && (
        <Ceremony finish={finish} en={en} people={view.people} />
      )}
      <header>
        <a href={en ? "/en" : "/"}>✦　takahirofujii.dev</a>
        <div className={s.controls}>
          <button
            aria-label={t("BGM", "Music")}
            title={player.title}
            aria-pressed={player.playing}
            onClick={player.toggle}
          >
            ♫ {player.pending ? "…" : player.failed ? "↻" : "BGM"}
          </button>
          <button
            aria-label={t("効果音", "Sound")}
            aria-pressed={sound}
            onClick={() => setSound(toggleSound(() => setSound(false)))}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.6"
              aria-hidden
            >
              <path d="M3 9H7L12 5V19L7 15H3Z" />
              <path
                d={
                  sound
                    ? "M15 8Q19 12 15 16M18 5Q25 12 18 19"
                    : "M15 9L21 15M21 9L15 15"
                }
              />
            </svg>
            {sound ? "ON" : "OFF"}
          </button>
          <a
            href={other + (room ? "#" + room : "")}
            hrefLang={en ? "ja" : "en"}
            onClick={() => {
              document.cookie = `NEXT_LOCALE=${en ? "ja" : "en"}; path=/; max-age=31536000; SameSite=Lax`;
            }}
          >
            {en ? "日本語" : "EN"} ↗
          </a>
        </div>
      </header>
      <div className={s.stage}>
        <section className={s.sky}>
          <h1>
            Secret <i>Santa</i>
          </h1>
          <p>{t("今年は、誰のサンタになる？", "Whose Santa will you be?")}</p>
          {!showDraw && <Tree en={en} people={branches} onSnow={snow} />}
          {!showDraw && (
            <Workshop
              en={en}
              date={view?.date ?? ""}
              sound={sound}
              player={player}
              cast={branches.map((p, i) => p.avatar ?? fallback(i))}
            />
          )}
        </section>
        <section className={s.panel} aria-busy={busy}>
          {error && (
            <p role="alert">
              {(messages[error] ?? messages.unavailable)[Number(en)]}
            </p>
          )}
          {busy && !view ? (
            <p>✦ …</p>
          ) : !room ? (
            <form onSubmit={submit}>
              <div className={s.kicker}>01　/　HOST</div>
              <h2>{t("交換会をひらく", "Host a gift exchange")}</h2>
              <p>
                {t(
                  "3〜30人。招待リンクを送ると、みんなが自分で参加できます。あなたも人数に含まれます。",
                  "Invite 3–30 people, including yourself. Everyone signs up from one link.",
                )}
              </p>
              {yourName}
              <label>
                {t("交換会の名前（任意）", "Event name (optional)")}
                <input name="title" maxLength={48} placeholder="Secret Santa" />
              </label>
              <div className={s.row}>
                <label>
                  {t("予算（任意）", "Budget (optional)")}
                  <input
                    name="budget"
                    maxLength={50}
                    placeholder={t("3,000円、1人1つなど", "$20 or one gift")}
                  />
                </label>
                <label>
                  {t("交換の日（任意）", "Date (optional)")}
                  <input name="date" type="date" />
                </label>
              </div>
              <label>
                {t("ひとこと（任意）", "Note (optional)")}
                <input
                  name="note"
                  maxLength={180}
                  placeholder={t("当日まで内緒で！", "Keep it a secret!")}
                />
              </label>
              <button className={s.primary} disabled={busy}>
                {t("招待リンクを作る", "Create invitation")}　→
              </button>
              <p>
                {t("保存期間は45日間です。", "Events expire in 45 days.")}{" "}
                {help}
              </p>
              {process.env.NODE_ENV === "development" && (
                <button
                  className={s.gold}
                  disabled={busy}
                  type="button"
                  onClick={demo}
                >
                  {t("6人で試す（開発用）", "Try with 6 guests (dev only)")} ↗
                </button>
              )}
            </form>
          ) : view ? (
            <>
              <div className={s.kicker}>
                {view.drawn ? "03　/　DELIVERY" : "02　/　GUEST LIST"}
              </div>
              <h2>{view.title}</h2>
              {(view.date || view.budget) && (
                <strong>
                  {[view.date, view.budget].filter(Boolean).join("　·　")}
                </strong>
              )}
              {view.note && <p>{view.note}</p>}
              {mine && view.drawn ? (
                <>
                  {!showDraw && (
                    <Letter
                      en={en}
                      name={mine.name}
                      recipient={view.recipient}
                      portrait={
                        view.recipient
                          ? view.people.find((p) => p.name === view.recipient)
                              ?.avatar
                          : undefined
                      }
                      busy={busy}
                      open={() => act("reveal")}
                      close={() => setView({ ...view, recipient: undefined })}
                    />
                  )}
                  {host && (
                    <div className={s.shareNote}>
                      <p>
                        {t(
                          "みんなに同じ招待リンクを送ってください。参加したブラウザで開くと、自分の手紙が届きます。",
                          "Everyone can open their own letter using the original invitation in the browser they joined with.",
                        )}
                      </p>
                      <button className={s.gold} onClick={() => copy(invite)}>
                        {copied || t("招待リンクをコピー", "Copy invitation")}
                      </button>
                    </div>
                  )}
                </>
              ) : !mine && !view.drawn ? (
                <form onSubmit={submit}>
                  {yourName}
                  <p>{help}</p>
                  <button disabled={busy} className={s.primary}>
                    {t("参加する", "Join the exchange")}　→
                  </button>
                </form>
              ) : mine ? (
                <div>
                  <p>
                    {t(
                      "このリンクを参加者だけに送ってください。リンクを知っている人は名簿と交換会の内容を確認できます。",
                      "Only share with guests. Anyone with the link can see the roster and details.",
                    )}
                  </p>
                  <div className={s.row}>
                    <button className={s.gold} onClick={() => copy(invite)}>
                      {t("招待リンクをコピー", "Copy invitation")} ↗
                    </button>
                    <Invitation en={en} url={invite} />
                    <button
                      onClick={async () => {
                        if (!navigator.share) return copy(invite);
                        try {
                          await navigator.share({
                            title: view.title,
                            url: invite,
                          });
                        } catch {
                          /* dismissed */
                        }
                      }}
                    >
                      {t("共有", "Share")}
                    </button>
                  </div>
                  <small role="status">{copied}</small>
                </div>
              ) : (
                <p>
                  {t(
                    "抽選済みです。参加したブラウザで開いてください。",
                    "Already drawn. Open in the browser you joined with.",
                  )}
                </p>
              )}
              {!view.drawn && (
                <>
                  <div className={s.bar}>
                    <h3>
                      {t("参加する人", "Guests")}　
                      <b>{view.people.length} / 30</b>
                    </h3>
                    <button disabled={busy} onClick={() => act("view")}>
                      ↻ {t("更新", "Refresh")}
                    </button>
                  </div>
                  {view.people.map((p, i) => (
                    <div key={p.id} className={s.guest}>
                      {p.id === view.me ? (
                        <Picker
                          compact
                          en={en}
                          busy={busy}
                          id={p.avatar ?? fallback(i)}
                          choose={(avatar) =>
                            void act("avatar", { id: p.id, avatar })
                          }
                        />
                      ) : (
                        <span className={s.portrait}>
                          <Avatar id={p.avatar ?? fallback(i)} />
                        </span>
                      )}
                      <span>
                        {p.name}
                        {p.id === view.me ? t("（あなた）", " (you)") : ""}
                      </span>
                      <small>{p.id.slice(0, 6)}</small>
                      {host && i > 0 && (
                        <button
                          disabled={busy}
                          aria-label={t("外す ", "Remove ") + p.name}
                          onClick={() => {
                            if (
                              confirm(
                                p.name + t("さんを外しますか？", " — remove?"),
                              )
                            )
                              act("remove", { id: p.id });
                          }}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <p>
                    {t(
                      "同じ呼び名は使えません。抽選前に、名前の横の確認コードを本人と照合してください。",
                      "Names must be unique. Check the code beside each name directly with that guest before drawing.",
                    )}
                  </p>
                  <h3>{t("引かない組（任意）", "Exclusions (optional)")}</h3>
                  {view.pairs.map(([a, b]) => (
                    <div className={s.bar} key={a + b}>
                      <span>
                        {name(a)} × {name(b)}
                      </span>
                      {host && (
                        <button
                          disabled={busy}
                          onClick={() => act("pair", { a, b })}
                        >
                          {t("解除", "Undo")}
                        </button>
                      )}
                    </div>
                  ))}
                  {host ? (
                    <>
                      <p>
                        {t(
                          "夫婦やきょうだいなど、お互いに引かない2人を選びます。",
                          "Choose two people who should not draw each other.",
                        )}
                      </p>
                      <div className={s.row}>
                        {[0, 1].map((i) => (
                          <select
                            key={i}
                            aria-label={String(i + 1)}
                            value={pair[i]}
                            onChange={(e) =>
                              setPair(
                                pair.map((v, j) =>
                                  i === j ? e.target.value : v,
                                ),
                              )
                            }
                          >
                            <option value="">
                              {i + 1}
                              {t("人目を選ぶ", " · Choose")}
                            </option>
                            {view.people.map((p) => (
                              <option
                                key={p.id}
                                disabled={pair[1 - i] === p.id}
                                value={p.id}
                              >
                                {p.name}
                              </option>
                            ))}
                          </select>
                        ))}
                        <button
                          disabled={
                            busy ||
                            !pair.every(Boolean) ||
                            view.pairs.some((p) =>
                              pair.every((id) => p.includes(id)),
                            )
                          }
                          onClick={() =>
                            act("pair", { a: pair[0], b: pair[1] })
                          }
                        >
                          {t("組にする", "Add")}
                        </button>
                      </div>
                      <p>
                        {t(
                          "少人数のときや条件が多いときは、自分の結果からほかの人の相手も分かることがあります。",
                          "Small groups and exclusions may make other matches predictable.",
                        )}
                      </p>
                      <button
                        className={s.primary}
                        disabled={busy || view.people.length < 3}
                        onClick={() => {
                          if (
                            confirm(
                              t(
                                "全員そろいましたか？ 抽選後は参加者の変更や引き直しができません。",
                                "Is everyone here? Drawing permanently locks the group.",
                              ),
                            )
                          )
                            act("draw");
                        }}
                      >
                        {t("抽選する", "Draw names")}　✦
                      </button>
                    </>
                  ) : (
                    <p>
                      {t(
                        "幹事が抽選したら、更新を押してください。",
                        "Refresh after the host draws names.",
                      )}
                    </p>
                  )}
                </>
              )}
              {mine ? (
                <details
                  onToggle={(e) => {
                    if (!e.currentTarget.open) setBackup("");
                  }}
                >
                  <summary>
                    {t("自分の復旧キーを確認", "My recovery key")}
                  </summary>
                  <p>
                    {t(
                      "別の端末で使う場合は、招待リンクとこのキーを保管してください。キーは他の人に教えないでください。",
                      "Keep this key and your invitation to switch devices. Never share this key.",
                    )}
                  </p>
                  {backup ? (
                    <code>{backup}</code>
                  ) : (
                    <button onClick={() => setBackup(secret(room))}>
                      {t("キーを表示", "Show key")}
                    </button>
                  )}
                </details>
              ) : (
                <details>
                  <summary>
                    {t("参加済みの方はこちら", "Already joined?")}
                  </summary>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void act(
                        "view",
                        {},
                        String(new FormData(e.currentTarget).get("key")).trim(),
                      );
                    }}
                  >
                    <input
                      name="key"
                      required
                      type="password"
                      pattern="[a-f0-9]{64}"
                      placeholder={t("復旧キー", "Recovery key")}
                    />
                    <button disabled={busy}>{t("復旧する", "Restore")}</button>
                  </form>
                </details>
              )}
              {mine && view.people.length >= 3 && (
                <Postcard
                  cast={view.people.map(
                    (person, i) => person.avatar ?? fallback(i),
                  )}
                  en={en}
                  date={view.date}
                />
              )}
              <p>
                {t("保存期限 ", "Expires ")}
                {new Date(view.expires).toLocaleDateString(
                  en ? "en-US" : "ja-JP",
                )}
              </p>
            </>
          ) : null}
          {room && (
            <a
              href={home}
              onClick={() => {
                location.href = home;
              }}
            >
              {t("新しい交換会を作る", "Start another exchange")} ↗
            </a>
          )}
        </section>
      </div>
    </main>
  );
}
