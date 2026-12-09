"use client";
import { useEffect, useRef, useState } from "react";

type Turn = { role: "user" | "assistant"; content: string; sources?: string[] };
const STARTERS = ["How long do I have to file a complaint?", "What does the advocate cost?", "What happens after I send my case?"];

/** A small chat panel: "Ask Claimatic". Answers come from the Pinecone Assistant through /api/assistant. */
export default function AskClaimatic() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const fab = useRef<HTMLButtonElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [turns, busy, open]);
  // Opening the panel moves focus into it, so keyboard and screen-reader users land where they can type.
  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  function close() {
    setOpen(false);
    fab.current?.focus();
  }

  async function ask(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    const next: Turn[] = [...turns, { role: "user", content: question }];
    setTurns(next);
    setText("");
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })) }) });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.reply) setTurns([...next, { role: "assistant", content: d.reply, sources: d.sources }]);
      else setError(d.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("Network problem. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div className="ask">
      {open && (
        <section id="ask-panel" className="ask-panel" aria-label="Ask Claimatic" onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
          <header className="ask-head">
            <strong>Ask Claimatic</strong>
            <button type="button" className="ask-x" aria-label="Close Ask Claimatic" onClick={close}>×</button>
          </header>
          <div className="ask-body" role="log" aria-live="polite">
            {turns.length === 0 && (
              <div>
                <p className="ask-hi">Ask about the Consumer Protection Act, how Claimatic works, deadlines or fees.</p>
                <div className="ask-starters">{STARTERS.map((s) => <button key={s} type="button" onClick={() => ask(s)}>{s}</button>)}</div>
              </div>
            )}
            {turns.map((t, i) => (
              <div key={i} className={`ask-msg ${t.role}`}>
                <p>{t.content}</p>
                {t.sources && t.sources.length > 0 && <p className="ask-src">From: {t.sources.join(", ")}</p>}
              </div>
            ))}
            {busy && <p className="ask-msg assistant" role="status">Thinking…</p>}
            {error && <p className="ask-err" role="alert">{error}</p>}
            <div ref={end} />
          </div>
          <form className="ask-form" onSubmit={(e) => { e.preventDefault(); void ask(text); }}>
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your question" maxLength={1500} aria-label="Your question" />
            <button type="submit" className="primary" disabled={busy || !text.trim()}>Send</button>
          </form>
          <p className="ask-fine">General information, not legal advice. Please don&apos;t type your name, address or phone number.</p>
        </section>
      )}
      <button ref={fab} type="button" className="ask-fab" aria-expanded={open} aria-controls="ask-panel" onClick={() => setOpen((o) => !o)}>{open ? "Close" : "Ask Claimatic"}</button>
    </div>
  );
}
