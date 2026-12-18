import { it, expect, vi } from "vitest";
import { sales, valid, qualifies } from "@/lib/sales";
const result = { kills: 5, peak: 3, seconds: 1, win: false };
it("checks clock, combo and closing bonus", () => {
  expect(sales({ ...result, win: true })).toBe(52800);
  expect(valid({ ...result, peak: 6 })).toBe(false);
  expect(valid({ ...result, win: true })).toBe(false);
  expect(valid({ ...result, kills: 9000 })).toBe(false);
});
it("accepts a run once, breaks ties by arrival and trims the 11th row", async () => {
  vi.stubEnv("VERCEL", "");
  try {
    const { POST, GET } = await import("./route");
    const send = (data: unknown) =>
      POST(
        new Request("http://localhost/api/arcade/ranking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }),
      );
    for (let i = 0; i < 12; i++) {
      const { id } = await (await send({ action: "start" })).json();
      const entry = {
        action: "submit",
        id,
        result: { ...result, kills: i === 11 ? 10 : 5 },
        name: String(i).padStart(3, "0"),
      };
      expect((await send({ ...entry, name: "!" })).status).toBe(400);
      expect(
        (
          await send({
            ...entry,
            result: { ...result, seconds: 600, win: true },
          })
        ).status,
      ).toBe(409);
      expect((await (await send(entry)).json()).rank).toBe(
        i === 11 ? 1 : i + 1,
      );
      expect((await send(entry)).status).toBe(409);
    }
    const { rows } = await (await GET(new Request("http://localhost/api/arcade/ranking"))).json();
    expect(rows).toHaveLength(10);
    expect(rows[0].name).toBe("011");
    expect(rows[9].name).toBe("008");
  } finally {
    vi.unstubAllEnvs();
  }
});
it("accepts a timeout without the closing bonus", () => {
  const timeout = { ...result, seconds: 600, win: false };
  expect(valid(timeout)).toBe(true);
  expect(sales(timeout)).toBe(2800);
});
it("binds the character on start and ranks a score even outside the overall top ten", async () => {
  vi.stubEnv("VERCEL", "");
  vi.resetModules();
  try {
    const { GET, POST } = await import("./route");
    const send = (body: unknown) =>
      POST(
        new Request("http://localhost/api/arcade/ranking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
      );
    for (const hero of [null, "constructor", "bad"])
      expect((await send({ action: "start", hero })).status).toBe(400);
    for (let i = 0; i < 11; i++) {
      const { id } = await (
        await send({ action: "start", hero: "manager" })
      ).json();
      const data = await (
        await send({
          action: "submit",
          hero: "manager",
          name: "ABC",
          id,
          result,
        })
      ).json();
      expect(data.heroRank).toBe(i + 1);
    }
    const { id } = await (await send({ action: "start", hero: "dj" })).json();
    const entry = {
      action: "submit",
      id,
      name: "TAI",
      hero: "dj",
      result: { ...result, kills: 3 },
    };
    expect((await send({ ...entry, hero: "staff" })).status).toBe(409);
    expect((await send({ ...entry, hero: undefined })).status).toBe(409);
    const before = await (await GET(new Request("http://localhost/api/arcade/ranking"))).json();
    expect(qualifies(before, "dj", sales(entry.result))).toBe(true);
    expect(qualifies(before, "manager", sales(entry.result))).toBe(false);
    expect(await (await send(entry)).json()).toMatchObject({
      rank: 11,
      heroRank: 1,
    });
    expect((await send(entry)).status).toBe(409);
    const { rows, byHero } = await (await GET(new Request("http://localhost/api/arcade/ranking"))).json();
    expect(rows).toEqual(before.rows);
    expect(byHero.manager).toHaveLength(10);
    expect(byHero.staff).toEqual([]);
    expect(byHero.dj).toEqual([{ name: "TAI", hero: "dj", score: 1800 }]);
  } finally {
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
it("tracks overtime separately and requires elapsed time and the same hero", async () => {
  vi.stubEnv("VERCEL", "");
  vi.resetModules();
  vi.useFakeTimers();
  try {
    const { GET, POST } = await import("./route");
    const send = (body: unknown) =>
      POST(
        new Request("http://localhost/api/arcade/ranking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
      );
    const { id } = await (await send({ action: "start", hero: "dj" })).json();
    const entry = {
      action: "submit",
      id,
      hero: "dj",
      name: "TAI",
      result: { ...result, seconds: 600, win: true },
    };
    const ot = {
      ...entry,
      overtime: true,
      result: { seconds: 67, win: false },
    };
    expect((await send(ot)).status).toBe(409);
    vi.advanceTimersByTime(667000);
    expect((await send(entry)).status).toBe(200);
    expect((await send({ ...ot, hero: "staff" })).status).toBe(409);
    expect(
      (await send({ ...ot, result: { seconds: 0, win: false } })).status,
    ).toBe(400);
    expect((await send(ot)).status).toBe(200);
    expect((await send(ot)).status).toBe(409);
    const boards = await (await GET(new Request("http://localhost/api/arcade/ranking"))).json();
    expect(boards.overtime).toEqual([{ name: "TAI", hero: "dj", score: 67 }]);
    expect(boards.rows).toEqual(boards.byHero.dj);
    expect(boards.rows[0].score).toBe(52800);
  } finally {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});

it("bounds bonus KOs per combo and accepts old results", () => {
  const run = { ...result, kills: 225, peak: 100, seconds: 30 };
  expect(valid(run)).toBe(true);
  expect(valid({ ...run, cleanKOs: 52 })).toBe(true);
  expect(sales({ ...run, cleanKOs: 52 })).toBe(sales(run) + 5200);
  for (const cleanKOs of [-1, 1.5, 53, NaN])
    expect(valid({ ...run, cleanKOs })).toBe(false);
  expect(valid({ ...run, peak: 74, cleanKOs: 1 })).toBe(false);
});

it("scores mic grazes and rejects impossible counts", () => {
  expect(valid({ ...result, grazes: 1 })).toBe(true);
  expect(sales({ ...result, grazes: 1 })).toBe(sales(result) + 1000);
  for (const grazes of [-1, 0.5, 5, Infinity])
    expect(valid({ ...result, grazes })).toBe(false);
});

it("binds tickets, overall and character ranks to a released stage", async () => {
  vi.stubEnv("VERCEL", "");
  try {
    const { POST, GET } = await import("./route");
    const url = "http://localhost/api/arcade/ranking";
    const read = (stage: string) => GET(new Request(url + "?stage=" + stage));
    const send = (data: object) => POST(new Request(url, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hero: "asa", ...data }),
    }));
    const before = await (await read("bar")).json();
    expect((await read("tour")).status).toBe(400);
    expect((await send({ action: "start", stage: "river" })).status).toBe(400);
    for (const stage of ["street", "club"]) {
      const { id } = await (await send({ action: "start", stage })).json();
      const name = stage === "street" ? "IZK" : "KAR";
      const entry = { id, action: "submit", name, result };
      expect((await send(entry)).status).toBe(409);
      expect((await send({ ...entry, stage, overtime: true })).status).toBe(400);
      expect(await (await send({ ...entry, stage })).json()).toMatchObject({ rank: 1, heroRank: 1 });
    }
    for (const stage of ["street", "club"]) {
      const board = await (await read(stage)).json();
      expect(board.rows).toEqual([{ hero: "asa", name: stage === "street" ? "IZK" : "KAR", score: sales(result) }]);
      expect(board.byHero.asa).toEqual(board.rows);
      expect(board.byHero.kawa).toEqual([]);
    }
    expect(await (await read("bar")).json()).toEqual(before);
  } finally {
    vi.unstubAllEnvs();
  }
});

it("checks tier counts and includes VIP and all bonuses on both boards", async () => {
  vi.stubEnv("VERCEL", "");
  vi.useFakeTimers();
  try {
    const { newBonuses } = await import("@/lib/arcadeBonus");
    const { POST } = await import("./route");
    const send = (data: unknown) =>
      POST(
        new Request("http://localhost/api/arcade/ranking", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(data),
        }),
      );
    const { id } = await (
      await send({ action: "start", hero: "manager" })
    ).json();
    vi.advanceTimersByTime(100000);
    const bonuses = newBonuses();
    bonuses.vip = 1;
    bonuses.clean[0] = 1;
    bonuses.graze[0] = 1;
    bonuses.shot[1] = 1;
    bonuses.lucky[1] = 1;
    bonuses.regular[1] = 1;
    bonuses.boss[2] = 1;
    const run = {
      kills: 100,
      peak: 75,
      seconds: 100,
      cleanKOs: 1,
      grazes: 2,
      bonuses,
      win: false,
    };
    expect(valid(run, "club")).toBe(false);
    const entry = {
      action: "submit",
      name: "SCO",
      id,
      hero: "manager",
      result: run,
    };
    for (const changes of [
      { vip: 4 },
      { boss: [2, 0, 0, 0] },
      { clean: [0, 0, 0, 0, 1] },
      { shot: [0, 0, 0, 0, 1] },
      { regular: [-1, 0, 0, 0] },
      { lucky: [0, 0, 50] },
      { lucky: [] },
    ]) {
      expect(
        (
          await send({
            ...entry,
            result: { ...run, bonuses: { ...bonuses, ...changes } },
          })
        ).status,
      ).toBe(400);
    }
    expect(sales(run)).toBe(159600);
    const response = await send(entry);
    expect(response.status).toBe(200);
    const board = await response.json();
    for (const rows of [board.rows, board.heroRows])
      expect(rows).toContainEqual({
        name: "SCO",
        hero: "manager",
        score: sales(run),
      });
  } finally {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
