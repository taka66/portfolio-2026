import { character } from "@/lib/santa/avatars";
import { check, Fault } from "@/lib/santa/game";
import { execute } from "@/lib/santa/store";
export const runtime = "nodejs";
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    check(
      origin &&
        new URL(origin).host === request.headers.get("host") &&
        (!process.env.VERCEL || origin.startsWith("https://")),
      "denied",
    );
    check(
      request.headers.get("content-type")?.split(";")[0] === "application/json",
    );
    const reader = request.body?.getReader();
    check(reader);
    let body = "";
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      body += decoder.decode(value, { stream: true });
      if (body.length > 16384) {
        await reader.cancel();
        throw new Fault("invalid");
      }
    }
    let input;
    try {
      input = JSON.parse(body + decoder.decode());
    } catch {
      throw new Fault("invalid");
    }
    check(input && typeof input === "object");
    check(input.op === "ice" || body.length <= 4096);
    const view = await execute(
      input,
      request.headers.get("x-vercel-forwarded-for") ?? "local",
    );
    // Older open tabs index the illustration palette by ID directly.
    if (input.realAvatars !== true) {
      return Response.json(
        {
          ...view,
          people: view.people.map((person) => ({
            ...person,
            avatar: person.avatar && character(person.avatar),
          })),
        },
        { headers },
      );
    }
    return Response.json(view, { headers });
  } catch (e) {
    const error = e instanceof Fault ? e.message : "unavailable";
    const status =
      error === "limit"
        ? 429
        : ["config", "unavailable"].includes(error)
          ? 503
          : error === "denied"
            ? 403
            : 400;
    return Response.json({ error }, { status, headers });
  }
}
