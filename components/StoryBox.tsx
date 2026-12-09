"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ADVOCATE } from "@/lib/advocate";
import { STARTERS } from "@/lib/facts";
import { ISSUES } from "@/lib/issues";
import IssueIcon from "./IssueIcon";

export const STORY_KEY = "claimatic-story";

/** The home page's one box: the person writes what happened, in any language, and the check starts. */
export default function StoryBox() {
  const router = useRouter();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [story, setStory] = useState("");
  const [error, setError] = useState<string | null>(null);

  // A shortcut fills the box with a starter sentence. It replaces another starter, but never the person's own words.
  const starters = Object.values(STARTERS) as string[];
  function start(id: keyof typeof STARTERS) {
    const next = STARTERS[id];
    setStory((cur) => (!cur.trim() || starters.includes(cur) ? next : cur));
    setError(null);
    const el = ref.current;
    if (el) {
      el.focus();
      requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length));
    }
  }

  function go(e: React.FormEvent) {
    e.preventDefault();
    if (story.trim().length < 15) {
      setError("Tell us a little more: what you bought, what went wrong, and what the company said.");
      ref.current?.focus();
      return;
    }
    try {
      sessionStorage.setItem(STORY_KEY, story.trim());
    } catch {
      /* the check still works from the next page if storage is blocked, the person just retypes */
    }
    router.push("/new");
  }

  return (
    <form className="story-box" onSubmit={go} noValidate>
      <label htmlFor="home-story" className="story-label">Tell us what happened</label>
      <textarea
        id="home-story"
        ref={ref}
        value={story}
        rows={5}
        onChange={(e) => { setStory(e.target.value); setError(null); }}
        placeholder="For example: I returned a pair of shoes to a shop on 10 September. They promised a refund of ₹2,499 in 7 days, but nothing has come."
        aria-invalid={Boolean(error)}
        aria-describedby="home-story-msg"
      />
      <p id="home-story-msg" className={error ? "msg error" : "fine"} role={error ? "alert" : undefined}>{error ?? "Write it in any language: English, Hindi, Kannada or a mix. Don't include your name or address yet."}</p>
      <div className="story-actions">
        <button type="submit" className="cta">Check my case</button>
        <Link href="/examples" className="link">or see an example</Link>
      </div>
      <div className="starters" role="group" aria-labelledby="starters-h">
        <p id="starters-h" className="starters-h">Not sure how to begin? Start from a common problem:</p>
        <ul>
          {ISSUES.map((i) => (
            <li key={i.id}>
              <button type="button" className="starter" onClick={() => start(i.id)}>
                <IssueIcon id={i.id} size={18} />
                {i.situation.replace(/\.$/, "")}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <ul className="proof" aria-label="Why you can trust the check">
        <li><strong>Verified sections only.</strong> We cite only sections that exist in the Act, checked one by one.</li>
        <li><strong>Real decisions, including losses.</strong> You see what happened in similar cases, good and bad.</li>
        <li><strong>Signed by a named advocate.</strong> {ADVOCATE.name}, Enrolment No. {ADVOCATE.enrolment}.</li>
      </ul>
    </form>
  );
}

export { STARTERS };
