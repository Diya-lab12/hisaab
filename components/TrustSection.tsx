import Link from "next/link";
import { ADVOCATE } from "@/lib/advocate";
import { ADDONS, TIERS, rupees } from "@/lib/pricing";
import { AI_CHECK, AI_DATA } from "@/lib/aiRole";

/** Who reviews your notice, how your case is checked, and what it costs. The advocate is shown the way she appears on a notice: a signature block. */
export default function TrustSection() {
  return (
    <section aria-labelledby="trust-h" className="block trust">
      <h2 id="trust-h">Who reviews your notice, and what it costs</h2>

      <div className="trust-top">
        <article className="sig-card" aria-labelledby="sig-h">
          <h3 id="sig-h" className="sig-h">The reviewing advocate</h3>
          <p className="sig-lede">Every notice is read, signed and sent by</p>
          <div className="sig-block">
            <p className="sig-name">{ADVOCATE.name}</p>
            <p className="sig-meta">
              {ADVOCATE.title}, {ADVOCATE.council}
              <br />
              Enrolment No. {ADVOCATE.enrolment}
              <br />
              {ADVOCATE.place}
            </p>
          </div>
          <p className="sig-note">She reads your case, edits the notice if needed, signs it and sends it to the company. You can&apos;t send it yourself, so every notice that goes out has been checked by a real advocate.</p>
        </article>

        <article className="fees" aria-labelledby="fees-h">
          <h3 id="fees-h">Fees</h3>
          <p><strong>Checking your case, the draft and sending it to the advocate are free.</strong> If she can take your case, she quotes a fee for it, and you pay only then.</p>
          <table className="fee-table">
            <caption className="sr-only">Usual fee by claim size</caption>
            <thead><tr><th scope="col">Claim</th><th scope="col">Usual fee</th></tr></thead>
            <tbody>
              {TIERS.map((t) => <tr key={t.label}><td>{t.label}</td><td>{rupees(t.fee)}</td></tr>)}
            </tbody>
          </table>
          <p className="fine">The final fee can differ with your case. Optional extras: {ADDONS.map((a) => `${a.label.toLowerCase()} (about ${rupees(a.price)})`).join(", ")}.</p>
        </article>
      </div>

      <div className="checks" aria-labelledby="checks-h">
        <h3 id="checks-h">How your case is checked</h3>
        <ol className="checks-list">
          {AI_CHECK.map((x) => <li key={x}>{x}</li>)}
        </ol>
        <p className="fine">{AI_DATA}</p>
      </div>

      <p><Link href="/how-it-works" className="link">How it works, in full</Link></p>
    </section>
  );
}
