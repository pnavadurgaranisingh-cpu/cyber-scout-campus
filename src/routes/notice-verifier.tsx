import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, FileSearch, FileWarning, ListChecks, SearchX } from "lucide-react";
import { useState, type FormEvent } from "react";

import { ModuleIcon } from "@/components/site/ModuleIcon";
import { PageHeader } from "@/components/site/PageHeader";
import { AdviceCard } from "@/components/tools/AdviceCard";
import { AnalyzingCard, EmptyResult, FieldError, FileDropzone } from "@/components/tools/form-bits";
import { SampleBanner } from "@/components/tools/SampleBanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SAMPLE_COLLEGE_NAME, SAMPLE_NOTICES } from "@/data/notices";
import { formatNoticeDate, NOTICE_STATUS_LABEL, type NoticeReport, type NoticeStatus } from "@/lib/analysis/notice";
import { checkNotice } from "@/lib/api";
import { extractNoticeText, MAX_UPLOAD_BYTES, NOTICE_ACCEPT } from "@/lib/files";
import { createSampleNoticeFile, SAMPLE_NOTICE_FILES, type SampleNotice } from "@/lib/samples";
import { recordCheck } from "@/lib/store";
import { cn } from "@/lib/utils";

const TITLE = "Fake College Notice Detector | CampusCyber";
const DESCRIPTION = "Upload a notice and compare its ID against a sample list of official college notices.";

export const Route = createFileRoute("/notice-verifier")({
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

const STATUS_STYLE: Record<NoticeStatus, string> = {
  verified: "border-success/40 bg-success/10 text-success",
  not_found: "border-border bg-muted text-foreground",
  manual: "border-warning/40 bg-warning/10 text-warning",
};
const STATUS_ICON = { verified: BadgeCheck, not_found: SearchX, manual: FileWarning } as const;
const STATUS_HEADLINE: Record<NoticeStatus, string> = {
  verified: "This notice matches the sample registry.",
  not_found: "This notice ID is not in the sample registry. It is unverified, not proven fake.",
  manual: "The ID exists, but this copy could not be confirmed. Check it with the college.",
};

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 py-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-words">{value ?? <span className="text-muted-foreground">Could not be read</span>}</dd>
    </div>
  );
}

function Page() {
  const [file, setFile] = useState<File | null>(null);
  const [noticeId, setNoticeId] = useState("");
  const [fileError, setFileError] = useState<string>();
  const [idError, setIdError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<NoticeReport | null>(null);
  const [text, setText] = useState<string | null>(null);

  function pickFile(next: File) {
    setReport(null);
    const isPdf = next.type === "application/pdf" || next.name.toLowerCase().endsWith(".pdf");
    if (!isPdf && !next.type.startsWith("image/")) {
      setFileError("Upload an image (PNG, JPG, WebP) or a PDF of the notice.");
      return;
    }
    if (next.size > MAX_UPLOAD_BYTES) {
      setFileError("This file is larger than 10 MB. Upload a smaller one.");
      return;
    }
    setFileError(undefined);
    setFile(next);
  }

  async function loadSample(sample: SampleNotice) {
    setFileError(undefined);
    setIdError(undefined);
    setReport(null);
    setFile(await createSampleNoticeFile(sample));
    setNoticeId(sample.reference);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (noticeId.trim().length < 4) {
      setIdError("Enter the notice ID or reference number printed on the notice.");
      return;
    }
    setBusy(true);
    setReport(null);
    let extracted: string | null = null;
    if (file) {
      try {
        extracted = await extractNoticeText(file);
      } catch {
        extracted = null;
      }
    }
    const result = await checkNotice({ enteredId: noticeId, extractedText: extracted, fileProvided: file !== null });
    setText(extracted);
    setReport(result);
    setBusy(false);
    recordCheck({
      module: "notice",
      title: result.enteredId,
      outcome: NOTICE_STATUS_LABEL[result.status],
      suspicious: result.status === "manual" && !!extracted,
    });
  }

  const StatusIcon = report ? STATUS_ICON[report.status] : null;

  return (
    <>
      <PageHeader icon={<ModuleIcon module="notice" />} eyebrow="Security tool" title="Fake College Notice Detector" description={DESCRIPTION} />
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div className="space-y-6">
          <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-card" noValidate>
            <div>
              <FileDropzone
                accept={NOTICE_ACCEPT}
                label="Upload the notice"
                hint="Image or PDF, up to 10 MB. The file stays in your browser."
                fileName={file?.name ?? null}
                onFile={pickFile}
                disabled={busy}
              />
              <FieldError message={fileError} />
            </div>
            <div>
              <Label htmlFor="notice-id">Notice ID or reference number</Label>
              <Input
                id="notice-id"
                className="mt-1.5 font-mono"
                disabled={busy}
                value={noticeId}
                placeholder="CCIT/EXAM/2026/014"
                onChange={(e) => {
                  setNoticeId(e.target.value);
                  setIdError(undefined);
                  setReport(null);
                }}
              />
              <FieldError message={idError} />
            </div>
            <Button type="submit" disabled={busy}>
              Verify Notice
            </Button>
          </form>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <p className="text-sm font-semibold">Try a sample notice</p>
            <p className="mt-1 text-xs text-muted-foreground">Fills in a demo notice image and its reference number.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {SAMPLE_NOTICE_FILES.map((sample) => (
                <button
                  key={sample.key}
                  type="button"
                  disabled={busy}
                  onClick={() => void loadSample(sample)}
                  className="card-lift cursor-pointer rounded-xl border border-border bg-muted/40 p-3 text-left disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="block text-sm font-semibold">{sample.label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{sample.note}</span>
                </button>
              ))}
            </div>
            <details className="mt-5 text-sm">
              <summary className="cursor-pointer font-semibold text-primary">Sample official notices ({SAMPLE_COLLEGE_NAME})</summary>
              <ul className="mt-3 space-y-2">
                {SAMPLE_NOTICES.map((notice) => (
                  <li key={notice.id} className="rounded-lg bg-muted/40 px-3 py-2">
                    <span className="font-mono text-xs text-primary">{notice.id}</span>
                    <span className="block text-sm">{notice.title}</span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>

        <div className="space-y-4" aria-live="polite">
          {busy ? (
            <AnalyzingCard
              title="Verifying notice"
              steps={[file ? "Reading text from the file (this can take a moment)" : "No file uploaded", "Comparing with the sample registry"]}
            />
          ) : report && StatusIcon ? (
            <>
              <SampleBanner>
                The registry is a sample list for a demo college. Confirm real notices with your own college office.
              </SampleBanner>
              <div className={cn("animate-pop rounded-2xl border p-6", STATUS_STYLE[report.status])}>
                <div className="flex items-center gap-3">
                  <StatusIcon className="size-8 shrink-0" aria-hidden />
                  <div>
                    <p className="text-xs font-medium uppercase tracking-widest opacity-80">Result</p>
                    <p className="text-2xl font-bold" data-testid="notice-status">
                      {NOTICE_STATUS_LABEL[report.status]}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-foreground/90">{STATUS_HEADLINE[report.status]}</p>
              </div>

              <AdviceCard
                title={report.status === "verified" ? "Why it is verified" : "Why it could not be verified"}
                icon={<FileSearch aria-hidden />}
                items={report.reasons}
              />

              <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                <h3 className="text-lg font-semibold">Read from your upload</h3>
                <dl className="mt-3 divide-y divide-border">
                  <Row label="Title" value={report.extracted.title} />
                  <Row label="Date" value={report.extracted.date ? formatNoticeDate(report.extracted.date) : null} />
                  <Row label="Reference" value={report.extracted.referenceId} />
                </dl>
                {report.extracted.details.length > 0 ? (
                  <>
                    <p className="mt-4 text-sm font-semibold">Important details</p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/90">
                      {report.extracted.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
                {text ? (
                  <details className="mt-4 text-sm">
                    <summary className="cursor-pointer font-semibold text-primary">Show all extracted text</summary>
                    <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-muted/60 p-3 text-xs whitespace-pre-wrap">{text}</pre>
                  </details>
                ) : null}
              </div>

              {report.matched ? (
                <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                  <h3 className="text-lg font-semibold">Sample registry entry</h3>
                  <dl className="mt-3 divide-y divide-border">
                    <Row label="Notice ID" value={report.matched.id} />
                    <Row label="Title" value={report.matched.title} />
                    <Row label="Issued on" value={formatNoticeDate(report.matched.date)} />
                    <Row label="Issued by" value={report.matched.department} />
                    <Row label="Summary" value={report.matched.summary} />
                  </dl>
                </div>
              ) : null}

              <AdviceCard title="What to do next" icon={<ListChecks aria-hidden />} items={report.nextSteps} />
            </>
          ) : (
            <EmptyResult
              icon={<FileSearch aria-hidden />}
              title="No notice checked yet"
              text="Upload a notice, enter its ID and select Verify Notice."
            />
          )}
        </div>
      </div>
    </>
  );
}
