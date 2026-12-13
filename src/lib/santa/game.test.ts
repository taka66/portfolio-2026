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
