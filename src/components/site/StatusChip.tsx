import { cn } from "@/lib/utils";
import type { CheckStatus } from "@/lib/check-data";

/**
 * The one status chip used everywhere a finding is labeled — the exposure
 * map sample, the check result, the saved result page. Structure carries
 * the meaning, not color alone: Confirmed is solid, Inferred is outlined,
 * Unknown is a dashed outline, and the label text is always shown.
 * `onDark` is the same structure on the navy exposure-map card.
 */
export function StatusChip({
  status,
  onDark = false,
}: {
  status: CheckStatus;
  onDark?: boolean;
}) {
  const styles: Record<CheckStatus, string> = onDark
    ? {
        Confirmed: "bg-gold text-gold-foreground",
        Inferred: "border border-gold/60 text-gold",
        Unknown: "border border-dashed border-white/35 text-navy-foreground/65",
      }
    : {
        Confirmed: "bg-navy text-navy-foreground",
        Inferred: "border border-navy/50 text-foreground",
        Unknown: "border border-dashed border-muted-foreground/60 text-muted-foreground",
      };
  return (
    <span
      className={cn(
        "inline-block shrink-0 rounded-full px-3 py-1 text-xs font-semibold",
        styles[status],
      )}
    >
      {status}
    </span>
  );
}
