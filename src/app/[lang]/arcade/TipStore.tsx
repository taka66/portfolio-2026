import { useEffect, useRef, useState } from "react";
import { crewNames, type Hero } from "@/lib/sales";
import {
  activeFittings,
  balance,
  buy,
  fittings,
  playableHeroes,
  recruit,
  recruitPrices,
  setFittings,
  staffUnlocked,
  type Ledger,
} from "./ledger";
import { available } from "./onboarding";
import {
  maxRank,
  rankFromTips,
  rankHp,
  rankPower,
  tipsPerRank,
} from "./growth";
import { ScrollHint } from "./ScrollHint";
import css from "./tipStore.module.css";

const recruits = playableHeroes.filter((id) => recruitPrices[id] !== undefined);

export function TipReward({
  earned,
  record,
  en,
  open,
}: {
  earned: number;
  record: Ledger;
  en: boolean;
  open: () => void;
}) {
  const left = balance(record);
  const unlocked = staffUnlocked(record);
  const equipment = fittings.filter((_, i) => !(record.owned & (1 << i)));
  const crew = recruits.filter((id) => unlocked && !available(id, record));
  const [next] = [
    ...equipment.map((f) => ({ name: en ? f.en : f.ja, price: f.price })),
    ...crew.map((id) => ({ name: crewNames[id], price: recruitPrices[id]! })),
  ].sort((a, b) => a.price - b.price);
  const hint = !next
    ? en
      ? "Manage equipment"
      : "設備を切り替える"
    : left < next.price
      ? en
        ? `${next.name} · Need ${next.price - left} more TIPS`
        : `${next.name}まであと${next.price - left} TIPS`
      : en
        ? `${next.name} available`
        : `${next.name}を購入できます`;
  return (
    <section className={css.reward}>
      <div>
        <span>
          {en ? "Earned" : "今回の獲得"}
          <strong>+{earned} TIPS</strong>
        </span>
        <span>
          {en ? "Balance" : "使える残高"}
          <strong>{left} TIPS</strong>
        </span>
      </div>
      <p>
        {earned === 0 &&
          (en ? "Earn 1 TIP per 15 KOs or 30 seconds. " : "15 KOごと、30秒ごとに1 TIPS獲得。")}
        {en
          ? "Spend TIPS on equipment and new crew."
          : "TIPSで店内設備を購入したり、仲間を増やせます。"}
      </p>
      <button aria-haspopup="dialog" onClick={open}>
        {en ? "TIP STORE" : "ストアへ"} ▶ <small>{hint}</small>
      </button>
    </section>
  );
}

type Purchase = { title: string; price: number; item: number | Hero };

export function TipStore({
  en,
  record,
  save,
  close,
  unsaved,
}: {
  en: boolean;
  record: Ledger;
  save: (record: Ledger) => void;
  close: () => void;
  unsaved: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const confirm = useRef<HTMLDialogElement>(null);
  const [crew, setCrew] = useState(
    () =>
      fittings.every((_, i) => record.owned & (1 << i)) &&
      staffUnlocked(record) &&
      recruits.some((id) => !available(id, record)),
  );
  const [pending, setPending] = useState<Purchase>();
  const [notice, setNotice] = useState("");
  const t = (ja: string, english: string) => (en ? english : ja);
  const left = balance(record),
    active = activeFittings(record);
  const rank = rankFromTips(record.tips);
  const unlocked = staffUnlocked(record);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  function ask(order: Purchase) {
    setPending(order);
    confirm.current?.showModal();
  }
  function purchase() {
    if (!pending) return;
    const { item, title } = pending;
    const next =
      typeof item === "number" ? buy(record, item) : recruit(record, item);
    if (next !== record) {
      save(next);
      setNotice(
        typeof item === "number"
          ? t(
              `${title}を購入しました。次の営業から有効です`,
              `${title} ready for your next shift.`,
            )
          : t(
              `${title}が仲間になりました！ キャラ選択で選べます`,
              `${title} joined! Available in Select Crew.`,
            ),
      );
    }
    confirm.current?.close();
  }
  function cost(price: number) {
    return (
      <span>
        {price} TIPS
        {left < price && (
          <small>{t(`あと${price - left}`, `Need ${price - left}`)}</small>
        )}
      </span>
    );
  }
  return (
    <dialog
      className={css.store}
      ref={dialog}
      aria-label={t("ストア", "Tip store")}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2>TIP STORE</h2>
        <button onClick={close}>{t("戻る", "Back")}</button>
      </header>
      <div className={css.balance} aria-live="polite">
        {t("使える残高", "Balance")} <strong>{left} TIPS</strong>
      </div>
      <div className={css.tabs}>
        {[t("店内設備", "Equipment"), t("仲間", "Crew")].map((name, i) => (
          <button
            key={name}
            aria-pressed={crew === !!i}
            onClick={() => {
              setCrew(!!i);
              setNotice("");
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {unsaved && (
        <p role="alert">
          {t(
            "この端末に保存できませんでした",
            "Could not save on this device.",
          )}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      <div key={String(crew)} className={css.items}>
        <ScrollHint en={en} />
        <p>
          {crew
            ? unlocked
              ? t(
                  "仲間にすると次のキャラ選択から使えます。",
                  "Recruits appear in Select Crew.",
                )
              : t(
                  "店内ステージをクリアすると、TIPSで仲間を増やせます。",
                  "Clear the bar stage to recruit with TIPS.",
                )
            : t(
                "変更は次の営業から。購入後のON／OFFは無料です。",
                "Changes apply next shift. Toggle purchases for free.",
              )}
        </p>
        {!crew && !!record.owned && (
          <div className={css.switches}>
            {[true, false].map((on) => (
              <button
                key={String(on)}
                disabled={on ? active === record.owned : !active}
                onClick={() => {
                  save(setFittings(record, record.owned, on));
                  setNotice("");
                }}
              >
                {t("すべて", "All ")}
                {on ? "ON" : "OFF"}
              </button>
            ))}
          </div>
        )}
        {crew
          ? recruits.map((id) => {
              const title = crewNames[id],
                price = recruitPrices[id]!,
                joined = available(id, record);
              return (
                <button
                  key={id}
                  className={css.item}
                  disabled={joined || !unlocked || left < price}
                  onClick={() => ask({ title, price, item: id })}
                >
                  <i
                    style={{
                      backgroundImage: `url(/arcade/select-${id}.webp)`,
                      backgroundSize: id === "fuji" ? "800% auto" : "400% auto",
                    }}
                  />
                  <strong>{title}</strong>
                  {joined ? (
                    <span>{t("仲間入り済み", "Joined")}</span>
                  ) : (
                    cost(price)
                  )}
                </button>
              );
            })
          : fittings.map((f, i) => {
              const bit = 1 << i,
                owned = !!(record.owned & bit),
                on = !!(active & bit);
              const title = t(f.ja, f.en);
              return (
                <button
                  key={f.en}
                  className={css.item}
                  aria-pressed={owned ? on : undefined}
                  disabled={!owned && left < f.price}
                  onClick={() => {
                    if (!owned) return ask({ title, price: f.price, item: i });
                    save(setFittings(record, bit, !on));
                    setNotice("");
                  }}
                >
                  <i
                    style={{
                      backgroundPosition: `${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%`,
                    }}
                  />
                  <strong>
                    {title}
                    <small>{f.detail[+en]}</small>
                  </strong>
                  {owned ? <span>{on ? "ON" : "OFF"}</span> : cost(f.price)}
                </button>
              );
            })}
        <details>
          <summary>
            {t("TIPSの貯め方とランク", "Earning TIPS and ranks")} · RANK {rank}
          </summary>
          <p>
            {t(
              "15 KOごと、30秒ごとにそれぞれ1 TIPS。クリアでさらに40 TIPS。営業終了時に加算されます。",
              "Earn 1 TIP per 15 KOs and per 30 seconds, plus 40 for clearing a stage. Paid at closing.",
            )}
          </p>
          <p>
            {en ? `Every ${tipsPerRank} TIPS` : `累計${tipsPerRank} TIPSごとに`}
            {" "}HP +{rankHp(1)} · {t("攻撃力", "ATK")} +{Math.round((rankPower(1) - 1) * 100)}%
          </p>
          <p>
            {t("累計", "Lifetime ")}
            {record.tips} TIPS · HP +{rankHp(rank)} · {t("攻撃力", "ATK")} +
            {Math.round((rankPower(rank) - 1) * 100)}%
          </p>
          <p>
            {rank === maxRank
              ? "MAX RANK"
              : t("次のランクまであと", "Next rank in ") +
                ((rank + 1) * tipsPerRank - record.tips) +
                " TIPS"}
          </p>
        </details>
      </div>
      <footer>
        {t(
          "TIPSを使ってもランクは下がりません",
          "Spending TIPS keeps your rank.",
        )}
      </footer>
      <dialog
        ref={confirm}
        className={css.confirm}
        aria-labelledby="store-confirm"
        onCancel={(e) => e.stopPropagation()}
      >
        <h3 id="store-confirm">
          {pending &&
            (typeof pending.item === "number"
              ? t(`${pending.title}を購入しますか？`, `Buy ${pending.title}?`)
              : t(
                  `${pending.title}を仲間にしますか？`,
                  `Recruit ${pending.title}?`,
                ))}
        </h3>
        {pending && (
          <p>
            {left} TIPS → {left - pending.price} TIPS
          </p>
        )}
        <button onClick={() => confirm.current?.close()}>
          {t("キャンセル", "Cancel")}
        </button>
        <button onClick={purchase}>{t("決定", "Confirm")}</button>
      </dialog>
    </dialog>
  );
}
