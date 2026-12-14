// Netlify Function for the newsletter signup ("Short notes on AI governance
// for boards"). Double opt-in: a signup is stored as pending and only counts
// once the confirmation link in the email is clicked. The AI exposure check
// checkbox writes a confirmed record directly (explicit consent), see
// netlify/functions/check.ts.
//
// POST { email } — stores a pending signup, emails the confirmation link.
// GET ?confirm=<token> — confirms, redirects to /newsletter/confirmed.
// GET ?unsubscribe=<token> — unsubscribes, redirects to /newsletter/unsubscribed.
// GET ?export=csv&secret=<secret> — confirmed subscribers as CSV.
//
// Storage is Netlify Blobs ("newsletter-signups", keyed by the SHA-256 of
// the email so re-signups update one record). Email goes through Zoho SMTP.
// Env vars: ZOHO_SMTP_USER, ZOHO_SMTP_PASS, CHECK_EXPORT_SECRET.

import type { Handler, HandlerEvent } from "@netlify/functions";
import { connectLambda, getStore } from "@netlify/blobs";
import nodemailer from "nodemailer";
import { createHash, randomBytes } from "node:crypto";

const SITE_URL = "https://virtumindsadvisory.com";
const STORE_NAME = "newsletter-signups";

export type NewsletterRecord = {
  email: string;
  status: "pending" | "confirmed" | "unsubscribed";
  source: string;
  date: string;
  token: string;
};

export function newsletterKey(email: string) {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

function json(statusCode: number, body: unknown) {
  return {
    statusCode,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

function redirect(path: string) {
  return { statusCode: 302, headers: { location: `${SITE_URL}${path}` }, body: "" };
}

export function buildConfirmEmail(token: string) {
  return {
    subject: "Confirm your Virtuminds newsletter signup",
    text: [
      "Thanks for signing up for short notes on AI governance for boards.",
      "",
      "Please confirm your subscription here:",
      `${SITE_URL}/.netlify/functions/newsletter?confirm=${token}`,
      "",
      "If you didn't sign up, ignore this email and you won't hear from us again.",
      "",
      "Pankaj Gupta",
      "Virtuminds",
      "virtumindsadvisory.com",
    ].join("\n"),
  };
}

export function buildWelcomeEmail(record: NewsletterRecord) {
  return {
    subject: "You're in — short notes on AI governance for boards",
    text: [
      "Thanks for confirming. You'll get short notes on AI governance for boards —",
      "what directors are being asked, and what evidence actually answers it.",
      "",
      "Two places to start:",
      "The seven questions every director should ask about AI (PDF):",
      `${SITE_URL}/seven-questions-every-director-should-ask-about-ai.pdf`,
      "The 10-question AI exposure check (about 5 minutes):",
      `${SITE_URL}/check`,
      "",
      "Unsubscribe anytime:",
      `${SITE_URL}/.netlify/functions/newsletter?unsubscribe=${record.token}`,
      "",
      "Pankaj Gupta",
      "Virtuminds",
      "virtumindsadvisory.com",
    ].join("\n"),
  };
}

async function sendMail(to: string, subject: string, text: string) {
  const smtpUser = process.env.ZOHO_SMTP_USER;
  const smtpPass = process.env.ZOHO_SMTP_PASS;
  if (!smtpUser || !smtpPass) return false;
  const transporter = nodemailer.createTransport({
    host: "smtp.zoho.com",
    port: 465,
    secure: true,
    auth: { user: smtpUser, pass: smtpPass },
  });
  await transporter.sendMail({
    from: smtpUser,
    to,
    replyTo: "hello@virtumindsadvisory.com",
    subject,
    text,
  });
  return true;
}

async function handlePost(event: HandlerEvent) {
  let body: unknown;
  try {
    body = JSON.parse(event.body ?? "{}");
  } catch {
    return json(400, { error: "Invalid JSON." });
  }
  const b = body as Record<string, unknown>;
  if (typeof b.website === "string" && b.website.trim() !== "") {
    return json(400, { error: "Rejected." });
  }
  const email = typeof b.email === "string" ? b.email.trim() : "";
  if (!/.+@.+\..+/.test(email)) {
    return json(400, { error: "Please add a valid email." });
  }
  const source = typeof b.source === "string" && b.source ? b.source : "website";
  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  const key = newsletterKey(email);
  const existing = (await store.get(key, { type: "json" })) as NewsletterRecord | null;
  if (existing?.status === "confirmed") {
    return json(200, { ok: true, alreadySubscribed: true });
  }
  const record: NewsletterRecord = {
    email,
    status: "pending",
    source,
    date: new Date().toISOString(),
    token: randomBytes(24).toString("hex"),
  };
  await store.setJSON(key, record);
  let emailSent = false;
  try {
    const mail = buildConfirmEmail(record.token);
    emailSent = await sendMail(email, mail.subject, mail.text);
  } catch (err) {
    console.error("newsletter: confirm email failed", err);
  }
  return json(200, { ok: true, emailSent });
}

async function findByToken(token: string) {
  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  const { blobs } = await store.list();
  for (const blob of blobs) {
    const record = (await store.get(blob.key, { type: "json" })) as NewsletterRecord | null;
    if (record && record.token === token) return { store, key: blob.key, record };
  }
  return null;
}

async function handleGet(event: HandlerEvent) {
  const params = event.queryStringParameters ?? {};

  if (params.export === "csv") {
    const secret = process.env.CHECK_EXPORT_SECRET;
    if (!secret || params.secret !== secret) {
      return { statusCode: 403, body: "Forbidden." };
    }
    const store = getStore({ name: STORE_NAME, consistency: "strong" });
    const { blobs } = await store.list();
    const rows = ["email,date,source"];
    for (const blob of blobs) {
      const record = (await store.get(blob.key, { type: "json" })) as NewsletterRecord | null;
      if (!record || record.status !== "confirmed") continue;
      rows.push(`${record.email},${record.date},${record.source}`);
    }
    return {
      statusCode: 200,
      headers: {
        "content-type": "text/csv",
        "content-disposition": 'attachment; filename="newsletter-subscribers.csv"',
      },
      body: rows.join("\n"),
    };
  }

  if (params.confirm) {
    if (!/^[0-9a-f]{48}$/.test(params.confirm)) return redirect("/newsletter/invalid");
    const found = await findByToken(params.confirm);
    if (!found) return redirect("/newsletter/invalid");
    const alreadyConfirmed = found.record.status === "confirmed";
    await found.store.setJSON(found.key, { ...found.record, status: "confirmed" });
    if (!alreadyConfirmed) {
      try {
        const welcome = buildWelcomeEmail(found.record);
        await sendMail(found.record.email, welcome.subject, welcome.text);
      } catch (err) {
        console.error("newsletter: welcome email failed", err);
      }
    }
    return redirect("/newsletter/confirmed");
  }

  if (params.unsubscribe) {
    if (!/^[0-9a-f]{48}$/.test(params.unsubscribe)) return redirect("/newsletter/invalid");
    const found = await findByToken(params.unsubscribe);
    if (!found) return redirect("/newsletter/invalid");
    await found.store.setJSON(found.key, { ...found.record, status: "unsubscribed" });
    return redirect("/newsletter/unsubscribed");
  }

  return json(400, { error: "Nothing to do." });
}

export const handler: Handler = async (event) => {
  // v1 (Lambda-style) handlers must hand Blobs the runtime context.
  connectLambda(event);
  try {
    if (event.httpMethod === "POST") return await handlePost(event);
    if (event.httpMethod === "GET") return await handleGet(event);
    return json(405, { error: "Method not allowed." });
  } catch (err) {
    console.error("newsletter: unhandled error", err);
    return json(500, { error: "Something went wrong. Please try again." });
  }
};
