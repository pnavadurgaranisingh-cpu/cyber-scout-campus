import { createFileRoute } from "@tanstack/react-router";
import { Landmark, Search, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { ModuleIcon } from "@/components/site/ModuleIcon";
import { PageHeader } from "@/components/site/PageHeader";
import { AdviceCard } from "@/components/tools/AdviceCard";
import { AnalyzingCard, EmptyResult, FieldError } from "@/components/tools/form-bits";
import { IndicatorList } from "@/components/tools/IndicatorList";
import { LinkReportCard } from "@/components/tools/LinkReportCard";
import { RiskGauge } from "@/components/tools/RiskGauge";
import { SampleBanner } from "@/components/tools/SampleBanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RISK_LABEL } from "@/lib/analysis/risk";
import type { ScholarshipReport } from "@/lib/analysis/scholarship";
import { checkScholarship } from "@/lib/api";
import { recordCheck } from "@/lib/store";

const TITLE = "Fake Scholarship Detector | CampusCyber";
const DESCRIPTION = "Check a scholarship message for fake fees, false eligibility claims and suspicious links.";

const SAMPLE = {
  name: "PM Merit Scholarship 2026",
  link: "http://pm-scholarship-gov.xyz/claim",
  message:
    "Congratulations! You have been selected for the PM Merit Scholarship 2026 worth Rs. 75,000. All students are eligible, no documents required. Pay a processing fee of Rs. 499 within 24 hours to release the amount. Share your bank account details and OTP on WhatsApp: 9XXXXXXXXX. Apply now: http://pm-scholarship-gov.xyz/claim",
};

export const Route = createFileRoute("/scholarship-detector")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const [input, setInput] = useState({ message: "", name: "", link: "" });
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<ScholarshipReport | null>(null);

  const change = (key: keyof typeof input, value: string) => {
    setInput((current) => ({ ...current, [key]: value }));
    setError(undefined);
    setReport(null);
  };

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (input.message.trim().length < 20) {
      setError("Paste the scholarship message (at least 20 characters).");
      return;
    }
    setBusy(true);
    setReport(null);
    const result = await checkScholarship(input);
    setReport(result);
    setBusy(false);
    recordCheck({
      module: "scholarship",
      title: input.name.trim() || "Scholarship message",
      outcome: RISK_LABEL[result.level],
      suspicious: result.level !== "low",
    });
  }

  return (
    <>
      <PageHeader
        icon={<ModuleIcon module="scholarship" />}
        eyebrow="Security tool"
        title="Fake Scholarship Detector"
        description={DESCRIPTION}
      />
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card" noValidate>
          <div>
            <Label htmlFor="message">Scholarship message</Label>
            <Textarea
              id="message"
              rows={10}
              className="mt-1.5"
              disabled={busy}
              value={input.message}
              onChange={(e) => change("message", e.target.value)}
              placeholder="Paste the announcement, email or WhatsApp message here"
            />
            <FieldError message={error} />
          </div>
          <div>
            <Label htmlFor="name">Scholarship name (optional)</Label>
            <Input id="name" className="mt-1.5" disabled={busy} value={input.name} onChange={(e) => change("name", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="link">Application link (optional)</Label>
            <Input
              id="link"
              className="mt-1.5"
              disabled={busy}
              value={input.link}
              onChange={(e) => change("link", e.target.value)}
              placeholder="https://"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={busy}>
              Verify Scholarship
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => {
                setInput(SAMPLE);
                setError(undefined);
                setReport(null);
              }}
            >
              Fill a sample message
            </Button>
          </div>
        </form>
        <div className="space-y-4" aria-live="polite">
          {busy ? (
            <AnalyzingCard title="Checking scholarship" steps={["Checking the message", "Checking links"]} />
          ) : report ? (
            <>
              <SampleBanner />
              <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                <RiskGauge score={report.score} level={report.level} />
                <p className="mt-4 text-center text-sm leading-relaxed">{report.summary}</p>
              </div>
              {report.linkReport?.valid ? <LinkReportCard report={report.linkReport} title="Application link" /> : null}
              {report.linkReports.map((link, index) => (
                <LinkReportCard key={index} report={link} title="Link in message" />
              ))}
              <IndicatorList indicators={report.indicators} />
              <AdviceCard title="What to do next" icon={<ShieldCheck aria-hidden />} items={report.recommendations} />
              <AdviceCard
                title="How to verify officially"
                icon={<Landmark aria-hidden />}
                items={report.verificationSteps}
              />
            </>
          ) : (
            <EmptyResult
              icon={<Search aria-hidden />}
              title="No result yet"
              text="Paste a scholarship message and select Verify Scholarship."
            />
          )}
        </div>
      </div>
    </>
  );
}
