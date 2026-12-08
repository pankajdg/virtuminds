type Talk = {
  date: string;
  event: string;
  title: string;
  format: string;
  href?: string;
};

const upcoming: Talk[] = [
  {
    date: "January 2027",
    event: "ISACA Melbourne",
    title: "The Board's AI File: Evidence Before It Goes Wrong",
    format: "Virtual",
  },
];

const recent: Talk[] = [
  {
    date: "November 5, 2026",
    event: "ISACA Silicon Valley",
    title: "The Board Is Asking About AI. Here's What to Tell Them",
    format: "Virtual",
    href: "https://events.isacasiliconvalley.org/event/isaca-silicon-valley-november-2026-webinar/1792992837546",
  },
];

function TalkList({ talks }: { talks: Talk[] }) {
  return (
    <div className="mt-6 space-y-6">
      {talks.map((talk) => (
        <div key={talk.title} className="border-l-2 border-gold pl-5">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold">{talk.date}</p>
          <h3 className="mt-1 text-lg font-semibold">
            {talk.href ? (
              <a
                href={talk.href}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-2 hover:text-gold hover:underline"
              >
                {talk.event} &rarr;
              </a>
            ) : (
              talk.event
            )}
          </h3>
          <p className="mt-1 leading-relaxed text-muted-foreground">&ldquo;{talk.title}&rdquo;</p>
          <p className="mt-1 text-sm text-muted-foreground">{talk.format}</p>
        </div>
      ))}
    </div>
  );
}

export function Speaking() {
  return (
    <section id="speaking" className="scroll-mt-24 bg-background py-16 lg:py-20">
      <div className="section-shell">
        <p className="eyebrow">Speaking</p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Speaking</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
          I speak on AI governance for boards and executive teams.
        </p>
        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-foreground">
              Upcoming
            </h3>
            <TalkList talks={upcoming} />
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-foreground">
              Recent
            </h3>
            <TalkList talks={recent} />
          </div>
        </div>
        <p className="mt-10 max-w-2xl leading-relaxed text-muted-foreground">
          Booking a speaker on AI governance for your board, chapter, or conference?{" "}
          <a
            href="mailto:hello@virtumindsadvisory.com"
            className="font-medium text-gold underline underline-offset-2 hover:opacity-90"
          >
            Email hello@virtumindsadvisory.com
          </a>
        </p>
      </div>
    </section>
  );
}
