import { cn } from "@/lib/utils";
import { StatusChip } from "@/components/site/StatusChip";
import type { CheckStatus } from "@/lib/check-data";

const findings: {
  title: string;
  status?: CheckStatus;
  body: string;
  action?: boolean;
}[] = [
  {
    title: "Shadow AI",
    status: "Confirmed",
    body: "14 unsanctioned AI tools reported across 3 business units, including 2 with access to customer PII.",
  },
  {
    title: "Third-party & model risk",
    status: "Inferred",
    body: "Vendor contracts for 6 of 11 AI-enabled SaaS tools lack data-retention and model-training clauses.",
  },
  {
    title: "Data leakage paths",
    status: "Inferred",
    body: "Code and customer records likely reaching external LLMs through browser extensions, based on questionnaire answers and security review notes.",
  },
  {
    title: "Governance gaps",
    status: "Unknown",
    body: "No inventory of AI models in production; ownership unclear for 2 customer-facing pilots.",
  },
  {
    title: "Board-ready next steps",
    body: "3 priority actions sequenced by risk reduction — full detail in the Briefing readout.",
    action: true,
  },
];

export function BriefingDeliverable() {
  return (
    <section id="exposure-map" className="scroll-mt-24 border-y border-border bg-secondary py-16 lg:py-20">
      <div className="section-shell">
        <h2 className="text-3xl font-bold sm:text-4xl">What you walk away with</h2>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Every Readiness Briefing ends with a one-page AI exposure map — what we confirmed,
          what&rsquo;s inferred, and what we still don&rsquo;t know. I build it from your AI/SaaS
          inventory — your answers and documents, not technical testing. Below is an illustrative
          example, not a real client.
        </p>

        <figure className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-lg border border-navy/15 bg-navy text-navy-foreground shadow-xl shadow-navy/15">
          <div className="h-1 w-full bg-gold" aria-hidden="true" />

          <figcaption className="border-b border-white/10 px-6 py-5 lg:px-8">
            <span className="inline-block rounded-sm bg-gold/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
              Illustrative example
            </span>
            <h3 className="mt-3 text-lg font-semibold">AI exposure map</h3>
          </figcaption>

          <ol>
            {findings.map((finding, index) => (
              <li
                key={finding.title}
                className={cn(
                  "border-b border-white/10 px-6 py-5 last:border-b-0 lg:px-8",
                  finding.action && "border-l-2 border-l-gold bg-gold/5",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="flex items-baseline gap-2 text-sm font-semibold lg:text-base">
                    <span className="text-[11px] font-semibold tracking-[0.16em] text-gold">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {finding.title}
                  </h4>
                  {finding.status ? <StatusChip status={finding.status} onDark /> : null}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-navy-foreground/75">
                  {finding.body}
                </p>
              </li>
            ))}
          </ol>
        </figure>

        <p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">Honesty, not false precision.</span>{" "}
          Confirmed = shown evidence. Inferred = believed, not shown. Unknown = nobody could
          say.
        </p>
        <p className="mt-4 text-center text-sm">
          <a
            href="/services#readiness-briefing"
            className="font-medium text-gold underline-offset-2 hover:underline"
          >
            This map is the deliverable of the AI Governance Readiness Briefing &rarr;
          </a>
        </p>

        <div className="mx-auto mt-10 max-w-3xl rounded-lg border border-border border-l-2 border-l-gold bg-card p-6 lg:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">
            Real briefing result
          </p>
          <h3 className="mt-2 text-lg font-semibold">AI exposure mapped in one session.</h3>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            In a 90-minute Readiness Briefing, a life-sciences technology leader got an exposure
            map built from their own AI and SaaS inventory: 123 AI uses, 68 with no approval
            record. They moved users to approved tools for 27 and chose to replace or block the
            rest.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">
            Track record
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="text-base font-semibold">
                Regulatory program, zero missed deadlines.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Advised Intuit&rsquo;s ~$150M Money Transmission License program, with no missed
                regulatory deadlines across the program.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="text-base font-semibold">Accountability layer, not just policy.</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Eleven years running security programs at Cisco, including building the
                measurement and accountability layer for its platform-as-a-service portfolio
                &mdash; the evidence trail behind decisions, not just assurance they were made.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
