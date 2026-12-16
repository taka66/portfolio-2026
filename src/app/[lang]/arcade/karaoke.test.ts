import { expect, it } from "vitest";
import { Shift } from "./game";
import { aroundSeats, clearSeats, seating } from "./karaoke";
import { booth } from "./night";
import { labels, venues } from "./ledger";

it("keeps the stage 3 save slot and leaves the spawn, heal and DJ spots open", () => {
  expect(labels[venues.indexOf("club")][0]).toBe("カラオケバー");
  for (const pos of [
    new Shift().p,
    { x: 380, y: 40 },
    booth,
    { x: 520, y: 285 },
    { x: 450, y: 490 },
  ]) {
    const p = { ...pos };
    clearSeats(p, 13);
    expect(p).toEqual(pos);
  }
});
it("keeps players on the public side of the karaoke counter", () => {
  const s = new Shift();
  s.floor.club = true;
  s.p = { x: 144, y: 215 };
  s.spawn = Infinity;
  for (let i = 0; i < 45; i++) s.tick(1 / 60, -1, 0);
  expect(s.p.x).toBe(91);
});
it.each(seating)(
  "steers approaching guests around the seating at $x",
  (seat) => {
    const p = { x: seat.x - seat.rx - 55, y: seat.y };
    const goal = { x: seat.x + seat.rx + 15, y: seat.y };
    for (let i = 0; i < 520 && p.x < goal.x - 4; i++) {
      const a = aroundSeats(
        p,
        goal,
        11,
        Math.atan2(goal.y - p.y, goal.x - p.x),
      );
      p.x += Math.cos(a);
      p.y += Math.sin(a);
      clearSeats(p, 11);
      expect(
        Math.hypot(
          (p.x - seat.x) / (seat.rx + 11),
          (p.y - seat.y) / (seat.ry + 11),
        ),
      ).toBeGreaterThanOrEqual(0.999);
    }
    expect(p.x).toBeGreaterThan(seat.x + seat.rx);
  },
);

it.each([false, true])(
  "keeps the karaoke bar free of DJ attacks and gives both phases to Tomo (tour %s)",
  (tour) => {
    const s = new Shift();
    s.floor.club = true;
    s.floor.tour = tour;
    s.floor.leg = 2;
    s.spawn = s.floor.nextEvent = s.encore.nextSpecial = s.cool = Infinity;
    s.night.nextWave = 5;
    s.boss = 4;
    s.time = 500;
    s.djSet.next = 0;
    s.tick(1 / 60, 0, 0);
    expect(s.djSet.active).toBe(false);
    expect(s.djSet.turn).toBe(0);
    s.time = 559.99;
    s.tick(1 / 60, 0, 0);
    expect(s.bossArt).toBe("tomo");
    expect(s.tomo).toBeDefined();
    s.intro = 0;
    s.damage(s.finale!, 999999);
    expect(s.tomo?.encore).toBe(true);
    expect(s.djSet.repeat).toBe(false);
    expect(s.guests.filter((g) => g.kind === 4)).toHaveLength(1);
  },
);
