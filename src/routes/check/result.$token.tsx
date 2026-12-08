import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FloatingNav } from "@/components/site/FloatingNav";
import { CheckResult } from "@/components/site/CheckResult";
import { Footer } from "@/components/site/Footer";
import type { CheckStatus } from "@/lib/check-data";

export const Route = createFileRoute("/check/result/$token")({
  head: () => ({
    meta: [
      { title: "Your AI exposure check result — Virtuminds" },
      {
        name: "description",
        content: "Your saved AI exposure check result: what you could evidence, and what you could not.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),

  component: CheckResultPage,
});

function CheckResultPage() {
  const { token } = Route.useParams();
  const [state, setState] = useState<
    | { kind: "loading" }
    | { kind: "not-found" }
    | { kind: "ready"; answers: (CheckStatus | null)[] }
  >({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `/.netlify/functions/check?token=${encodeURIComponent(token)}`,
        );
        if (!res.ok) throw new Error("not found");
        const data = (await res.json()) as { answers?: unknown };
        if (!Array.isArray(data.answers) || data.answers.length !== 10) {
          throw new Error("bad data");
        }
        if (!cancelled) {
          setState({ kind: "ready", answers: data.answers as CheckStatus[] });
        }
      } catch {
        if (!cancelled) setState({ kind: "not-found" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <main>
      <FloatingNav />
      <div className="pt-28">
        <section className="bg-background py-16 lg:py-20">
          <div className="section-shell max-w-3xl">
            {state.kind === "loading" && (
              <p className="leading-relaxed text-muted-foreground">Loading your result…</p>
            )}
            {state.kind === "not-found" && (
              <>
                <h1 className="text-3xl font-bold sm:text-4xl">Result not found.</h1>
                <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
                  That link doesn&rsquo;t match a saved check result. It may have been typed
                  wrong, or the result may have been removed.
                </p>
                <a
                  href="/check"
                  className="mt-8 inline-block rounded-md bg-gold px-6 py-3.5 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90"
                >
                  Take the check
                </a>
              </>
            )}
            {state.kind === "ready" && <CheckResult answers={state.answers} />}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
