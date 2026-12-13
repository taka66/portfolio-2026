import { it, expect, vi, afterEach } from "vitest";
import { POST } from "@/app/api/secret-santa/route";
const room = "a".repeat(32);
const origin = "https://example.test";
async function post(op: string, n: number, data = {}, source = origin) {
  const body = JSON.stringify({
    op,
    room,
    token: String(n).repeat(64),
    ...data,
  });
  const response = await POST(
    new Request(origin + "/api/secret-santa", {
      method: "POST",
      headers: {
        origin: source,
        host: "example.test",
        "content-type": "application/json",
      },
      body,
    }),
  );
  expect(response.headers.get("Cache-Control")).toContain("no-store");
  return response.json();
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("rejects cross-origin calls and fails closed in production without keys", async () => {
  vi.stubEnv("SANTA_KEY", "");
  expect(await post("view", 0, {}, "https://elsewhere.test")).toEqual({
    error: "denied",
  });
  expect(await post("view", 0)).toEqual({ error: "config" });
});
it("encrypts records and handles conflicting joins through an emulated Redis REST interface", async () => {
  vi.stubEnv("SANTA_KEY", "f".repeat(64));
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.test");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test");
  let record = "",
    conflicts = 0;
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    const a = JSON.parse(String(init.body));
    if (a[0] === "GET") return Response.json({ result: record || null });
    if (a[3].includes("limit")) return Response.json({ result: 1 });
    if (a[4] !== record) {
      conflicts++;
      return Response.json({ result: 0 });
    }
    record = a[5];
    return Response.json({ result: 1 });
  });
  await post("create", 1, {
    name: "SantaClaus",
    avatar: "real-pigeon",
    title: "",
    budget: "",
    note: "",
    date: "",
  });
  await Promise.all([
    post("join", 2, { name: "B" }),
    post("join", 3, { name: "C" }),
  ]);
  expect((await post("view", 2, { realAvatars: true })).people[0].avatar).toBe(
    "real-pigeon",
  );
  expect((await post("view", 2)).people[0].avatar).toBe("pigeon");
  expect(conflicts).toBeGreaterThan(0);
  expect(record).not.toContain("SantaClaus");
  expect((await post("view", 1)).people).toHaveLength(3);
  expect((await post("draw", 1, { revision: 3 })).drawn).toBe(true);
  const names = await Promise.all(
    [1, 2, 3].map(async (n) => (await post("reveal", n)).recipient),
  );
  expect(names.sort()).toEqual(["B", "C", "SantaClaus"]);
  record = (record[0] === "A" ? "B" : "A") + record.slice(1);
  expect((await post("view", 1)).error).toBe("unavailable");
});
