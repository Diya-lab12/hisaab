/** Why a notice comes first: two figures from public sources, told as a short passage rather than a strip of numbers. The numbers are rounded. */
export default function StatsBand() {
  return (
    <section className="why" aria-labelledby="why-h">
      <h2 id="why-h">Why start with a legal notice</h2>
      <div className="why-body">
        <p className="why-lead">
          Consumer complaints are common, and the commissions that hear them are slow.{" "}
          <strong>13.4 lakh</strong> complaints reached the National Consumer Helpline in 2024, about 2.5 every minute. In the consumer
          commissions, <strong>1 in 3</strong> cases has waited more than three years.
        </p>
        <p>A signed legal notice is the formal first step. It tells the company what went wrong, what you want, and by when.</p>
        <p className="why-src">
          Sources: Ministry of Consumer Affairs reply in Parliament (2025), rounded; India Justice Report, Consumer Justice Report 2026, as reported by{" "}
          <a href="https://www.theweek.in/news/india/2026/03/18/vacancies-backlog-choke-consumer-courts-1-in-3-cases-pending-over-three-years-ijr-report.amp.html" target="_blank" rel="noreferrer">The Week<span className="sr-only"> (opens in a new tab)</span></a>.
        </p>
      </div>
    </section>
  );
}
