import { createFileRoute } from "@tanstack/react-router";
import { Search, ShieldCheck } from "lucide-react";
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
import type { OfferReport } from "@/lib/analysis/internship";
import { RISK_LABEL } from "@/lib/analysis/risk";
import { checkInternshipOffer } from "@/lib/api";
import { recordCheck } from "@/lib/store";

const TITLE = "Fake Internship & Placement Detector | CampusCyber";
const DESCRIPTION =
  "Paste an offer and see warning signs such as fees, odd links and unrealistic pay.";

export const Route = createFileRoute("/internship-detector")({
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
  const [input, setInput] = useState({ message: "", company: "", website: "" });
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<OfferReport | null>(null);

  const change = (key: keyof typeof input, value: string) => {
    setInput((current) => ({ ...current, [key]: value }));
    setError(undefined);
    setReport(null);
  };

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (input.message.trim().length < 20) {
      setError("Paste the offer message (at least 20 characters).");
      return;
    }
    setBusy(true);
    setReport(null);
    const result = await checkInternshipOffer(input);
    setReport(result);
    setBusy(false);
    recordCheck({
      module: "internship",
      title: input.company.trim() || "Internship offer",
      outcome: RISK_LABEL[result.level],
      suspicious: result.level !== "low",
    });
  }

  return (
    <>
      <PageHeader
        icon={<ModuleIcon module="internship" />}
        eyebrow="Security tool"
        title="Fake Internship & Placement Detector"
        description={DESCRIPTION}
      />
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="message">Offer message</Label>
            <Textarea
              id="message"
              rows={10}
              className="mt-1.5"
              disabled={busy}
              value={input.message}
              onChange={(e) => change("message", e.target.value)}
              placeholder="Paste the email or WhatsApp message here"
            />
            <FieldError message={error} />
          </div>
          <div>
            <Label htmlFor="company">Company name (optional)</Label>
            <Input
              id="company"
              className="mt-1.5"
              disabled={busy}
              value={input.company}
              onChange={(e) => change("company", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="website">Company website (optional)</Label>
            <Input
              id="website"
              className="mt-1.5"
              disabled={busy}
              value={input.website}
              onChange={(e) => change("website", e.target.value)}
            />
          </div>
          <Button type="submit" disabled={busy}>
            Analyze Offer
          </Button>
        </form>
        <div className="space-y-4" aria-live="polite">
          {busy ? (
            <AnalyzingCard
              title="Analyzing offer"
              steps={["Checking the message", "Checking links"]}
            />
          ) : report ? (
            <>
              <SampleBanner />
              <RiskGauge score={report.score} level={report.level} />
              <p className="text-center text-sm">{report.summary}</p>
              {report.websiteReport ? (
                <LinkReportCard report={report.websiteReport} title="Company website" />
              ) : null}
              {report.linkReports.map((link, index) => (
                <LinkReportCard key={index} report={link} title="Link in message" />
              ))}
              <IndicatorList indicators={report.indicators} />
              <AdviceCard
                title="What to do next"
                icon={<ShieldCheck aria-hidden />}
                items={report.recommendations}
              />
            </>
          ) : (
            <EmptyResult
              icon={<Search aria-hidden />}
              title="No result yet"
              text="Paste an offer and select Analyze Offer."
            />
          )}
        </div>
      </div>
    </>
  );
}
