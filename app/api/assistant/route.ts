import { json, limited, str } from "@/lib/server/http";
import { bumpCounter } from "@/lib/server/store";

/**
 * "Ask Claimatic": a chat assistant answered from the documents uploaded to a Pinecone Assistant
 * (the Claimatic guide and the Consumer Protection Act, 2019). The Pinecone key stays on the server.
 * Settings (server only): PINECONE_API_KEY, PINECONE_ASSISTANT_NAME, and optionally PINECONE_ASSISTANT_HOST
 * (the "Host" shown on the assistant's page in Pinecone) and PINECONE_API_VERSION.
 */
export const maxDuration = 30;

type Msg = { role: "user" | "assistant"; content: string };

async function tooMany(req: Request): Promise<boolean> {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  try {
    const n = await bumpCounter(`claimatic:rl:assistant:${ip}`, 3600);
    if (n !== null) return n > 40;
  } catch {
    /* fall through to the in-memory count */
  }
  return limited(req, "assistant", 40, 60 * 60 * 1000);
}

/** Reads the answer from either response shape Pinecone uses (chat, or the OpenAI-style chat completions). */
function readReply(d: unknown): { reply: string; sources: string[] } {
  const o = (d ?? {}) as Record<string, unknown>;
  const msg = (o.message as { content?: string } | undefined)?.content ?? (o.choices as { message?: { content?: string } }[] | undefined)?.[0]?.message?.content ?? "";
  const names = new Set<string>();
  const cites = (o.citations as { references?: { file?: { name?: string } }[] }[] | undefined) ?? [];
  for (const c of cites) for (const r of c.references ?? []) if (r.file?.name) names.add(r.file.name);
  return { reply: String(msg).trim(), sources: [...names].slice(0, 4) };
}

export async function POST(req: Request) {
  if (await tooMany(req)) return json({ error: "Too many questions from this connection. Please try again later." }, 429);
  const body = (await req.json().catch(() => ({}))) as { messages?: unknown };
  const raw = Array.isArray(body.messages) ? body.messages : [];
  const messages: Msg[] = raw
    .map((m) => ({ role: (m as Msg)?.role === "assistant" ? "assistant" : "user", content: str((m as Msg)?.content, 1500).trim() }) as Msg)
    .filter((m) => m.content)
    .slice(-8);
  if (!messages.length || messages[messages.length - 1].role !== "user") return json({ error: "Please type a question." }, 400);

  const key = process.env.PINECONE_API_KEY;
  const name = process.env.PINECONE_ASSISTANT_NAME;
  if (!key || !name) {
    console.error("Assistant: PINECONE_API_KEY or PINECONE_ASSISTANT_NAME is missing");
    return json({ error: "The assistant isn't switched on yet. Please use the Contact page." }, 503);
  }
  const host = (process.env.PINECONE_ASSISTANT_HOST || "https://prod-1-data.ke.pinecone.io").replace(/\/$/, "");
  try {
    const res = await fetch(`${host}/assistant/chat/${encodeURIComponent(name)}`, {
      method: "POST",
      headers: { "Api-Key": key, "Content-Type": "application/json", "X-Pinecone-Api-Version": process.env.PINECONE_API_VERSION || "2025-10" },
      body: JSON.stringify({ messages, stream: false }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) {
      console.error(`Assistant: Pinecone answered with status ${res.status}`);
      return json({ error: "The assistant couldn't answer just now. Please try again in a moment." }, 502);
    }
    const { reply, sources } = readReply(await res.json().catch(() => null));
    if (!reply) return json({ error: "The assistant didn't return an answer. Please try again." }, 502);
    return json({ reply, sources });
  } catch {
    console.error("Assistant: could not reach Pinecone");
    return json({ error: "The assistant couldn't be reached. Please try again in a moment." }, 502);
  }
}
