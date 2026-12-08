import { useMemo } from "react";
import {
  CHECK_QUESTIONS,
  CHECK_RESULTS,
  countStatuses,
  firstSteps,
  scoreResult,
  type CheckStatus,
} from "@/lib/check-data";
import { INTRODUCTORY_CONVERSATION_URL } from "@/lib/site";
import { StatusChip } from "@/components/site/StatusChip";

/** The result screen for the AI exposure check, shared by /check and the
 *  emailed result link (/check/result/$token) so the two can never drift. */
export function CheckResult({ answers }: { answers: (CheckStatus | null)[] }) {
  const counts = useMemo(() => countStatuses(answers), [answers]);
  const resultId = useMemo(() => scoreResult(answers), [answers]);
  const steps = useMemo(() => firstSteps(answers), [answers]);

  return (
    <>
      <p className="eyebrow">Your result</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{CHECK_RESULTS[resultId].headline}</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
        {CHECK_RESULTS[resultId].text}
      </p>
      <p className="mt-4 text-sm font-semibold">
        Confirmed: {counts.Confirmed} · Inferred: {counts.Inferred} · Unknown: {counts.Unknown}
      </p>

      <h2 className="mt-12 text-xl font-bold">Your answers</h2>
      <ol className="mt-5 space-y-3">
        {CHECK_QUESTIONS.map((q, i) => (
          <li
            key={q.area}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-5 py-4"
          >
            <span className="text-sm font-semibold">{q.area}</span>
            {answers[i] ? (
              <StatusChip status={answers[i] as CheckStatus} />
            ) : (
              <span className="text-sm text-muted-foreground">Not answered</span>
            )}
          </li>
        ))}
      </ol>

      <h2 className="mt-12 text-xl font-bold">Your first three steps</h2>
      {steps.length > 0 ? (
        <ol className="mt-5 list-decimal space-y-3 pl-6 leading-relaxed text-muted-foreground marker:font-semibold marker:text-foreground">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : (
        <p className="mt-5 leading-relaxed text-muted-foreground">
          Nothing to fix first. Check that each answer is still current.
        </p>
      )}

      <p className="mt-10 border-l-2 border-gold pl-5 leading-relaxed text-muted-foreground">
        This check is based on your own answers. It shows what you could evidence, not whether
        your controls work.
      </p>

      <div className="mt-10 rounded-lg bg-navy-deep p-8 text-navy-foreground">
        <h2 className="text-2xl font-bold">
          Want to work through these with your leadership team?
        </h2>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a
            href={INTRODUCTORY_CONVERSATION_URL}
            target="_blank"
            rel="noreferrer"
            className="rounded-md bg-gold px-6 py-3.5 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90"
          >
            Book a 30-minute conversation
          </a>
          <a
            href="/seven-questions-every-director-should-ask-about-ai.pdf"
            className="text-sm font-medium text-gold underline underline-offset-2 hover:opacity-90"
          >
            Download the director&rsquo;s checklist (PDF)
          </a>
        </div>
      </div>
    </>
  );
}
