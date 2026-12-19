import { Globe, ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";

import { URL_VERDICT_LABEL, type UrlReport, type UrlVerdict } from "@/lib/analysis/url";
import { cn } from "@/lib/utils";

const VERDICT_STYLE: Record<UrlVerdict, string> = {
  recognised: "border-success/40 bg-success/10 text-success",
  unverified: "border-border bg-muted text-foreground",
  suspicious: "border-destructive/40 bg-destructive/10 text-destructive",
};

const VERDICT_ICON = { recognised: ShieldCheck, unverified: ShieldQuestion, suspicious: ShieldAlert } as const;

/** Shows where a link really goes: the domain in large type, then any warning signs. */
export function LinkReportCard({ report, title = "Link checked" }: { report: UrlReport; title?: string }) {
  const Icon = VERDICT_ICON[report.verdict];
  return (
    <div className="rounded-xl border border-border bg-muted/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          <Globe className="size-3.5" aria-hidden /> {title}
        </p>
        <span
          className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold", VERDICT_STYLE[report.verdict])}
          data-testid="link-verdict"
        >
          <Icon className="size-3.5" aria-hidden /> {URL_VERDICT_LABEL[report.verdict]}
        </span>
      </div>
      <p className="mt-3 font-mono text-lg font-semibold break-all text-primary" data-testid="link-domain">
        {report.domain ?? report.input}
      </p>
      {report.href ? <p className="mt-1 font-mono text-xs break-all text-muted-foreground">{report.href}</p> : null}
      <p className="mt-3 text-sm leading-relaxed text-foreground/85">{report.summary}</p>
      {report.flags.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {report.flags.map((flag) => (
            <li key={flag.id} className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-sm">
              <span className="font-semibold text-warning">{flag.label}. </span>
              <span className="text-foreground/85">{flag.detail}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
