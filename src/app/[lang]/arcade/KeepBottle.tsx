import { useEffect, useRef, useState } from "react";
import { bottleCode, previousKey, unpackBottle } from "./bottle";
import { balance, fittings, playableHeroes, releasedStages, type Ledger } from "./ledger";
import { available } from "./onboarding";
import { rankFromTips } from "./growth";
import css from "./bottle.module.css";

type Props = {
  en: boolean;
  record: Ledger;
  close: () => void;
  load?: (record: Ledger) => void;
};

export function KeepBottle({ en, record, close, load }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const output = useRef<HTMLTextAreaElement>(null);
  const [reading, setReading] = useState(false);
  const [input, setInput] = useState("");
  const [next, setNext] = useState<Ledger>();
  const [message, setMessage] = useState("");
  const [copying, setCopying] = useState(false);
  const [take, setTake] = useState(0);
  const [done, setDone] = useState(false);
  const t = (ja: string, english: string) => en ? english : ja;
  const code = bottleCode(record);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);

  function inspect(value: string) {
    try {
      const candidate = unpackBottle(value);
      if (bottleCode(candidate) === code) {
        setMessage(t("今の記録と同じです。", "This matches your current progress."));
        return;
      }
      setNext(candidate);
      setMessage("");
    } catch {
      setMessage(t("コードを読み取れません。先頭から末尾までコピーしてください。", "Invalid code. Copy the entire code and try again."));
    }
  }
  async function copy() {
    if (copying) return;
    setCopying(true);
    setMessage("");
    try {
      await navigator.clipboard.writeText(code);
      setTake(n => n + 1);
    } catch {
      setTake(0);
      output.current?.focus();
      output.current?.select();
      setMessage(t("自動コピーできませんでした。選択したコードを手動でコピーしてください。", "Copy failed. Copy the selected code manually."));
    } finally {
      setCopying(false);
    }
  }
  function confirm() {
    if (!next || !load) return;
    try {
      load(next);
      setNext(undefined);
      setDone(true);
      setMessage(t("記録を復元しました。", "Progress restored."));
    } catch (e) {
      setMessage(e instanceof Error && e.message === "changed"
        ? t("別の画面で記録が変わりました。再読み込み後に確認してください。", "Progress changed in another tab. Reload and try again.")
        : t("保存できませんでした。ブラウザの空き容量と設定を確認してください。", "Could not save. Check browser storage and permissions."));
    }
  }
  function stats(a: Ledger) {
    return [Math.min(releasedStages.length, a.unlocked + 1), playableHeroes.filter(id => available(id,a)).length,
      rankFromTips(a.tips), a.tips, balance(a), fittings.filter((_,i) => a.owned & (1<<i)).length,
      "¥" + a.revenue.toLocaleString("en-US"), a.clears, a.best];
  }
  const current = stats(record), incoming = next && stats(next);
  return (
    <dialog ref={dialog} aria-labelledby="keep-title" className={css.modal}
      onCancel={close} onContextMenu={e => e.stopPropagation()}>
      <header>
        <h2 id="keep-title">{t("キープボトル","KEEP BOTTLE")}</h2>
        <button onClick={close}>{t("閉じる","Close")} ×</button>
      </header>
      {load && !done && <nav>
        {[t("キープする","Back up"), t("取り出す","Restore")].map((label,i) =>
          <button key={label} disabled={copying} aria-pressed={reading === !!i} onClick={() => {
            setReading(!!i); setNext(undefined); setMessage(""); setTake(0);
          }}>{label}</button>)}
      </nav>}
      {reading && !next && !done && <>
        <label>{t("引き継ぎコードを貼り付けてください。","Paste your backup code.")}
          <textarea value={input} placeholder="LC1.…" maxLength={16384} autoCapitalize="off" spellCheck={false}
            onChange={e => {setInput(e.target.value); setMessage("");}} />
        </label>
        <button className={css.primary} disabled={!input.trim()} onClick={() => inspect(input)}>{t("記録を確認","Preview")}</button>
        <button onClick={() => {
          let previous;
          try { previous = localStorage.getItem(previousKey); } catch { /* unavailable */ }
          if (previous) inspect(previous);
          else setMessage(t("このブラウザに復元前の記録はありません。", "No previous save on this browser."));
        }}>{t("前回の復元前の記録を確認","Preview pre-restore save")}</button>
      </>}
      {(!reading || next || done) && <table>
        {next && <thead><tr><th /><th>{t("現在","Now")}</th><th>{t("復元後","After")}</th></tr></thead>}
        <tbody>
          {["STAGE",t("キャラ","Crew"),"RANK",t("累計 TIPS","Lifetime TIPS"),t("残り TIPS","TIPS left"),
            t("設備","Equipment"),t("累計売上","Sales"),t("クリア回数","Clears"),"BEST KO"].map((name,i) =>
            <tr key={name}><th>{name}</th><td>{current[i]}</td>{incoming && <td>{incoming[i]}</td>}</tr>)}
        </tbody>
      </table>}
      {!reading && <>
        <p className={css.hint} role={message ? "alert" : undefined}>
          {message || t("コピーしたコードはメモなどに貼り付けて保存してください。別のブラウザでも記録を復元できます。","Paste the code into your notes. You can use it to restore your progress in another browser.")}
        </p>
        <textarea ref={output} readOnly aria-label={t("引き継ぎコード","Backup code")} value={code} onFocus={e=>e.target.select()} />
        <div key={take} aria-hidden="true" className={take ? css.play : css.scene} />
        <button className={css.primary} data-copied={take > 0 && !copying}
          aria-disabled={copying} onClick={copy}>
          <span aria-live="polite" aria-atomic="true">
            {copying ? t("コピー中…", "Copying…") : take > 0 ? (
              <span key={take} className={css.success}>
                <span aria-hidden="true">✓</span> {t("引き継ぎコードをコピーしました", "Backup code copied")}
              </span>
            ) : t("引き継ぎコードをコピー", "Copy backup code")}
          </span>
        </button>
      </>}
      {next && <>
        <p>{t("図鑑や技の習得状況も含めて上書きします。今の記録はこのブラウザに1件だけ残ります。","Replace all progress, including skills and collections. One previous save stays in this browser.")}</p>
        <button className={css.primary} onClick={confirm}>{t("上書きして復元","Replace and restore")}</button>
        <button onClick={() => { setNext(undefined); setMessage(""); }}>{t("戻る","Back")}</button>
      </>}
      {reading && <div role="status">{message}</div>}
    </dialog>
  );
}
