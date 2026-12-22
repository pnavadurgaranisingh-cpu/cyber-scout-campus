import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, QrCode, ShieldAlert, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { ModuleIcon } from "@/components/site/ModuleIcon";
import { PageHeader } from "@/components/site/PageHeader";
import { AdviceCard } from "@/components/tools/AdviceCard";
import { AnalyzingCard, EmptyResult, FieldError, FileDropzone } from "@/components/tools/form-bits";
import { LinkReportCard } from "@/components/tools/LinkReportCard";
import { RiskGauge } from "@/components/tools/RiskGauge";
import { SampleBanner } from "@/components/tools/SampleBanner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { URL_VERDICT_LABEL, type UrlReport } from "@/lib/analysis/url";
import { checkQrDestination } from "@/lib/api";
import { decodeQrImage, MAX_UPLOAD_BYTES } from "@/lib/files";
import { createSampleQrFile, SAMPLE_QRS } from "@/lib/samples";
import { recordCheck } from "@/lib/store";

const TITLE = "College QR Code Safety Checker | CampusCyber";
const DESCRIPTION = "Upload a QR code and preview exactly where it leads before you open anything.";

export const Route = createFileRoute("/qr-checker")({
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

function adviceFor(report: UrlReport): string[] {
  if (!report.valid) {
    return ["This code holds plain text, not a link. Read it, but do not follow instructions in it without checking the source."];
  }
  const items: string[] = [];
  if (report.verdict === "suspicious") {
    items.push("Do not open this link until someone official confirms it.");
    items.push("Ask the organiser, department or notice board owner for the full official address.");
  } else if (report.verdict === "unverified") {
    items.push("CampusCyber does not know this site. Confirm the address with the person or office that shared the code.");
  } else {
    items.push("The domain is on the sample known list, but still read the full address before you continue.");
  }
  items.push("Check that the QR code is not a sticker placed over another code on a poster.");
  items.push("Never enter passwords, OTPs or UPI PINs on a page you reached by scanning a code.");
  return items;
}

function Page() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<{ content: string; report: UrlReport } | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  async function handleFile(file: File) {
    setError(undefined);
    setResult(null);
    setConfirmed(false);
    if (!file.type.startsWith("image/")) {
      setError("Upload an image of the QR code (PNG, JPG or WebP).");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError("This image is larger than 10 MB. Upload a smaller one.");
      return;
    }
    setFileName(file.name);
    setPreview(URL.createObjectURL(file));
    setBusy(true);
    try {
      const content = await decodeQrImage(file);
      if (!content) {
        setError("No QR code could be read in this image. Try a sharper, closer photo.");
        return;
      }
      const report = await checkQrDestination(content);
      setResult({ content, report });
      recordCheck({
        module: "qr",
        title: report.domain ?? "QR code text",
        outcome: report.valid ? URL_VERDICT_LABEL[report.verdict] : "Text only",
        suspicious: report.valid && report.verdict === "suspicious",
      });
    } catch {
      setError("This image could not be read. Try another file.");
    } finally {
      setBusy(false);
    }
  }

  async function trySample(content: string) {
    await handleFile(await createSampleQrFile(content));
  }

  const report = result?.report ?? null;

  return (
    <>
      <PageHeader icon={<ModuleIcon module="qr" />} eyebrow="Security tool" title="College QR Code Safety Checker" description={DESCRIPTION} />
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-card">
          <div>
            <FileDropzone
              accept="image/png,image/jpeg,image/webp"
              label="Upload a QR code image"
              hint="PNG, JPG or WebP, up to 10 MB. The image stays in your browser."
              fileName={fileName}
              onFile={(file) => void handleFile(file)}
              disabled={busy}
            />
            <FieldError message={error} />
          </div>
          {preview ? (
            <img
              src={preview}
              alt="Uploaded QR code"
              className="mx-auto max-h-56 rounded-xl border border-border bg-white p-2"
            />
          ) : null}
          <div>
            <p className="text-sm font-semibold">No QR code at hand? Try a sample</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {SAMPLE_QRS.map((sample) => (
                <button
                  key={sample.content}
                  type="button"
                  disabled={busy}
                  onClick={() => void trySample(sample.content)}
                  className="card-lift cursor-pointer rounded-xl border border-border bg-muted/40 p-3 text-left disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="block text-sm font-semibold">{sample.label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{sample.note}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4" aria-live="polite">
          {busy ? (
            <AnalyzingCard title="Scanning QR code" steps={["Reading the code", "Checking the destination"]} />
          ) : result && report ? (
            <>
              <SampleBanner />
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Text inside the QR code</p>
                <p className="mt-2 font-mono text-sm break-all" data-testid="qr-content">
                  {result.content}
                </p>
              </div>
              {report.valid ? (
                <>
                  <LinkReportCard report={report} title="Destination" />
                  <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                    <RiskGauge score={report.score} level={report.level} label={URL_VERDICT_LABEL[report.verdict]} />
                  </div>
                </>
              ) : (
                <p className="rounded-xl border border-border bg-muted/40 p-4 text-sm leading-relaxed">
                  This QR code does not contain a web address, so there is no destination to check.
                </p>
              )}
              <AdviceCard
                title="Before you continue"
                icon={report.verdict === "suspicious" ? <ShieldAlert aria-hidden /> : <ShieldCheck aria-hidden />}
                items={adviceFor(report)}
              />
              {report.valid && report.isWeb && report.href ? (
                <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                  <h3 className="text-lg font-semibold">Preview step</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    CampusCyber never opens scanned links for you. Read the destination above first.
                  </p>
                  <label htmlFor="confirm" className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
                    <Checkbox
                      id="confirm"
                      className="mt-0.5"
                      checked={confirmed}
                      onCheckedChange={(value) => setConfirmed(value === true)}
                    />
                    <span>
                      I have read the destination <span className="font-mono font-semibold text-primary">{report.domain}</span> and
                      I expected this site.
                    </span>
                  </label>
                  {confirmed ? (
                    <Button asChild className="mt-4" variant={report.verdict === "suspicious" ? "destructive" : "default"}>
                      <a href={report.href} target="_blank" rel="noopener noreferrer nofollow">
                        <ExternalLink /> {report.verdict === "suspicious" ? "Open anyway in a new tab" : "Open in a new tab"}
                      </a>
                    </Button>
                  ) : (
                    <Button className="mt-4" disabled>
                      <ExternalLink /> Open in a new tab
                    </Button>
                  )}
                </div>
              ) : null}
            </>
          ) : (
            <EmptyResult
              icon={<QrCode aria-hidden />}
              title="No QR code scanned yet"
              text="Upload a QR code image or pick a sample to see where it leads."
            />
          )}
        </div>
      </div>
    </>
  );
}
