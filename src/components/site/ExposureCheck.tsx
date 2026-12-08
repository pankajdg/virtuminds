import { useEffect, useMemo, useState } from "react";
import { INTRODUCTORY_CONVERSATION_URL } from "@/lib/site";

type Status = "Confirmed" | "Inferred" | "Unknown";

const OPTIONS: { label: string; status: Status }[] = [
  { label: "Yes, I could show it today", status: "Confirmed" },
  { label: "I believe so, but I could not show it", status: "Inferred" },
  { label: "No, or I don't know", status: "Unknown" },
];

const QUESTIONS: { area: string; question: string; nextStep: string }[] = [
  {
    area: "Inventory",
    question:
      "Could you show a current list of every AI tool in use at your company, including ones nobody approved?",
    nextStep:
      "Start an inventory from three sources: expense reports and card statements, browser-extension and software logs, and a short survey of team leads.",
  },
  {
    area: "Ownership",
    question:
      "For each AI use in the business, can you name who approved it and who can switch it off?",
    nextStep:
      "For each AI use, record an owner, someone who validates it, and who can shut it down. Start with anything customer-facing.",
  },
  {
    area: "Data paths",
    question:
      "Do you know which kinds of company data (customer information, IP, source code) can reach outside AI tools, and by what routes?",
    nextStep:
      "Map each sensitive data type against the routes it could take, starting with browser extensions and AI features inside software you already use.",
  },
  {
    area: "Vendor contracts",
    question:
      "Have the contracts for your AI-enabled vendors been checked for how they handle your data, including retention and use for training their models?",
    nextStep:
      "Pull those contracts and check retention, model-training and sub-processor terms. List the gaps and decide what to renegotiate.",
  },
  {
    area: "Policy in practice",
    question:
      "Is there a written AI policy that employees have been told about and that someone checks against actual use?",
    nextStep:
      "Confirm the policy has been communicated and that someone reviews exceptions. A policy nobody checks is not a control.",
  },
  {
    area: "AI agents",
    question:
      "Do you know which AI agents (tools that take actions, not just answer questions) are connected to company systems, and what each is allowed to do?",
    nextStep:
      "List every agent connected to company systems, who authorized it, and what it can access and do.",
  },
  {
    area: "Incidents",
    question:
      "Does your incident plan cover AI-specific failures, such as wrong outputs at scale or data exposure, and has it been tested in the last 12 months?",
    nextStep:
      "Add AI failures to the incident plan and run a tabletop exercise with the people who would handle one.",
  },
  {
    area: "Board reporting",
    question:
      "Does the board receive regular reporting on AI use and risk that is based on evidence, not only on management's summary?",
    nextStep:
      "Ask management for a short evidence-based AI report at least twice a year: inventory, incidents and open risks.",
  },
  {
    area: "Spend",
    question:
      "Could you show what the company spends on AI tools, including subscriptions bought outside IT, and what it gets for that spend?",
    nextStep:
      "Pull AI-related spend from expense reports and cards, including subscriptions bought outside IT, and tie each one to an owner.",
  },
  {
    area: "Evidence",
    question:
      "If a regulator, auditor or plaintiff asked tomorrow how you oversee AI, could you hand over documents or records, not just say you have a policy?",
    nextStep:
      "Pick one AI use and try to assemble the records a regulator would ask for. The gaps you hit show what to fix first.",
  },
];

const RESULTS: Record<1 | 2 | 3, { headline: string; text: string }> = {
  1: {
    headline: "Mostly unknown: start with visibility",
    text: "On at least half of these, nobody could say. That is common, and it is the right place to start: you cannot govern what you cannot see. The first step is an honest inventory of the AI in use.",
  },
  2: {
    headline: "Mostly believed, not shown",
    text: "You have a view on most of these, but could not show it to a regulator, an auditor or a board. The next step is turning what you believe into evidence, starting with data paths and vendor contracts.",
  },
  3: {
    headline: "Mostly confirmed: ahead of most",
    text: "You can show most of what a board would be asked. The next test is whether the evidence is current and whether anyone independent has checked it.",
  },
};

// Priority order for "your first three steps" (1-based question numbers).
const STEP_ORDER = [1, 3, 6, 2, 10, 4, 7, 5, 8, 9];

const ROLES = [
  "Board director",
  "CEO or other executive",
  "CISO or security leader",
  "General counsel",
  "Other",
];

const COMPANY_SIZES = ["Under 250", "250 to 1,000", "1,000 to 5,000", "Over 5,000"];

const STORAGE_KEY = "virtuminds-check-v1";

type Details = {
  name: string;
  email: string;
  role: string;
  companySize: string;
  newsletter: boolean;
};

type SavedState = {
  screen: "intro" | "q" | "details" | "result";
  qi: number;
  answers: (Status | null)[];
  details: Details;
};

function emptyState(): SavedState {
  return {
    screen: "intro",
    qi: 0,
    answers: Array<Status | null>(QUESTIONS.length).fill(null),
    details: { name: "", email: "", role: "", companySize: "", newsletter: false },
  };
}

function loadState(): SavedState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    const base = emptyState();
    return {
      screen: parsed.screen ?? base.screen,
      qi: typeof parsed.qi === "number" ? Math.min(parsed.qi, QUESTIONS.length - 1) : 0,
      answers: Array.isArray(parsed.answers)
        ? QUESTIONS.map((_, i) => (parsed.answers?.[i] as Status | null) ?? null)
        : base.answers,
      details: { ...base.details, ...(parsed.details ?? {}) },
    };
  } catch {
    return emptyState();
  }
}

function scoreResult(answers: (Status | null)[]): 1 | 2 | 3 {
  const counts = { Confirmed: 0, Inferred: 0, Unknown: 0 };
  for (const a of answers) if (a) counts[a] += 1;
  if (counts.Unknown >= 5) return 1;
  if (counts.Confirmed >= 7) return 3;
  return 2;
}

function Chip({ status }: { status: Status }) {
  if (status === "Confirmed") {
    return (
      <span className="inline-block rounded-full bg-navy px-3 py-1 text-xs font-semibold text-navy-foreground">
        Confirmed
      </span>
    );
  }
  if (status === "Inferred") {
    return (
      <span className="inline-block rounded-full border border-navy/50 px-3 py-1 text-xs font-semibold text-foreground">
        Inferred
      </span>
    );
  }
  return (
    <span className="inline-block rounded-full border border-dashed border-muted-foreground/60 px-3 py-1 text-xs font-semibold text-muted-foreground">
      Unknown
    </span>
  );
}

const inputClass =
  "mt-1.5 w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-gold focus:ring-1 focus:ring-gold";

export function ExposureCheck() {
  // Render the intro on the server and on first client paint, then restore
  // saved progress in an effect. Reading sessionStorage during render would
  // hydrate differently from the server and log a mismatch on every refresh.
  const [state, setState] = useState<SavedState>(emptyState);
  const [restored, setRestored] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  useEffect(() => {
    setState(loadState());
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Session storage unavailable; progress simply won't survive a refresh.
    }
  }, [state, restored]);

  const counts = useMemo(() => {
    const c = { Confirmed: 0, Inferred: 0, Unknown: 0 };
    for (const a of state.answers) if (a) c[a] += 1;
    return c;
  }, [state.answers]);

  const resultId = useMemo(() => scoreResult(state.answers), [state.answers]);

  const firstSteps = useMemo(() => {
    const ordered = STEP_ORDER.map((n) => n - 1).filter((i) => state.answers[i] !== "Confirmed");
    return ordered.slice(0, 3).map((i) => QUESTIONS[i].nextStep);
  }, [state.answers]);

  const setAnswer = (status: Status) => {
    setState((s) => {
      const answers = [...s.answers];
      answers[s.qi] = status;
      return { ...s, answers };
    });
  };

  const goNext = () => {
    setState((s) =>
      s.qi < QUESTIONS.length - 1
        ? { ...s, qi: s.qi + 1 }
        : { ...s, screen: "details" },
    );
  };

  const goBack = () => {
    setState((s) =>
      s.qi > 0 ? { ...s, qi: s.qi - 1 } : { ...s, screen: "intro" },
    );
  };

  const submitDetails = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, email, role } = state.details;
    if (!name.trim() || !role) {
      setDetailsError("Please add your name and role.");
      return;
    }
    if (!/.+@.+\..+/.test(email.trim())) {
      setDetailsError("Please add a valid work email.");
      return;
    }
    setDetailsError("");
    setState((s) => ({ ...s, screen: "result" }));
  };

  const restart = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore.
    }
    setState(emptyState());
  };

  return (
    <section className="bg-background py-16 lg:py-20">
      <div className="section-shell max-w-3xl">
        {state.screen === "intro" && (
          <>
            <p className="eyebrow">AI exposure check</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">AI exposure check.</h1>
            <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">
              Ten questions about how your company uses AI and what you could show if asked.
              About 5 minutes. Answer for the company as it is today, not as you would like it
              to be. Honest answers are more useful than good ones.
            </p>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, screen: "q" }))}
              className="mt-8 rounded-md bg-gold px-6 py-3.5 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90"
            >
              Start
            </button>
          </>
        )}

        {state.screen === "q" && (
          <>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-muted-foreground" aria-live="polite">
                {state.qi + 1} of {QUESTIONS.length}
              </p>
              <button
                type="button"
                onClick={restart}
                className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                Start over
              </button>
            </div>
            <div
              className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary"
              role="progressbar"
              aria-valuenow={state.qi + 1}
              aria-valuemin={1}
              aria-valuemax={QUESTIONS.length}
              aria-label={`Question ${state.qi + 1} of ${QUESTIONS.length}`}
            >
              <div
                className="h-full rounded-full bg-gold transition-all"
                style={{ width: `${((state.qi + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
            <p className="eyebrow mt-8">{QUESTIONS[state.qi].area}</p>
            <h1 className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">
              {QUESTIONS[state.qi].question}
            </h1>
            <fieldset className="mt-8">
              <legend className="sr-only">{QUESTIONS[state.qi].question}</legend>
              <div className="space-y-3">
                {OPTIONS.map((option) => {
                  const selected = state.answers[state.qi] === option.status;
                  return (
                    <label
                      key={option.status}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 px-5 py-4 text-sm font-medium transition-colors ${
                        selected
                          ? "border-gold bg-gold/10"
                          : "border-border bg-card hover:border-gold/60"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`check-q-${state.qi}`}
                        value={option.status}
                        checked={selected}
                        onChange={() => setAnswer(option.status)}
                        className="h-4 w-4 accent-[#b8860b]"
                      />
                      {option.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className="mt-8 flex items-center justify-between">
              <button
                type="button"
                onClick={goBack}
                className="text-sm font-medium text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                &larr; Back
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={state.answers[state.qi] === null}
                className="rounded-md bg-gold px-6 py-3 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {state.qi === QUESTIONS.length - 1 ? "Continue" : "Next"}
              </button>
            </div>
          </>
        )}

        {state.screen === "details" && (
          <>
            <p className="eyebrow">AI exposure check</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Where should I send your result?</h1>
            <form onSubmit={submitDetails} className="mt-8 space-y-5" noValidate>
              <div>
                <label htmlFor="check-name" className="text-sm font-semibold">
                  Name
                </label>
                <input
                  id="check-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={state.details.name}
                  onChange={(e) =>
                    setState((s) => ({ ...s, details: { ...s.details, name: e.target.value } }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="check-email" className="text-sm font-semibold">
                  Work email
                </label>
                <input
                  id="check-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={state.details.email}
                  onChange={(e) =>
                    setState((s) => ({ ...s, details: { ...s.details, email: e.target.value } }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="check-role" className="text-sm font-semibold">
                  Role
                </label>
                <select
                  id="check-role"
                  required
                  value={state.details.role}
                  onChange={(e) =>
                    setState((s) => ({ ...s, details: { ...s.details, role: e.target.value } }))
                  }
                  className={inputClass}
                >
                  <option value="" disabled>
                    Select your role
                  </option>
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="check-size" className="text-sm font-semibold">
                  Company size <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <select
                  id="check-size"
                  value={state.details.companySize}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      details: { ...s.details, companySize: e.target.value },
                    }))
                  }
                  className={inputClass}
                >
                  <option value="" disabled>
                    Select company size
                  </option>
                  {COMPANY_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
                <input
                  type="checkbox"
                  checked={state.details.newsletter}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      details: { ...s.details, newsletter: e.target.checked },
                    }))
                  }
                  className="mt-1 h-4 w-4 accent-[#b8860b]"
                />
                Also send me short notes on AI governance for boards, about twice a month.
              </label>
              {detailsError && (
                <p className="text-sm font-medium text-red-700" role="alert">
                  {detailsError}
                </p>
              )}
              <button
                type="submit"
                className="rounded-md bg-gold px-6 py-3.5 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90"
              >
                Show my result
              </button>
              <p className="text-sm text-muted-foreground">
                Used to send your result. See the{" "}
                <a href="/privacy" className="underline underline-offset-2 hover:text-foreground">
                  privacy policy
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, screen: "q", qi: QUESTIONS.length - 1 }))}
                className="text-sm font-medium text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                &larr; Back to questions
              </button>
            </form>
          </>
        )}

        {state.screen === "result" && (
          <>
            <p className="eyebrow">Your result</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              {RESULTS[resultId].headline}
            </h1>
            <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
              {RESULTS[resultId].text}
            </p>
            <p className="mt-4 text-sm font-semibold">
              Confirmed: {counts.Confirmed} · Inferred: {counts.Inferred} · Unknown:{" "}
              {counts.Unknown}
            </p>

            <h2 className="mt-12 text-xl font-bold">Your answers</h2>
            <ol className="mt-5 space-y-3">
              {QUESTIONS.map((q, i) => (
                <li
                  key={q.area}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-5 py-4"
                >
                  <span className="text-sm font-semibold">{q.area}</span>
                  {state.answers[i] ? (
                    <Chip status={state.answers[i] as Status} />
                  ) : (
                    <span className="text-sm text-muted-foreground">Not answered</span>
                  )}
                </li>
              ))}
            </ol>

            <h2 className="mt-12 text-xl font-bold">Your first three steps</h2>
            {firstSteps.length > 0 ? (
              <ol className="mt-5 list-decimal space-y-3 pl-6 leading-relaxed text-muted-foreground marker:font-semibold marker:text-foreground">
                {firstSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            ) : (
              <p className="mt-5 leading-relaxed text-muted-foreground">
                Nothing to fix first. Check that each answer is still current.
              </p>
            )}

            <p className="mt-10 border-l-2 border-gold pl-5 leading-relaxed text-muted-foreground">
              This check is based on your own answers. It shows what you could evidence, not
              whether your controls work.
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

            <button
              type="button"
              onClick={restart}
              className="mt-8 text-sm font-medium text-muted-foreground underline underline-offset-2 hover:text-foreground"
            >
              Take the check again
            </button>
          </>
        )}
      </div>
    </section>
  );
}
