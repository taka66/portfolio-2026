import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  createHash,
} from "node:crypto";
import { check, transition, type Game } from "./game";

// The development fallback is process-local. Production must never silently lose draws.
const local =
  process.env.NODE_ENV === "development" &&
  !process.env.VERCEL &&
  !process.env.UPSTASH_REDIS_REST_URL;
const state = globalThis as typeof globalThis & {
  santaDev?: Map<string, string>;
};
const memory = local ? (state.santaDev ??= new Map()) : null;
async function redis(...command: string[]) {
  const url = process.env.UPSTASH_REDIS_REST_URL,
    token = process.env.UPSTASH_REDIS_REST_TOKEN;
  check(url?.startsWith("https://") && token, "config");
  const response = await fetch(url!, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  const data = await response.json();
  check(response.ok && !data.error, "unavailable");
  return data.result;
}
function key() {
  const value = process.env.SANTA_KEY;
  check(value && /^[a-f0-9]{64}$/i.test(value), "config");
  return Buffer.from(value, "hex");
}
function seal(id: string, game: Game | Signal) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", key(), iv);
  cipher.setAAD(Buffer.from(id));
  return Buffer.concat([
    iv,
    cipher.update(JSON.stringify(game)),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString("base64url");
}
function open<T = Game>(id: string, data: string): T {
  const bytes = Buffer.from(data, "base64url"),
    cipher = createDecipheriv("aes-256-gcm", key(), bytes.subarray(0, 12));
  cipher.setAAD(Buffer.from(id));
  cipher.setAuthTag(bytes.subarray(-16));
  return JSON.parse(
    Buffer.concat([
      cipher.update(bytes.subarray(12, -16)),
      cipher.final(),
    ]).toString(),
  );
}
const commit = `
local old=redis.call('GET',KEYS[1]) or ''
if old~=ARGV[1] then return 0 end
redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[3])
return 1`;
const limit = `
local n=redis.call('INCR',KEYS[1])
if n==1 then redis.call('EXPIRE',KEYS[1],60) end
return n`;
type Signal = { nonce: string; sdp: string; expires: number };
// Independent expiring mailboxes. Never write signaling data into a draw.
async function rendezvous(
  id: string,
  game: Game | null,
  input: Record<string, unknown>,
) {
  const { view } = transition(game, { op: "view", token: input.token });
  const { me, people } = view;
  const { opponent, sdp, nonce } = input;
  check(
    me &&
      typeof opponent === "string" &&
      opponent !== me &&
      people.some((p) => p.id === opponent),
    "denied",
  );
  const prefix = id + ":ice:";
  const out = prefix + me + ":" + opponent,
    incoming = prefix + opponent + ":" + me;
  if (sdp !== undefined) {
    check(
      typeof sdp === "string" &&
        sdp.length <= 12000 &&
        /^v=0\r?\n/.test(sdp) &&
        !/^m=(?!application )/m.test(sdp) &&
        /^m=application /m.test(sdp),
    );
    check(typeof nonce === "string" && /^[a-f0-9]{32}$/.test(nonce));
    const value = { sdp, nonce, expires: Date.now() + 60000 };
    if (memory) {
      const data = JSON.stringify(value);
      memory.set(out, data);
      setTimeout(() => {
        if (memory.get(out) === data) memory.delete(out);
      }, 60000).unref();
    } else await redis("SET", out, seal(out, value), "EX", "60");
  }
  const raw = memory ? memory.get(incoming) : await redis("GET", incoming);
  const signal: Signal | undefined = raw
    ? memory
      ? JSON.parse(raw)
      : open<Signal>(incoming, raw)
    : undefined;
  return {
    ...view,
    signal: signal && signal.expires > Date.now() ? signal : undefined,
  };
}
export async function execute(input: Record<string, unknown>, ip: string) {
  const { room, op } = input;
  check(typeof room === "string" && /^[0-9a-f]{32}$/.test(room));
  const id = "santa:v1:" + room;
  if (!memory) {
    key();
    const bucket = createHash("sha256").update(ip).digest("hex");
    const creating = op === "create";
    check(
      (await redis(
        "EVAL",
        limit,
        "1",
        "santa:limit:" + bucket + ":" + Number(creating),
      )) <= (creating ? 10 : 240),
      "limit",
    );
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    const raw: string | null = memory
      ? (memory.get(id) ?? null)
      : await redis("GET", id);
    const old = raw ? (memory ? JSON.parse(raw) : open(id, raw)) : null;
    if (op === "ice") return rendezvous(id, old, input);
    const { game, view, changed } = transition(old, input);
    if (!changed) return view;
    if (memory) {
      memory.set(id, JSON.stringify(game));
      return view;
    }
    const ttl = Math.ceil((game.expires - Date.now()) / 1000);
    if (
      (await redis(
        "EVAL",
        commit,
        "1",
        id,
        raw ?? "",
        seal(id, game),
        String(ttl),
      )) === 1
    )
      return view;
  }
  check(false, "conflict");
}
