import { useEffect, useState } from "react";
import {
  CHECK_OPTIONS,
  CHECK_QUESTIONS,
  type CheckStatus,
} from "@/lib/check-data";
import { CheckResult } from "@/components/site/CheckResult";

const ROLES = [
  "Board director",
  "CEO or other executive",
  "CISO or security leader",
  "General counsel",
  "Other",
];

const COMPANY_SIZES = ["Under 250", "250 to 1,000", "1,000 to 5,000", "Over 5,000"];

const STORAGE_KEY = "virtuminds-check-v1";
const SUBMIT_URL = "/.netlify/functions/check";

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
  answers: (CheckStatus | null)[];
  details: Details;
  emailState: "idle" | "sent" | "failed";
  token: string;
};

function emptyState(): SavedState {
  return {
    screen: "intro",
    qi: 0,
    answers: Array<CheckStatus | null>(CHECK_QUESTIONS.length).fill(null),
    details: { name: "", email: "", role: "", companySize: "", newsletter: false },
    emailState: "idle",
    token: "",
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
      qi: typeof parsed.qi === "number" ? Math.min(parsed.qi, CHECK_QUESTIONS.length - 1) : 0,
      answers: Array.isArray(parsed.answers)
        ? CHECK_QUESTIONS.map((_, i) => (parsed.answers?.[i] as CheckStatus | null) ?? null)
        : base.answers,
      details: { ...base.details, ...(parsed.details ?? {}) },
      emailState: parsed.emailState ?? base.emailState,
      token: typeof parsed.token === "string" ? parsed.token : "",
    };
  } catch {
    return emptyState();
  }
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
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);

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

  const setAnswer = (status: CheckStatus) => {
    setState((s) => {
      const answers = [...s.answers];
      answers[s.qi] = status;
      return { ...s, answers };
    });
  };

  const goNext = () => {
    setState((s) =>
      s.qi < CHECK_QUESTIONS.length - 1
        ? { ...s, qi: s.qi + 1 }
        : { ...s, screen: "details" },
    );
  };

  const goBack = () => {
    setState((s) =>
      s.qi > 0 ? { ...s, qi: s.qi - 1 } : { ...s, screen: "intro" },
    );
  };

  const submitDetails = async (e: React.FormEvent) => {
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
    setSubmitting(true);
    // The result is computed on screen regardless; the submit only stores the
    // completion and emails it. A failed submit never blocks the result.
    let emailState: "sent" | "failed" = "failed";
    let token = "";
    try {
      const res = await fetch(SUBMIT_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          role,
          companySize: state.details.companySize,
          newsletter: state.details.newsletter,
          answers: state.answers,
          website: honeypot,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { token?: string; emailSent?: boolean };
        token = typeof data.token === "string" ? data.token : "";
        emailState = data.emailSent ? "sent" : "failed";
      }
    } catch {
      emailState = "failed";
    }
    setSubmitting(false);
    setState((s) => ({ ...s, screen: "result", emailState, token }));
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
                {state.qi + 1} of {CHECK_QUESTIONS.length}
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
              aria-valuemax={CHECK_QUESTIONS.length}
              aria-label={`Question ${state.qi + 1} of ${CHECK_QUESTIONS.length}`}
            >
              <div
                className="h-full rounded-full bg-gold transition-all"
                style={{ width: `${((state.qi + 1) / CHECK_QUESTIONS.length) * 100}%` }}
              />
            </div>
            <p className="eyebrow mt-8">{CHECK_QUESTIONS[state.qi].area}</p>
            <h1 className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">
              {CHECK_QUESTIONS[state.qi].question}
            </h1>
            <fieldset className="mt-8">
              <legend className="sr-only">{CHECK_QUESTIONS[state.qi].question}</legend>
              <div className="space-y-3">
                {CHECK_OPTIONS.map((option) => {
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
                {state.qi === CHECK_QUESTIONS.length - 1 ? "Continue" : "Next"}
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
              {/* Honeypot: left empty by people, filled by bots. */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="check-website">Website</label>
                <input
                  id="check-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              {detailsError && (
                <p className="text-sm font-medium text-red-700" role="alert">
                  {detailsError}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-gold px-6 py-3.5 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Sending your result…" : "Show my result"}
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
                onClick={() => setState((s) => ({ ...s, screen: "q", qi: CHECK_QUESTIONS.length - 1 }))}
                className="text-sm font-medium text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                &larr; Back to questions
              </button>
            </form>
          </>
        )}

        {state.screen === "result" && (
          <>
            {state.emailState === "sent" && (
              <p className="mb-8 rounded-lg border border-gold/50 bg-gold/10 px-5 py-4 text-sm leading-relaxed">
                Your result was emailed to {state.details.email}.{" "}
                {state.token && (
                  <>
                    Your saved result is here:{" "}
                    <a
                      href={`/check/result/${state.token}`}
                      className="font-medium underline underline-offset-2"
                    >
                      virtumindsadvisory.com/check/result/{state.token.slice(0, 8)}…
                    </a>
                  </>
                )}
              </p>
            )}
            {state.emailState === "failed" && (
              <p className="mb-8 rounded-lg border border-border bg-card px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                We couldn&rsquo;t email your result — it is shown below, and you can download the
                checklist from the same page.
              </p>
            )}
            <CheckResult answers={state.answers} />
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
