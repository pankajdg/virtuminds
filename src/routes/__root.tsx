import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  type ErrorComponentProps,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-deep px-4 text-navy-foreground">
      <div className="max-w-md text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Virtuminds Advisory
        </p>
        <h1 className="mt-4 text-7xl font-bold">404</h1>
        <h2 className="mt-4 text-xl font-semibold">This page isn&rsquo;t on the inventory.</h2>
        <p className="mt-2 text-sm leading-relaxed text-navy-foreground/75">
          The page you&rsquo;re looking for doesn&rsquo;t exist or has been moved.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-gold px-5 py-3 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90"
          >
            Go to the homepage
          </Link>
          <Link
            to="/check"
            className="inline-flex items-center justify-center rounded-md border border-gold px-5 py-3 text-sm font-semibold text-gold transition-colors hover:bg-gold hover:text-gold-foreground"
          >
            Take the AI exposure check
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error as Error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

const PERSON_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://virtumindsadvisory.com/#pankaj-gupta",
  name: "Pankaj Gupta",
  jobTitle: "Founder, Virtuminds Advisory",
  description:
    "AI governance advisor for boards and executives. 24+ years in enterprise technology — 11 years running enterprise platform and compliance programs at Cisco, then 7 years advising Intuit's leadership at the executive level.",
  url: "https://virtumindsadvisory.com/",
  telephone: "+1-248-587-7776",
  sameAs: ["https://www.linkedin.com/in/pankajdgup/"],
  knowsAbout: [
    "AI governance",
    "AI strategy",
    "Board advisory",
    "AI risk management",
    "Cybersecurity risk",
    "NIST AI Risk Management Framework",
    "ISO 42001",
  ],
  alumniOf: [
    { "@type": "Organization", "name": "Cisco" },
    { "@type": "Organization", "name": "Intuit" },
  ],
};

const BUSINESS_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": "https://virtumindsadvisory.com/#virtuminds",
  name: "Virtuminds Advisory",
  legalName: "Virtuminds",
  description:
    "AI governance advisory for boards and executive teams: AI Governance Readiness Briefings, board and executive advisory, and AI risk due diligence for mid-market companies and PE portfolio companies.",
  url: "https://virtumindsadvisory.com/",
  telephone: "+1-248-587-7776",
  email: "hello@virtumindsadvisory.com",
  founder: { "@id": "https://virtumindsadvisory.com/#pankaj-gupta" },
  areaServed: "US",
  knowsAbout: [
    "AI governance",
    "Board AI oversight",
    "AI risk due diligence",
    "Shadow AI",
    "AI regulatory readiness",
  ],
  makesOffer: [
    {
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: "AI Governance Readiness Briefing" },
    },
    {
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: "Board & Executive Advisory" },
    },
    {
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: "AI Risk Due Diligence" },
    },
  ],
};

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Virtuminds | AI Governance Advisory for Boards & Executives" },
      { name: "description", content: "Board-level cybersecurity and AI risk advisory." },
      { property: "og:site_name", content: "Virtuminds" },

      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Poppins:wght@600;700&family=Inter:wght@400;500;600&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(PERSON_SCHEMA),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(BUSINESS_SCHEMA),
      },
      {
        defer: true,
        "data-domain": "virtumindsadvisory.com",
        src: "https://plausible.io/js/script.outbound-links.js",
      },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
