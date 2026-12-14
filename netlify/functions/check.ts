// Netlify Function for the AI exposure check (/check).
//
// POST   — stores a completion, emails the result to the visitor and a
//           notification to Pankaj. Returns { token, emailSent }.
// GET ?token=<token> — returns the stored answers + result for the emailed
//           result link (/check/result/<token>). No personal data is returned.
// GET ?export=csv&secret=<secret> — CSV export of all completions.
//
// Email goes through Zoho SMTP (the Virtuminds mailbox). Env vars, set in the
// Netlify dashboard (Site configuration → Environment variables):
//   ZOHO_SMTP_USER      — pankaj@virtumindsadvisory.com
//   ZOHO_SMTP_PASS      — Zoho Mail password, or an app-specific password
//                         if the account has two-factor auth on
//   CHECK_EXPORT_SECRET — shared secret for the CSV export
//   NOTIFY_EMAIL        — optional, defaults to pankaj@virtumindsadvisory.com
//
// Storage is Netlify Blobs (store "check-completions", strong consistency so
// the emailed link works the moment it is clicked). The newsletter checkbox
// is recorded in the stored completion; the actual newsletter list is wired
// when the newsletter provider is chosen (change 5).

import type { Handler, HandlerEvent } from "@netlify/functions";
import { connectLambda, getStore } from "@netlify/blobs";
import nodemailer from "nodemailer";
import { createHash, randomBytes } from "node:crypto";
import {
  CHECK_QUESTIONS,
  CHECK_RESULTS,
  countStatuses,
  firstSteps,
  scoreResult,
  type CheckStatus,
} from "../../src/lib/check-data";
import { INTRODUCTORY_CONVERSATION_URL } from "../../src/lib/site";

const SITE_URL = "https://virtumindsadvisory.com";
const STORE_NAME = "check-completions";

type Completion = {
  name: string;
  email: string;
  role: string;
  companySize: string;
  newsletter: boolean;
  answers: CheckStatus[];
  result: 1 | 2 | 3;
  date: string;
};

const STATUSES: CheckStatus[] = ["Confirmed", "Inferred", "Unknown"];

function json(statusCode: number, body: unknown) {
  return {
    statusCode,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

function isValidEmail(email: string) {
  return /.+@.+\..+/.test(email);
}

export function buildVisitorEmail(args: {
  firstName: string;
  result: 1 | 2 | 3;
  counts: { Confirmed: number; Inferred: number; Unknown: number };
  steps: string[];
  token: string;
}) {
  const stepsText =
    args.steps.length > 0
      ? args.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")
      : "Nothing to fix first. Check that each answer is still current.";
  return {
    subject: "Your AI exposure check result",
    text: [
      `Hi ${args.firstName},`,
      "",
      "Thanks for taking the AI exposure check. Your result: " +
        CHECK_RESULTS[args.result].headline +
        ".",
      "",
      `Confirmed: ${args.counts.Confirmed}. Inferred: ${args.counts.Inferred}. Unknown: ${args.counts.Unknown}.`,
      "",
      "Your first three steps:",
      stepsText,
      "",
      `Your full answers are here: ${SITE_URL}/check/result/${args.token}`,
      "",
      "If you would like to talk it through with your leadership team, you can book 30 minutes with me here: " +
        INTRODUCTORY_CONVERSATION_URL +
        ". If I am not the right help, I will say so.",
      "",
      "Pankaj Gupta",
      "Virtuminds",
      "virtumindsadvisory.com",
    ].join("\n"),
  };
}

export function buildNotificationEmail(c: Completion) {
  const counts = countStatuses(c.answers);
  return {
    subject: `AI exposure check: ${c.name} — ${CHECK_RESULTS[c.result].headline}`,
    text: [
      "A visitor completed the AI exposure check.",
      "",
      `Name: ${c.name}`,
      `Email: ${c.email}`,
      `Role: ${c.role}`,
      `Company size: ${c.companySize || "not given"}`,
      `Result: ${CHECK_RESULTS[c.result].headline}`,
      `Confirmed: ${counts.Confirmed}. Inferred: ${counts.Inferred}. Unknown: ${counts.Unknown}.`,
      `Newsletter: ${c.newsletter ? "yes" : "no"}`,
      `Date: ${c.date}`,
      "",
      "Full answers:",
      ...c.answers.map((a, i) => `${CHECK_QUESTIONS[i].area}: ${a}`),
    ].join("\n"),
  };
}

async function handlePost(event: HandlerEvent) {
  let body: unknown;
  try {
    body = JSON.parse(event.body ?? "{}");
  } catch {
    return json(400, { error: "Invalid JSON." });
  }
  const b = body as Record<string, unknown>;
  // Honeypot: filled by bots, left empty by people.
  if (typeof b.website === "string" && b.website.trim() !== "") {
    return json(400, { error: "Rejected." });
  }
  const name = typeof b.name === "string" ? b.name.trim() : "";
  const email = typeof b.email === "string" ? b.email.trim() : "";
  const role = typeof b.role === "string" ? b.role : "";
  const companySize = typeof b.companySize === "string" ? b.companySize : "";
  const newsletter = b.newsletter === true;
  const answers = Array.isArray(b.answers) ? (b.answers as unknown[]) : [];
  if (
    !name ||
    !isValidEmail(email) ||
    !role ||
    answers.length !== CHECK_QUESTIONS.length ||
    answers.some((a) => typeof a !== "string" || !STATUSES.includes(a as CheckStatus))
  ) {
    return json(400, { error: "Please complete the check and add your name, work email and role." });
  }
  const completion: Completion = {
    name,
    email,
    role,
    companySize,
    newsletter,
    answers: answers as CheckStatus[],
    result: scoreResult(answers as CheckStatus[]),
    date: new Date().toISOString(),
  };

  const token = randomBytes(24).toString("hex");
  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  await store.setJSON(token, completion);

  // The newsletter checkbox is explicit consent, so it writes a confirmed
  // record straight to the newsletter store (see newsletter.ts).
  if (completion.newsletter) {
    try {
      const newsletterStore = getStore({ name: "newsletter-signups", consistency: "strong" });
      const key = createHash("sha256").update(email.toLowerCase()).digest("hex");
      const existing = (await newsletterStore.get(key, { type: "json" })) as {
        status?: string;
      } | null;
      if (existing?.status !== "confirmed") {
        await newsletterStore.setJSON(key, {
          email,
          status: "confirmed",
          source: "check",
          date: completion.date,
          token: randomBytes(24).toString("hex"),
        });
      }
    } catch (err) {
      console.error("check: newsletter signup failed", err);
    }
  }

  let emailSent = false;
  const smtpUser = process.env.ZOHO_SMTP_USER;
  const smtpPass = process.env.ZOHO_SMTP_PASS;
  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.zoho.com",
        port: 465,
        secure: true,
        auth: { user: smtpUser, pass: smtpPass },
      });
      const counts = countStatuses(completion.answers);
      const visitor = buildVisitorEmail({
        firstName: name.split(" ")[0],
        result: completion.result,
        counts,
        steps: firstSteps(completion.answers),
        token,
      });
      await transporter.sendMail({
        from: smtpUser,
        to: email,
        replyTo: "hello@virtumindsadvisory.com",
        subject: visitor.subject,
        text: visitor.text,
      });
      const notify = buildNotificationEmail(completion);
      await transporter.sendMail({
        from: smtpUser,
        to: process.env.NOTIFY_EMAIL ?? "pankaj@virtumindsadvisory.com",
        subject: notify.subject,
        text: notify.text,
      });
      emailSent = true;
    } catch (err) {
      console.error("check: email send failed", err);
    }
  }

  return json(200, { token, emailSent });
}

async function handleGet(event: HandlerEvent) {
  const params = event.queryStringParameters ?? {};

  // Validate before touching storage, so a bad token or a wrong export
  // secret fails fast even where Blobs is unavailable.
  if (params.export === "csv") {
    const secret = process.env.CHECK_EXPORT_SECRET;
    if (!secret || params.secret !== secret) {
      return { statusCode: 403, body: "Forbidden." };
    }
    const store = getStore({ name: STORE_NAME, consistency: "strong" });
    const { blobs } = await store.list();
    const rows: string[] = [
      "date,name,email,role,company_size,result,confirmed,inferred,unknown,newsletter",
    ];
    for (const blob of blobs) {
      const c = (await store.get(blob.key, { type: "json" })) as Completion | null;
      if (!c) continue;
      const counts = countStatuses(c.answers);
      const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
      rows.push(
        [
          c.date,
          esc(c.name),
          esc(c.email),
          esc(c.role),
          esc(c.companySize),
          CHECK_RESULTS[c.result].headline,
          counts.Confirmed,
          counts.Inferred,
          counts.Unknown,
          c.newsletter ? "yes" : "no",
        ].join(","),
      );
    }
    return {
      statusCode: 200,
      headers: {
        "content-type": "text/csv",
        "content-disposition": 'attachment; filename="check-completions.csv"',
      },
      body: rows.join("\n"),
    };
  }

  const token = params.token;
  if (!token || !/^[0-9a-f]{48}$/.test(token)) {
    return json(400, { error: "Missing or invalid token." });
  }
  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  const completion = (await store.get(token, { type: "json" })) as Completion | null;
  if (!completion) {
    return json(404, { error: "Result not found." });
  }
  return json(200, {
    answers: completion.answers,
    result: completion.result,
    date: completion.date,
  });
}

export const handler: Handler = async (event) => {
  // v1 (Lambda-style) handlers must hand Blobs the runtime context.
  connectLambda(event);
  try {
    if (event.httpMethod === "POST") return await handlePost(event);
    if (event.httpMethod === "GET") return await handleGet(event);
    return json(405, { error: "Method not allowed." });
  } catch (err) {
    console.error("check: unhandled error", err);
    return json(500, { error: "Something went wrong. Your result is still shown on screen." });
  }
};
