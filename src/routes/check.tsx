import { createFileRoute } from "@tanstack/react-router";
import { FloatingNav } from "@/components/site/FloatingNav";
import { ExposureCheck } from "@/components/site/ExposureCheck";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/check")({
  head: () => ({
    meta: [
      { title: "AI exposure check — Virtuminds" },
      {
        name: "description",
        content:
          "Ten questions that show a director or executive which parts of their company's AI use they could evidence, and which they could not. About 5 minutes.",
      },
      { property: "og:title", content: "AI exposure check — Virtuminds" },
      {
        property: "og:description",
        content:
          "Ten questions, about five minutes: what could you show if asked about your company's AI?",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://virtumindsadvisory.com/check" },
    ],
    links: [{ rel: "canonical", href: "https://virtumindsadvisory.com/check" }],
  }),

  component: CheckPage,
});

function CheckPage() {
  return (
    <main>
      <FloatingNav />
      <div className="pt-28">
        <ExposureCheck />
      </div>
      <Footer />
    </main>
  );
}
