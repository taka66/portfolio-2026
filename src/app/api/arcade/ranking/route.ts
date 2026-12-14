import { randomBytes, createHash } from "node:crypto";
import { sales, valid, position, type Row } from "@/lib/sales";
const base = "arcade:{bar-v1}:";
const board = base + "top";
const local = process.env.NODE_ENV !== "production" && !process.env.VERCEL;
const cache = new Map<string, number>();
let rows: Row[] = [];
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
export async function GET() {
  try {
    return reply({
      rows: local ? rows : JSON.parse((await redis("GET", board)) || "[]"),
    });
  } catch {
    return reply({}, 503);
  }
}
// Check elapsed time, consume the run and insert under one Redis lock.
const insert = `
local started=redis.call('GET',KEYS[1])
if not started or tonumber(started)>tonumber(ARGV[1]) then return '' end
local list=cjson.decode(redis.call('GET',KEYS[2]) or '[]')
local item=cjson.decode(ARGV[2])
local i=1
while list[i] and list[i].score>=item.score do i=i+1 end
table.insert(list,i,item)
list[11]=nil
redis.call('SET',KEYS[2],cjson.encode(list))
redis.call('DEL',KEYS[1])
return cjson.encode({rows=list,rank=i})
`;
export async function POST(req: Request) {
  if (
    req.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    Number(req.headers.get("content-length")) > 1024
  )
    return reply({}, 400);
  const body = await req.json().catch(() => null);
  const now = Date.now();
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
        for (const [k, v] of cache) if (v < now - 7200000) cache.delete(k);
        cache.set(base + id, now);
      } else {
        const ok = await redis(
          "EVAL",
          "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],90) end; if n>20 then return 0 end; redis.call('SET',KEYS[2],ARGV[1],'EX',7200); return 1",
          "2",
          key,
          base + id,
          String(now),
        );
        if (!ok) return reply({}, 429);
      }
      return reply({ id });
    }
    if (
      body?.action !== "submit" ||
      typeof body.id !== "string" ||
      !/^[a-f0-9]{48}$/.test(body.id) ||
      typeof body.name !== "string" ||
      !/^[A-Z0-9]{3}$/.test(body.name) ||
      !valid(body.result)
    )
      return reply({}, 400);
    const item = { name: body.name, score: sales(body.result) },
      key = base + body.id,
      latest = now - body.result.seconds * 1000 + 1000;
    if (local) {
      const start = cache.get(key);
      if (start === undefined || start > latest || now - start >= 7200000)
        return reply({}, 409);
      cache.delete(key);
      const index = position(rows, item.score);
      rows.splice(index, 0, item);
      rows = rows.slice(0, 10);
      return reply({ rows, rank: index + 1 });
    }
    const data = await redis(
      "EVAL",
      insert,
      "2",
      key,
      board,
      String(latest),
      JSON.stringify(item),
    );
    return data ? reply(JSON.parse(data)) : reply({}, 409);
  } catch {
    return reply({}, 503);
  }
}
