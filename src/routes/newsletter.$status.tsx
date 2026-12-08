import { createFileRoute } from "@tanstack/react-router";
import { FloatingNav } from "@/components/site/FloatingNav";
import { Footer } from "@/components/site/Footer";

const COPY: Record<string, { title: string; body: string }> = {
  confirmed: {
    title: "You're subscribed.",
    body: "Short notes on AI governance for boards will land in your inbox as they're published. You can unsubscribe from any email.",
  },
  unsubscribed: {
    title: "You're unsubscribed.",
    body: "You won't receive the newsletter anymore. If that was a mistake, you can sign up again from the Insights page.",
  },
  invalid: {
    title: "That link didn't work.",
    body: "It may have expired or been typed wrong. You can sign up again from the Insights page.",
  },
};

export const Route = createFileRoute("/newsletter/$status")({
  head: () => ({
    meta: [
      { title: "Newsletter — Virtuminds" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NewsletterStatusPage,
});

function NewsletterStatusPage() {
  const { status } = Route.useParams();
  const copy = COPY[status] ?? COPY.invalid;
  return (
    <main>
      <FloatingNav />
      <section className="bg-background pb-20 pt-40">
        <div className="section-shell max-w-3xl">
          <p className="eyebrow">Newsletter</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{copy.title}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{copy.body}</p>
          <a
            href="/insights"
            className="mt-8 inline-block rounded-md bg-gold px-6 py-3.5 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90"
          >
            Read the latest pieces
          </a>
        </div>
      </section>
      <Footer />
    </main>
  );
}
