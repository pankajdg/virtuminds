import type { ReactNode } from "react";
import portrait from "@/assets/portrait.jpg";

const blocks: { title: string; body: ReactNode }[] = [
  {
    title: "Built it before advising on it",
    body: (
      <>
        I&apos;m Pankaj Gupta. I spent 11+ years running enterprise platform and compliance
        programs at Cisco, then 7 years advising Intuit&apos;s leadership at the executive level.
        I&apos;m Strategic Advisor to{" "}
        <a
          href="https://www.sanctumshield.com"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-gold"
        >
          SanctumShield
        </a>
        , advising on the development and go-to-market of agent-governance solutions for the
        mid-market, and Advisor to{" "}
        <a
          href="https://algedonic.ai"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-gold"
        >
          Algedonic
        </a>
        , advising on runtime enforcement of agent policy and verifiable evidence of agent
        decisions.
      </>
    ),
  },
  {
    title: "Technical risk, governed as business risk",
    body: "Through Virtuminds, I help boards and executive teams translate AI and technical risk into governed business decisions — before a crisis forces the conversation.",
  },
  {
    title: "Track record at scale",
    body: "24+ years across Cisco, Intuit, and large enterprises. I advised Intuit on its Money Transmission License program — a ~$150M program with zero missed regulatory deadlines. I also speak on AI governance for boards and executive teams, most recently for ISACA Silicon Valley. Certifications include Anthropic's Claude 101 and AI Fluency Framework & Foundations (2026).",
  },
];

export function About() {
  return (
    <section id="about" className="bg-secondary/50 py-16 lg:py-20">
      <div className="section-shell grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="relative overflow-hidden rounded-lg shadow-xl ring-2 ring-gold/60">
          <img
            src={portrait}
            alt="Pankaj Gupta, founder of Virtuminds Advisory"
            width={928}
            height={1230}
            loading="lazy"
            className="block h-auto w-full object-cover"
          />
        </div>
        <div>
          <p className="eyebrow">About</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Operator experience, board-level perspective
          </h2>
          <div className="mt-6 space-y-6 lg:mt-8 lg:space-y-8">
            {blocks.map((block) => (
              <div key={block.title} className="border-l-2 border-gold pl-5">
                <h3 className="text-lg font-semibold">{block.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{block.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
