import { createHash, randomInt } from "node:crypto";

import { fallback, isAvatar, type AvatarId } from "./avatars";

export type Pair = [string, string];
export type Person = { id: string; name: string; avatar?: AvatarId };
export type EventData = {
  title: string;
  budget: string;
  date: string;
  note: string;
  expires: number;
  people: Person[];
  pairs: Pair[];
  revision: number;
};
export type View = EventData & {
  me: string | null;
  drawn: boolean;
  recipient?: string;
  signal?: { nonce: string; sdp: string };
};
export type Game = EventData & { credentials: string[]; assignment?: number[] };
export class Fault extends Error {}
export function check(condition: unknown, code = "invalid"): asserts condition {
  if (!condition) throw new Fault(code);
}
const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
function field(value: unknown, max: number, required = false) {
  check(
    typeof value === "string" &&
      value.length <= max &&
      !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value),
  );
  const clean = value.trim();
  check(!required || clean.length > 0);
  return clean;
}
const normalize = (v: string) =>
  v
    .normalize("NFKC")
    .replace(/[\s\u200B-\u200D\uFEFF]/gu, "")
    .toLowerCase();
function mix<T>(arr: T[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
// Randomized augmenting paths. A complete matching is guaranteed when feasible,
// but different valid permutations need not be equally probable.
export function draw(people: Person[], pairs: Pair[]) {
  const blocked = new Set(
    pairs.flatMap(([a, b]) => [a + ":" + b, b + ":" + a]),
  );
  const indices = people.map((_, i) => i);
  const edges = people.map(({ id }, i) =>
    mix(
      indices.filter((j) => i !== j && !blocked.has(id + ":" + people[j].id)),
    ),
  );
  const owners = indices.map(() => -1);
  function place(i: number, seen: Set<number>): boolean {
    for (const j of edges[i]) {
      if (seen.has(j)) continue;
      seen.add(j);
      if (owners[j] === -1 || place(owners[j], seen)) {
        owners[j] = i;
        return true;
      }
    }
    return false;
  }
  for (const i of mix([...indices])) check(place(i, new Set()), "impossible");
  return indices.map((i) => owners.indexOf(i));
}

export function transition(
  old: Game | null,
  input: Record<string, unknown>,
  now = Date.now(),
) {
  const { op, token } = input;
  check(typeof token === "string" && /^[a-f0-9]{64}$/.test(token));
  const credential = hash(token);
  const id = hash("public:" + credential).slice(0, 12);
  if (op === "create") check(!old, "conflict");
  else check(old && old.expires > now, "missing");
  const g: Game = old
    ? structuredClone(old)
    : {
        title: field(input.title, 48) || "Secret Santa",
        budget: field(input.budget, 50),
        date: field(input.date, 10),
        note: field(input.note, 180),
        expires: now + 45 * 86400000,
        revision: 0,
        people: [],
        credentials: [],
        pairs: [],
      };
  check(
    !g.date ||
      (/^\d{4}-\d{2}-\d{2}$/.test(g.date) && Date.parse(g.date) < g.expires),
    "date",
  );
  // Rooms created before avatar support retain their original draw and expiry.
  g.people.forEach((person, index) => {
    person.avatar ??= fallback(index);
  });
  let i = g.credentials.indexOf(credential);
  let recipient: string | undefined;
  if (op === "reveal") {
    check(i >= 0 && g.assignment, "denied");
    recipient = g.people[g.assignment[i]].name;
  } else if (op !== "view") {
    check(!g.assignment, "closed");
    if (op === "create" || op === "join") {
      check(i === -1 && g.people.length < 30, "full");
      const name = field(input.name, 24, true);
      check(
        normalize(name) &&
          !g.people.some((p) => normalize(p.name) === normalize(name)),
        "duplicate",
      );
      i = g.people.length;
      const avatar = input.avatar === undefined ? fallback(i) : input.avatar;
      check(isAvatar(avatar));
      g.people.push({ name, id, avatar });
      g.credentials.push(credential);
    } else if (op === "avatar") {
      check(i >= 0 && input.id === g.people[i].id, "denied");
      check(isAvatar(input.avatar));
      g.people[i].avatar = input.avatar;
    } else {
      check(i === 0, "denied");
      check(input.revision === g.revision, "conflict");
      if (op === "remove") {
        const j = g.people.findIndex((p) => p.id === input.id);
        check(j > 0);
        g.people.splice(j, 1);
        g.credentials.splice(j, 1);
        g.pairs = g.pairs.filter((pair) => !pair.includes(String(input.id)));
      } else if (op === "pair") {
        const a = String(input.a),
          b = String(input.b);
        check(a !== b && [a, b].every((x) => g.people.some((p) => p.id === x)));
        const j = g.pairs.findIndex(
          (pair) => pair.includes(a) && pair.includes(b),
        );
        if (j < 0) g.pairs.push([a, b]);
        else g.pairs.splice(j, 1);
      } else if (op === "draw") {
        check(g.people.length >= 3, "few");
        g.assignment = draw(g.people, g.pairs);
      } else throw new Fault("invalid");
    }
    g.revision++;
  }
  const { title, budget, date, note, expires, revision, people, pairs } = g;
  const view: View = {
    title,
    budget,
    date,
    note,
    expires,
    revision,
    people,
    pairs,
    me: i >= 0 ? id : null,
    drawn: !!g.assignment,
    recipient,
  };
  return { game: g, view, changed: op !== "view" && op !== "reveal" };
}
