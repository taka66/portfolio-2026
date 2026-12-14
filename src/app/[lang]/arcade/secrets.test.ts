import { expect, it } from "vitest";
import { achievements } from "./encore";
import { Shift } from "./game";
import { restore } from "./ledger";
import { secrets, secretSource, type Secret } from "./secrets";

function setup(id: Secret, n = 1) {
  const g = new Shift();
  g.secret.id = id;
  g.random = () => 0.5;
  for (let i = 0; i < n; i++) {
    g.add(0);
    Object.assign(g.guests[i], { x: g.p.x + 20 + i * 15, y: g.p.y, hp: 5000 });
  }
  return g;
}
it("loads only equipped skills earned by the player", () => {
  for (const [i, s] of secrets.entries()) {
    expect(restore({ secret: s.id, badges: 1 << i }).secret).toBe(s.id);
    expect(
      restore({ secret: s.id, badges: 31 ^ (1 << i) }).secret,
    ).toBeUndefined();
  }
  expect(restore({ badges: 31, secret: "unknown" }).secret).toBeUndefined();
});
it("requires a real sober win", () => {
  const g = new Shift();
  g.time = 600;
  g.mode = "lost";
  expect(achievements(g) & 2).toBe(0);
  g.mode = "win";
  expect(achievements(g) & 2).toBe(2);
  g.upgrades[18] = 1;
  expect(achievements(g) & 2).toBe(0);
});
it("sweeps only close guests once per cooldown", () => {
  const g = setup("tray", 2);
  g.guests[1].x += 180;
  g.secret.tick(g);
  g.secret.tick(g);
  expect(g.guests[0].dazed).toBe(1);
  expect(g.guests[1].dazed).toBe(0);
  expect(g.totals[secretSource]).toBe(Math.round(g.power * 1.4));
});
it("saves water for low health", () => {
  const g = setup("water");
  g.secret.tick(g);
  g.hp = 10;
  g.secret.tick(g);
  g.secret.tick(g);
  expect(g.hp).toBe(22);
  g.time = 45;
  g.secret.tick(g);
  expect(g.hp).toBe(34);
});
it("links seven distinct guests on the thirtieth combo", () => {
  const g = setup("tower", 9);
  g.chain = 28;
  g.damage(g.guests[0], 6000);
  g.secret.tick(g);
  expect(g.secret.traces).toHaveLength(0);
  g.damage(g.guests[1], 6000);
  g.secret.tick(g);
  expect(g.secret.traces).toHaveLength(7);
  expect(g.guests.slice(2).every((a) => a.hp < 5000)).toBe(true);
});
it("retakes the original location, even after movement", () => {
  const g = setup("retake", 2);
  g.secret.tick(g);
  g.guests[0].x += 200;
  g.time = 0.5;
  g.secret.tick(g);
  expect(g.guests[1].hp).toBeLessThan(g.guests[0].hp);
  expect(g.secret.ready).toBe(12);
});
it("reserves VIP service for elites and excludes daily runs", () => {
  const g = setup("vip");
  g.secret.tick(g);
  expect(g.totals[secretSource]).toBe(0);
  g.guests[0].kind = 4;
  g.daily = 1;
  g.secret.tick(g);
  expect(g.totals[secretSource]).toBe(0);
  g.daily = 0;
  g.secret.tick(g);
  expect(g.totals[secretSource]).toBe(Math.round(g.power * 6));
});
