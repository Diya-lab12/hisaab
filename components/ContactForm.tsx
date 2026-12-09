"use client";
import { useState } from "react";
import Field from "./Field";

type Result = { ok: true; acknowledged: boolean } | { ok: false; error: string; problems?: Record<string, string> };

/** The contact form: saves the message, emails the owner, and emails the sender a reply. */
export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // hidden field: only bots fill it in
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, message, website }) });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) {
        setResult({ ok: true, acknowledged: d.acknowledged !== false });
        setName("");
        setEmail("");
        setMessage("");
      } else {
        setResult({ ok: false, error: d.error ?? "Something went wrong. Nothing was sent.", problems: d.problems });
      }
    } catch {
      setResult({ ok: false, error: "Network problem. Nothing was sent. Please try again." });
    }
    setBusy(false);
  }

  const err = result && !result.ok ? result.problems ?? {} : {};
  return (
    <form onSubmit={submit} noValidate aria-labelledby="cf-h">
      <h2 id="cf-h">Send us a message</h2>
      <Field id="cf-name" label="Your name" required error={err.name}>
        {(b) => <input {...b} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={120} />}
      </Field>
      <Field id="cf-email" label="Your email" required hint="We reply here, and send a confirmation to this address." error={err.email}>
        {(b) => <input {...b} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} />}
      </Field>
      <Field id="cf-message" label="Your question" required hint="Please don't include passwords or card details." error={err.message}>
        {(b) => <textarea {...b} rows={5} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={4000} />}
      </Field>
      {/* Hidden from people, visible to bots. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
        <label>Website <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>
      <button type="submit" className="primary" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
      {result?.ok && (
        <p className="callout" role="status">
          Thanks, we got your message. {result.acknowledged ? "A confirmation is on its way to your inbox." : "We couldn't send the confirmation email, but your message is saved and we will reply."}
        </p>
      )}
      {result && !result.ok && <p className="callout warn" role="alert">{result.error}</p>}
    </form>
  );
}
