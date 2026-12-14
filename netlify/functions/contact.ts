// Netlify Function for the contact form (homepage "Get in touch").
//
// POST — validates, stores the message in Netlify Blobs, and emails it to
// hello@virtumindsadvisory.com via Zoho SMTP with Reply-To set to the
// sender, so Pankaj can reply directly from his inbox.
// Env vars: ZOHO_SMTP_USER, ZOHO_SMTP_PASS (see netlify/functions/check.ts).

import type { Handler, HandlerEvent } from "@netlify/functions";
import { connectLambda, getStore } from "@netlify/blobs";
import nodemailer from "nodemailer";
import { randomBytes } from "node:crypto";

const STORE_NAME = "contact-messages";
const INTERESTS = [
  "AI Governance Readiness Briefing",
  "Board and Executive Advisory",
  "AI Risk Due Diligence",
  "Speaking",
  "Something else",
];

type ContactMessage = {
  name: string;
  organization: string;
  email: string;
  interest: string;
  message: string;
  date: string;
};

function json(statusCode: number, body: unknown) {
  return {
    statusCode,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

export function buildContactEmail(m: ContactMessage) {
  return {
    subject: `Website contact: ${m.interest} — ${m.name} (${m.organization})`,
    text: [
      "A visitor sent a message from the Virtuminds website contact form.",
      "",
      `Name: ${m.name}`,
      `Organization: ${m.organization}`,
      `Work email: ${m.email}`,
      `Interested in: ${m.interest}`,
      `Date: ${m.date}`,
      "",
      "Message:",
      m.message || "(no message)",
    ].join("\n"),
  };
}

export function buildAutoReplyEmail(m: ContactMessage) {
  const firstName = m.name.split(" ")[0];
  return {
    subject: "Thanks for getting in touch — Virtuminds",
    text: [
      `Hi ${firstName},`,
      "",
      `Thanks for your message about ${m.interest}. I've received it and I'll reply within 1 to 2 business days.`,
      "",
      "If you'd rather talk sooner, you can book a 30-minute conversation here:",
      "https://calendly.com/pankajdgv/introductory-conversation-virtuminds",
      "",
      "Pankaj Gupta",
      "Virtuminds",
      "virtumindsadvisory.com",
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
  const organization = typeof b.organization === "string" ? b.organization.trim() : "";
  const email = typeof b.email === "string" ? b.email.trim() : "";
  const interest = typeof b.interest === "string" ? b.interest : "";
  const message = typeof b.message === "string" ? b.message.trim() : "";
  if (!name || !organization || !/.+@.+\..+/.test(email) || !INTERESTS.includes(interest)) {
    return json(400, {
      error: "Please add your name, organization, work email and what you're interested in.",
    });
  }
  const record: ContactMessage = {
    name,
    organization,
    email,
    interest,
    message,
    date: new Date().toISOString(),
  };

  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  await store.setJSON(randomBytes(24).toString("hex"), record);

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
      const mail = buildContactEmail(record);
      await transporter.sendMail({
        from: smtpUser,
        to: "hello@virtumindsadvisory.com",
        replyTo: email,
        subject: mail.subject,
        text: mail.text,
      });
      emailSent = true;
      try {
        const reply = buildAutoReplyEmail(record);
        await transporter.sendMail({
          from: smtpUser,
          to: email,
          replyTo: "hello@virtumindsadvisory.com",
          subject: reply.subject,
          text: reply.text,
        });
      } catch (err) {
        console.error("contact: auto-reply failed", err);
      }
    } catch (err) {
      console.error("contact: email send failed", err);
    }
  }

  return json(200, { ok: true, emailSent });
}

export const handler: Handler = async (event) => {
  // v1 (Lambda-style) handlers must hand Blobs the runtime context.
  connectLambda(event);
  try {
    if (event.httpMethod === "POST") return await handlePost(event);
    return json(405, { error: "Method not allowed." });
  } catch (err) {
    console.error("contact: unhandled error", err);
    return json(500, {
      error: "Something went wrong sending your message. Please email hello@virtumindsadvisory.com instead.",
    });
  }
};
