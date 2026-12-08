import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Newsletter signup block ("Short notes on AI governance for boards").
 * Double opt-in: the function emails a confirmation link; nothing is
 * subscribed until it's clicked. `onDark` is the footer variant.
 */
export function NewsletterSignup({
  onDark = false,
  source = "website",
}: {
  onDark?: boolean;
  source?: string;
}) {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "already" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/.+@.+\..+/.test(email.trim())) {
      setError("Please add a valid email.");
      return;
    }
    setError("");
    setStatus("sending");
    try {
      const res = await fetch("/.netlify/functions/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source, website: honeypot }),
      });
      if (!res.ok) throw new Error("submit failed");
      const data = (await res.json()) as { alreadySubscribed?: boolean };
      setStatus(data.alreadySubscribed ? "already" : "sent");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent" || status === "already") {
    return (
      <p className={cn("text-sm leading-relaxed", onDark ? "text-navy-foreground/80" : "text-muted-foreground")}>
        {status === "already"
          ? "You're already subscribed. Nothing more to do."
          : "Almost there — check your inbox and click the confirmation link."}
      </p>
    );
  }

  return (
    <div>
      <p className={cn("font-semibold", onDark ? "text-navy-foreground" : "text-foreground")}>
        Short notes on AI governance for boards.
      </p>
      <form onSubmit={submit} className="mt-3 flex flex-wrap gap-2" noValidate>
        <label htmlFor={onDark ? "newsletter-email-footer" : "newsletter-email"} className="sr-only">
          Email
        </label>
        <input
          id={onDark ? "newsletter-email-footer" : "newsletter-email"}
          type="email"
          autoComplete="email"
          required
          placeholder="Work email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={cn(
            "min-w-0 flex-1 rounded-md border px-3 py-2.5 text-sm outline-none focus:ring-1",
            onDark
              ? "border-white/25 bg-white/10 text-navy-foreground placeholder:text-navy-foreground/50 focus:border-gold focus:ring-gold"
              : "border-border bg-background focus:border-gold focus:ring-gold",
          )}
        />
        {/* Honeypot: left empty by people, filled by bots. */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor={onDark ? "newsletter-website-footer" : "newsletter-website"}>Website</label>
          <input
            id={onDark ? "newsletter-website-footer" : "newsletter-website"}
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-md bg-gold px-4 py-2.5 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Get new pieces by email"}
        </button>
      </form>
      {error && (
        <p className="mt-2 text-sm font-medium text-red-700" role="alert">
          {error}
        </p>
      )}
      {status === "error" && (
        <p className="mt-2 text-sm font-medium text-red-700" role="alert">
          Something went wrong. Please try again.
        </p>
      )}
      <p className={cn("mt-2 text-xs", onDark ? "text-navy-foreground/50" : "text-muted-foreground")}>
        Unsubscribe anytime.
      </p>
    </div>
  );
}
