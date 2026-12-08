import hero from "@/assets/hero.jpg";
import board from "@/assets/hero-boardroom.webp";
import { INTRODUCTORY_CONVERSATION_URL } from "@/lib/site";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-navy-deep">
      <img
        src={hero}
        alt=""
        width={1920}
        height={1088}
        className="absolute inset-0 h-full w-full object-cover opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/85 to-navy-deep/40" />
      <div className="section-shell relative grid min-h-[88vh] items-center gap-12 py-32 text-navy-foreground lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        <div className="flex flex-col justify-center">
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
            Your board is accountable for AI it can&rsquo;t yet see.
          </h1>
          <p className="mt-6 max-w-2xl leading-relaxed text-navy-foreground/75">
            Most companies run more AI than anyone has approved. I help boards and executive teams
            find out what&rsquo;s actually in use, decide what to do about it, and be able to show
            their work later.
          </p>
          <p className="mt-4 max-w-2xl text-sm font-medium leading-relaxed text-navy-foreground/70">
            — Pankaj Gupta, Founder, Virtuminds Advisory. 11 years running enterprise platform
            and compliance programs at Cisco, then 7 years advising Intuit&rsquo;s leadership,
            including a ~$150M regulatory program with zero missed deadlines.
          </p>
          <div className="mt-5 text-xs font-semibold uppercase tracking-[0.15em] text-gold">
            AI Strategy & Governance · Cybersecurity & Risk Advisory
          </div>
          <div className="mt-9 grid max-w-2xl gap-4 sm:grid-cols-2">
            <div className="flex flex-col rounded-lg bg-white/5 p-5 ring-1 ring-white/15">
              <h2 className="text-base font-semibold">Not sure where you stand?</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-navy-foreground/75">
                Take the 10-question AI exposure check (about 5 minutes) and see which parts of
                your AI use you could evidence &mdash; and which you couldn&rsquo;t.
              </p>
              <a
                href="/check"
                className="mt-4 inline-flex justify-center rounded-md border border-gold px-5 py-3 text-sm font-semibold text-gold transition-colors hover:bg-gold hover:text-gold-foreground"
              >
                Start the check
              </a>
            </div>
            <div className="flex flex-col rounded-lg bg-white/5 p-5 ring-1 ring-white/15">
              <h2 className="text-base font-semibold">Ready to talk it through?</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-navy-foreground/75">
                Book a 30-minute conversation. No pitch &mdash; if I&rsquo;m not the right help,
                I&rsquo;ll say so.
              </p>
              <a
                href={INTRODUCTORY_CONVERSATION_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex justify-center rounded-md bg-gold px-5 py-3 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90"
              >
                Book a 30-minute conversation
              </a>
            </div>
          </div>
          <p className="mt-5 text-sm text-navy-foreground/70">
            Prefer to read first?{" "}
            <a href="/insights" className="font-medium text-gold underline underline-offset-2 hover:opacity-90">
              The seven questions every director should ask about AI &rarr;
            </a>
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-[520px] overflow-hidden rounded-lg shadow-2xl ring-2 ring-gold/60">
          <img
            src={board}
            alt="A board in session, reviewing AI oversight"
            width={1536}
            height={1152}
            className="block aspect-[4/3] w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
