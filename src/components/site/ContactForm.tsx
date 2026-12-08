import { useState } from "react";
import { CONTACT_EMAIL, INTRODUCTORY_CONVERSATION_URL } from "@/lib/site";

const INTERESTS = [
  "AI Governance Readiness Briefing",
  "Board and Executive Advisory",
  "AI Risk Due Diligence",
  "Speaking",
  "Something else",
];

const inputClass =
  "mt-1.5 w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-gold focus:ring-1 focus:ring-gold";

export function ContactForm() {
  const [fields, setFields] = useState({
    name: "",
    organization: "",
    email: "",
    interest: "",
    message: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const set = (key: keyof typeof fields) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setFields((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fields.name.trim() || !fields.organization.trim() || !fields.interest) {
      setError("Please add your name, organization and what you're interested in.");
      return;
    }
    if (!/.+@.+\..+/.test(fields.email.trim())) {
      setError("Please add a valid work email.");
      return;
    }
    setError("");
    setStatus("sending");
    try {
      const res = await fetch("/.netlify/functions/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...fields, website: honeypot }),
      });
      if (!res.ok) throw new Error("submit failed");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 border-t border-border bg-background py-16 lg:py-20">
      <div className="section-shell grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Get in touch</h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
            Not ready to book a call with someone you haven&rsquo;t met? Send a note instead —
            it comes straight to me, and I&rsquo;ll reply within 1 to 2 business days.
          </p>
          <p className="mt-8 text-sm font-semibold">Prefer to book a time?</p>
          <a
            href={INTRODUCTORY_CONVERSATION_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex rounded-md border border-navy/30 px-5 py-3 text-sm font-semibold transition-colors hover:border-gold"
          >
            Book a 30-minute conversation
          </a>
          <p className="mt-6 text-sm text-muted-foreground">
            Or write to{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2 hover:text-gold">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>

        {status === "sent" ? (
          <div className="flex items-start rounded-lg border border-gold/50 bg-gold/10 px-6 py-6">
            <p className="leading-relaxed">
              <span className="font-semibold">Thanks.</span> I&rsquo;ll reply within 1 to 2
              business days.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="text-sm font-semibold">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fields.name}
                  onChange={set("name")}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="contact-org" className="text-sm font-semibold">
                  Organization
                </label>
                <input
                  id="contact-org"
                  type="text"
                  autoComplete="organization"
                  required
                  value={fields.organization}
                  onChange={set("organization")}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="contact-email" className="text-sm font-semibold">
                Work email
              </label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                required
                value={fields.email}
                onChange={set("email")}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="contact-interest" className="text-sm font-semibold">
                I&rsquo;m interested in
              </label>
              <select
                id="contact-interest"
                required
                value={fields.interest}
                onChange={set("interest")}
                className={inputClass}
              >
                <option value="" disabled>
                  Select one
                </option>
                {INTERESTS.map((interest) => (
                  <option key={interest} value={interest}>
                    {interest}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="contact-message" className="text-sm font-semibold">
                Message <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={fields.message}
                onChange={set("message")}
                className={inputClass}
              />
            </div>
            {/* Honeypot: left empty by people, filled by bots. */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>
            {error && (
              <p className="text-sm font-medium text-red-700" role="alert">
                {error}
              </p>
            )}
            {status === "error" && (
              <p className="text-sm font-medium text-red-700" role="alert">
                Something went wrong sending your message. Please email{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2">
                  {CONTACT_EMAIL}
                </a>{" "}
                instead.
              </p>
            )}
            <button
              type="submit"
              disabled={status === "sending"}
              className="rounded-md bg-gold px-6 py-3.5 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
