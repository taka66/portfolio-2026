import { randomBytes, createHash } from "node:crypto";
import {
  sales,
  valid,
  position,
  isHero,
  isReleasedStage,
  type ReleasedStage,
  heroes,
  type Hero,
  type Boards,
  type Row,
} from "@/lib/sales";
const base = "arcade:{bar-v1}:";
function keys(stage: ReleasedStage) {
  // Preserve existing bar scores and tickets, and keep all Lua keys in one slot.
  const prefix = stage === "bar" ? base : base + stage + ":";
  const board = prefix + "top";
  return { prefix, board, otBoard: board + ":overtime", heroKey: (hero: Hero) => board + ":" + hero };
}
const local = process.env.NODE_ENV !== "production" && !process.env.VERCEL;
const cache = new Map<string, { time: number; hero?: Hero }>();
const memory = new Map<ReleasedStage, Boards>();
function localBoards(stage: ReleasedStage) {
  let boards = memory.get(stage);
  if (!boards) {
    boards = {
      overtime: [],
      rows: [],
      byHero: { manager: [], staff: [], dj: [], kawa: [], asa: [], ten: [], fuji: [], kai: [], tomo: [], ping: [], mura: [], nana: [], rio: [], chi: [], naoto: [] },
    };
    memory.set(stage, boards);
  }
  return boards;
}
function place(rows: Row[], item: Row) {
  const index = position(rows, item.score);
  rows.splice(index, 0, item);
  if (rows.length > 10) rows.pop();
  return index + 1;
}

async function redis(...args: string[]) {
  const url = process.env.UPSTASH_REDIS_REST_URL,
    token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url?.startsWith("https://") || !token) throw Error();
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(4000),
  });
  const data = await res.json();
  if (!res.ok || data.error) throw Error();
  return data.result;
}
function reply(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
export async function GET(req: Request) {
  const stage = new URL(req.url).searchParams.get("stage") ?? "bar";
  if (!isReleasedStage(stage)) return reply({}, 400);
  const { board, otBoard, heroKey } = keys(stage);
  try {
    if (local) return reply(localBoards(stage));
    const [all, extra, ...individual] = await redis(
      "MGET",
      board,
      otBoard,
      ...heroes.map(heroKey),
    );
    return reply({
      overtime: JSON.parse(extra || "[]"),
      rows: JSON.parse(all || "[]"),
      byHero: Object.fromEntries(
        heroes.map((hero, i) => [hero, JSON.parse(individual[i] || "[]")]),
      ),
    });
  } catch {
    return reply({}, 503);
  }
}
// Legacy tickets contain only a timestamp and qualify for the global board only.
const insert = `
local started=redis.call('GET',KEYS[1])
if not started then return '' end
local stamp,hero=string.match(started,'^(%d+):?(%a*)$')
if not stamp or tonumber(stamp)>tonumber(ARGV[1]) or hero~=ARGV[3] then return '' end
local item=cjson.decode(ARGV[2])
local function place(key)
 local list=cjson.decode(redis.call('GET',key) or '[]')
 local i=1
 while list[i] and list[i].score>=item.score do i=i+1 end
 table.insert(list,i,item)
 list[11]=nil
 return list,i
end
local rows,rank=place(KEYS[2])
local result={rows=rows,rank=rank}
if hero~='' and KEYS[2]~=KEYS[3] then
 result.heroRows,result.heroRank=place(KEYS[3])
 redis.call('MSET',KEYS[2],cjson.encode(rows),KEYS[3],cjson.encode(result.heroRows))
else
 redis.call('SET',KEYS[2],cjson.encode(rows))
end
redis.call('DEL',KEYS[1])
return cjson.encode(result)
`;
export async function POST(req: Request) {
  if (
    req.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    Number(req.headers.get("content-length")) > 1024
  )
    return reply({}, 400);
  const body = await req.json().catch(() => null);
  const stage: unknown = body?.stage === undefined ? "bar" : body.stage;
  if (!isReleasedStage(stage) || (body?.overtime && stage !== "bar")) return reply({}, 400);
  const { prefix, board, otBoard, heroKey } = keys(stage);
  const now = Date.now();
  const hero: unknown = body?.hero;
  if (hero !== undefined && !isHero(hero)) return reply({}, 400);
  try {
    if (body?.action === "start") {
      const id = randomBytes(24).toString("hex");
      const ip =
        req.headers.get("x-vercel-forwarded-for") ||
        req.headers.get("x-forwarded-for") ||
        "local";
      const key =
        base +
        "rate:" +
        createHash("sha256").update(ip).digest("hex") +
        ":" +
        Math.floor(now / 60000);
      if (local) {
        for (const [k, v] of cache) if (v.time < now - 7200000) cache.delete(k);
        cache.set(prefix + id, { time: now, hero });
        if (hero && stage === "bar") cache.set(prefix + "ot:" + id, { time: now, hero });
      } else {
        const ok = await redis(
          "EVAL",
          "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],90) end; if n>20 then return 0 end; redis.call('SET',KEYS[2],ARGV[1],'EX',7200); if ARGV[2]=='1' then redis.call('SET',KEYS[3],ARGV[1],'EX',7200) end; return 1",
          "3",
          key,
          prefix + id,
          prefix + "ot:" + id,
          hero ? now + ":" + hero : String(now),
          hero && stage === "bar" ? "1" : "0",
        );
        if (!ok) return reply({}, 429);
      }
      return reply({ id });
    }
    // A single start allows one sales entry and one independent overtime entry.
    const extra = body?.overtime === true;
    const seconds = body?.result?.seconds;
    if (
      body?.action !== "submit" ||
      typeof body.id !== "string" ||
      !/^[a-f0-9]{48}$/.test(body.id) ||
      typeof body.name !== "string" ||
      !/^[A-Z0-9]{3}$/.test(body.name) ||
      (extra
        ? !hero ||
          !Number.isSafeInteger(seconds) ||
          seconds < 1 ||
          seconds >= 6600 ||
          body.result.win !== false
        : !valid(body.result, stage))
    )
      return reply({}, 400);
    const item = {
        hero,
        name: body.name,
        score: extra ? seconds : sales(body.result),
      },
      key = prefix + (extra ? "ot:" : "") + body.id,
      latest = now - (seconds + (extra ? 600 : 0)) * 1000 + 1000;
    if (local) {
      const start = cache.get(key);
      if (
        !start ||
        start.hero !== hero ||
        start.time > latest ||
        now - start.time >= 7200000
      )
        return reply({}, 409);
      cache.delete(key);
      const boards = localBoards(stage);
      const overtime = boards.overtime ??= [];
      if (extra) return reply({ rank: place(overtime, item), rows: overtime });
      const rank = place(boards.rows, item);
      if (!hero) return reply({ rows: boards.rows, rank });
      const heroRows = boards.byHero[hero];
      return reply({
        rows: boards.rows,
        rank,
        heroRows,
        heroRank: place(heroRows, item),
      });
    }
    const data = await redis(
      "EVAL",
      insert,
      "3",
      key,
      extra ? otBoard : board,
      extra ? otBoard : hero ? heroKey(hero) : board,
      String(latest),
      JSON.stringify(item),
      hero ?? "",
    );
    return data ? reply(JSON.parse(data)) : reply({}, 409);
  } catch {
    return reply({}, 503);
  }
}
