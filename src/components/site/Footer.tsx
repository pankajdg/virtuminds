import { BRAND, CONTACT_EMAIL, LINKEDIN_URL, PHONE_DISPLAY, PHONE_HREF } from "@/lib/site";
import logoWhite from "@/assets/virtuminds-logo-white.png";
import { NewsletterSignup } from "@/components/site/NewsletterSignup";

export function Footer() {
  return (
    <footer className="bg-navy-deep py-12 text-navy-foreground">
      <div className="section-shell mb-10 border-b border-white/10 pb-10">
        <div className="max-w-xl">
          <NewsletterSignup onDark source="footer" />
        </div>
      </div>
      <div className="section-shell flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <img src={logoWhite} alt={`${BRAND} logo`} className="h-12 w-auto" />
          <div>
            <p className="font-display text-lg font-semibold">{BRAND}</p>
            <p className="mt-1 text-sm text-navy-foreground/60">
              AI governance advisory for boards and executives.
            </p>
            <p className="mt-1 text-sm text-navy-foreground/60">Founded by Pankaj Gupta.</p>
            <p className="mt-1 text-sm text-navy-foreground/60">
              Based in the San Francisco Bay Area.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 text-sm sm:items-end">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-gold">
              {CONTACT_EMAIL}
            </a>
            <span className="text-navy-foreground/30" aria-hidden="true">
              ·
            </span>
            <a href={PHONE_HREF} className="hover:text-gold">
              {PHONE_DISPLAY}
            </a>
          </div>
          <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="hover:text-gold">
            LinkedIn
          </a>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <a href="/#contact" className="hover:text-gold">
              Contact
            </a>
            <span className="text-navy-foreground/30" aria-hidden="true">
              ·
            </span>
            <a href="/privacy" className="hover:text-gold">
              Privacy
            </a>
            <span className="text-navy-foreground/30" aria-hidden="true">
              ·
            </span>
            <a href="/terms" className="hover:text-gold">
              Terms
            </a>
          </div>
          <p className="text-navy-foreground/50">
            © {new Date().getFullYear()} {BRAND}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
