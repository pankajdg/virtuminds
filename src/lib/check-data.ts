// Shared data for the AI exposure check (/check). Used by the check UI and by
// the Netlify Function that stores completions and emails results, so the
// emailed steps can never drift from the on-screen ones.

export type CheckStatus = "Confirmed" | "Inferred" | "Unknown";

export const CHECK_OPTIONS: { label: string; status: CheckStatus }[] = [
  { label: "Yes, I could show it today", status: "Confirmed" },
  { label: "I believe so, but I could not show it", status: "Inferred" },
  { label: "No, or I don't know", status: "Unknown" },
];

export const CHECK_QUESTIONS: { area: string; question: string; nextStep: string }[] = [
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

export const CHECK_RESULTS: Record<1 | 2 | 3, { headline: string; text: string }> = {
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
export const CHECK_STEP_ORDER = [1, 3, 6, 2, 10, 4, 7, 5, 8, 9];

export type CheckCounts = { Confirmed: number; Inferred: number; Unknown: number };

export function countStatuses(answers: (CheckStatus | null)[]): CheckCounts {
  const counts: CheckCounts = { Confirmed: 0, Inferred: 0, Unknown: 0 };
  for (const a of answers) if (a) counts[a] += 1;
  return counts;
}

export function scoreResult(answers: (CheckStatus | null)[]): 1 | 2 | 3 {
  const counts = countStatuses(answers);
  if (counts.Unknown >= 5) return 1;
  if (counts.Confirmed >= 7) return 3;
  return 2;
}

/** Next-step lines for the first three questions that were not Confirmed. */
export function firstSteps(answers: (CheckStatus | null)[]): string[] {
  const ordered = CHECK_STEP_ORDER.map((n) => n - 1).filter(
    (i) => answers[i] !== "Confirmed",
  );
  return ordered.slice(0, 3).map((i) => CHECK_QUESTIONS[i].nextStep);
}
