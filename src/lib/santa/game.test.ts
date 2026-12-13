import { it, expect } from "vitest";
import { draw, transition, type Game } from "./game";
const token = (i: number) => i.toString(16).padStart(64, "0");
function start(n: number) {
  let g = transition(null, {
    op: "create",
    token: token(0),
    name: "Host",
    title: "",
    note: "",
    date: "",
    budget: "",
  }).game;
  for (let i = 1; i < n; i++)
    g = transition(g, { op: "join", name: "P" + i, token: token(i) }).game;
  return g;
}
const act = (g: Game, op: string, i = 0, extra = {}) =>
  transition(g, { op, token: token(i), revision: g.revision, ...extra });
it("only reveals the authenticated participant's own draw", () => {
  const g = start(6);
  expect(() => act(g, "draw", 1)).toThrow("denied");
  expect(() => act(g, "reveal")).toThrow("denied");
  const { view, game } = act(g, "draw");
  expect(JSON.stringify(view)).not.toMatch(/assignment|recipient|credentials/);
  expect(() => act(game, "reveal", 8)).toThrow("denied");
  for (let i = 0; i < 6; i++) {
    const reveal = act(game, "reveal", i, {
      id: g.people[(i + 1) % 6].id,
    }).view;
    expect(reveal.recipient).toBe(g.people[game.assignment![i]].name);
    expect(reveal).not.toHaveProperty("assignment");
    expect(reveal).not.toHaveProperty("credentials");
  }
  for (const op of ["join", "pair", "remove", "draw"])
    expect(() => act(game, op)).toThrow("closed");
});
it("validates counts, normalized names, revisions, expiry and permissions", () => {
  const g = start(2);
  expect(() => act(g, "draw")).toThrow("few");
  expect(() => act(g, "join", 9, { name: " ＨＯＳＴ " })).toThrow("duplicate");
  expect(() => act(g, "join", 9, { name: "  " })).toThrow();
  expect(() => act(g, "pair", 1)).toThrow("denied");
  expect(() => act(g, "remove", 1)).toThrow("denied");
  expect(() => act(g, "draw", 0, { revision: 0 })).toThrow("conflict");
  expect(() => act(start(30), "join", 31, { name: "extra" })).toThrow("full");
  expect(() => act({ ...g, expires: 0 }, "view")).toThrow("missing");
});
it("detects impossible exclusions and cleans up when removing someone", () => {
  const g = start(3);
  const pair = { a: g.people[0].id, b: g.people[1].id };
  const blocked = act(g, "pair", 0, pair).game;
  expect(() => act(blocked, "draw")).toThrow("impossible");
  expect(act(blocked, "pair", 0, pair).game.pairs).toEqual([]);
  const removed = act(blocked, "remove", 0, { id: pair.b }).game;
  expect(removed.pairs).toEqual([]);
  expect(act(removed, "view", 1).view.me).toBeNull();
});
it("matches 3–30 unique recipients without self or either forbidden direction", () => {
  for (let n = 3; n <= 30; n++) {
    const { people } = start(n);
    for (let j = 0; j < 30; j++) {
      const result = draw(people, n > 3 ? [[people[0].id, people[1].id]] : []);
      expect(new Set(result).size).toBe(n);
      expect(result.every((v, i) => v !== i)).toBe(true);
      if (n > 3) {
        expect(result[0]).not.toBe(1);
        expect(result[1]).not.toBe(0);
      }
    }
  }
});
it("lets a participant choose and edit only their own avatar before the draw", () => {
  const g = act(start(3), "join", 3, { name: "Mio", avatar: "cat" }).game;
  const id = g.people[3].id;
  expect(g.people[3].avatar).toBe("cat");
  const next = act(g, "avatar", 3, { id, avatar: "fox" }).game;
  expect(act(next, "view", 0).view.people[3].avatar).toBe("fox");
  expect(next.expires).toBe(g.expires);
  for (const i of [0, 1, 9])
    expect(() => act(g, "avatar", i, { id, avatar: "fox" })).toThrow("denied");
  expect(() =>
    act(act(next, "draw").game, "avatar", 3, { id, avatar: "bear" }),
  ).toThrow("closed");
});
it("rejects unlisted avatars and handles legacy draws without rewriting them", () => {
  const g = start(3);
  for (const avatar of [
    "real-constructor",
    "real-real-pigeon",
    "real-https://example.test",
    "constructor",
    "__proto__",
    "https://example.test/photo",
    {},
    null,
    12,
  ]) {
    expect(() => act(g, "join", 5, { name: "Mio", avatar })).toThrow("invalid");
    expect(() => act(g, "avatar", 1, { id: g.people[1].id, avatar })).toThrow(
      "invalid",
    );
  }
  const legacy = act(g, "draw").game;
  legacy.people.forEach((p) => delete p.avatar);
  const seen = act(legacy, "reveal");
  expect(seen.changed).toBe(false);
  expect(seen.view.people.map((p) => p.avatar)).toEqual([
    "santa",
    "deer",
    "snow",
  ]);
  expect(seen.view.recipient).toBe(legacy.people[legacy.assignment![0]].name);
  expect(legacy.people[0].avatar).toBeUndefined();
});
