import { json, limited, str, EMAIL } from "@/lib/server/http";
import { bumpCounter } from "@/lib/server/store";
import { sendMail } from "@/lib/server/mail";
import { ADVOCATE } from "@/lib/advocate";

/**
 * Contact form. In order:
 *   1. check the message,  2. save it as a new row in Supabase (RLS on: the public key may only insert),
 *   3. email the site owner,  4. email the sender an automatic reply.
 * The row is saved first, so a message is never lost if email fails.
 * Settings (server only): SUPABASE_URL, SUPABASE_ANON_KEY (the public/publishable key), CONTACT_OWNER_EMAIL (optional),
 * and the SMTP_* email settings used everywhere else in the app.
 */
export const maxDuration = 30;

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

async function tooMany(req: Request): Promise<boolean> {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  try {
    const n = await bumpCounter(`claimatic:rl:contact:${ip}`, 3600);
    if (n !== null) return n > 6;
  } catch {
    /* fall through to the in-memory count */
  }
  return limited(req, "contact", 6, 60 * 60 * 1000);
}

export async function POST(req: Request) {
  if (await tooMany(req)) return json({ error: "Too many messages from this connection. Please try again in an hour." }, 429);
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  // Bots fill in the hidden "website" field. Pretend it worked, and do nothing.
  if (str(body.website, 200).trim()) return json({ ok: true });

  const name = oneLine(str(body.name, 120));
  const email = oneLine(str(body.email, 254));
  const message = str(body.message, 4000).trim();
  const problems: Record<string, string> = {};
  if (!name) problems.name = "Please enter your name.";
  if (!EMAIL.test(email)) problems.email = "Please enter a valid email address, so we can reply.";
  if (message.length < 5) problems.message = "Please write your question (at least a few words).";
  if (Object.keys(problems).length) return json({ error: "Please check the highlighted fields.", problems }, 400);

  const url = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const key = process.env.SUPABASE_ANON_KEY || "";
  if (!url || !key) {
    console.error("Contact form: SUPABASE_URL or SUPABASE_ANON_KEY is missing");
    return json({ error: "The contact form isn't switched on yet. Please email us instead." }, 503);
  }

  // 2. Save a new row. The public key can insert only (RLS), and "return=minimal" means it never needs to read it back.
  let saved = false;
  try {
    const res = await fetch(`${url}/rest/v1/contact_messages`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ name, email, message, source: "contact-page" }),
    });
    saved = res.ok;
    if (!res.ok) console.error(`Contact form: Supabase insert failed with status ${res.status}`);
  } catch {
    console.error("Contact form: could not reach Supabase");
  }
  if (!saved) return json({ error: "We couldn't save your message just now. Nothing was sent. Please try again, or email us." }, 502);

  // 3 and 4. Email the owner, and send the sender an automatic reply. Either can fail without losing the saved row.
  const owner = process.env.CONTACT_OWNER_EMAIL?.trim() || ADVOCATE.reviewEmail;
  let notified = false;
  let acknowledged = false;
  try {
    await sendMail({
      to: owner,
      replyTo: email,
      subject: `Claimatic contact form: ${oneLine(name).slice(0, 60)}`,
      text: `New message from the Claimatic contact form.\n\nName: ${name}\nEmail: ${email}\n\n${message}\n\n(Saved in Supabase, table contact_messages. Reply to this email to answer ${name}.)`,
    });
    notified = true;
  } catch {
    /* logged in sendMail */
  }
  try {
    await sendMail({
      to: email,
      subject: "We got your message to Claimatic",
      text: `Hi ${name},\n\nThanks for writing to Claimatic. We received your message and will reply as soon as we can.\n\nYour message:\n"${message}"\n\nThis is an automatic reply, so there is no need to answer it. Please don't send passwords or card details by email.\n\nClaimatic\nclaimatic.vercel.app`,
    });
    acknowledged = true;
  } catch {
    /* logged in sendMail */
  }
  return json({ ok: true, saved: true, notified, acknowledged });
}
