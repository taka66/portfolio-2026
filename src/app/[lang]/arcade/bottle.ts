import { rankFromTips } from "./growth";
import { balance, restore, staffUnlocked, type Ledger } from "./ledger";

export const ledgerKey = "lastcall.record.v1";
export const previousKey = "lastcall.previous.v1";

// Only omit defaults that can be reconstructed unambiguously. Keep named
// mastery/score keys so adding a new character doesn't shift old records.
function pack(record: Ledger) {
  const { mastery, guestKOs, bestKOs, revenue, clears, recruited, ...rest } = restore(record);
  const nonzero = (obj: object) => Object.fromEntries(Object.entries(obj).filter(([, n]) => n));
  const last = guestKOs.findLastIndex(n => n > 0);
  return JSON.stringify({
    revenue, clears, ...nonzero(rest),
    recruited: staffUnlocked(record) ? recruited : undefined,
    mastery: nonzero(mastery),
    guestKOs: guestKOs.slice(0, last + 1),
    bestKOs,
  });
}

// Adler-32 detects copy errors. Codes are portable, not proof of a score.
function checksum(text: string) {
  let a = 1, b = 0;
  for (const char of text) {
    a = (a + char.charCodeAt(0)) % 65521;
    b = (b + a) % 65521;
  }
  return (b * 65536 + a).toString(36);
}

export function bottleCode(record: Ledger) {
  const body = btoa(pack(record)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  return `LC1.${body}.${checksum(body)}`;
}

export function unpackBottle(input: string) {
  if (input.length > 16384) throw Error("size");
  const code = input.replace(/\s/g, "");
  const match = /^LC1\.([\w-]+)\.([a-z0-9]+)$/.exec(code);
  if (!match || checksum(match[1]) !== match[2]) throw Error("code");
  const raw = atob(match[1].replaceAll("-", "+").replaceAll("_", "/"));
  const record = restore(JSON.parse(raw));
  if (balance(record) < 0 || bottleCode(record) !== code) throw Error("data");
  return record;
}

export function replaceLedger(storage: Storage, current: Ledger, next: Ledger) {
  const stored = storage.getItem(ledgerKey);
  if (stored) {
    let decoded: unknown = null;
    try {
      decoded = JSON.parse(stored);
    } catch {
      // Match GameScreen.read(): unreadable storage starts as an empty ledger.
    }
    if (pack(restore(decoded)) !== pack(current)) throw Error("changed");
  }
  if (pack(current) === pack(next)) return;
  // Never use the normal additive save path for a snapshot.
  storage.setItem(previousKey, bottleCode(current));
  storage.setItem(ledgerKey, JSON.stringify(next));
}

export function milestone(before: Ledger, after: Ledger) {
  return (after.recruited?.length ?? 0) > (before.recruited?.length ?? 0) ||
    after.unlocked > before.unlocked ||
    (!staffUnlocked(before) && staffUnlocked(after)) ||
    Math.floor(rankFromTips(after.tips) / 5) > Math.floor(rankFromTips(before.tips) / 5);
}
