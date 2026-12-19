import { FlaskConical } from "lucide-react";

/** Shown on every result so a demo outcome is never mistaken for a real security check. */
export function SampleBanner({ children }: { children?: React.ReactNode }) {
  return (
    <div
      className="flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm"
      data-testid="sample-banner"
    >
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <p className="leading-relaxed text-foreground/90">
        <span className="font-semibold text-primary">Sample result. </span>
        {children ??
          "This was produced by simple demo rules in your browser. It is not a real security verification — always confirm through official channels."}
      </p>
    </div>
  );
}
