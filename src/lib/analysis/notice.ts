import type { OfficialNotice } from "@/data/notices";

export type NoticeStatus = "verified" | "not_found" | "manual";

export const NOTICE_STATUS_LABEL: Record<NoticeStatus, string> = {
  verified: "Verified",
  not_found: "Not Found",
  manual: "Needs Manual Verification",
};

export interface ExtractedNotice {
  title: string | null;
  /** ISO date when one could be read, otherwise null. */
  date: string | null;
  referenceId: string | null;
  details: string[];
}

export interface NoticeReport {
  status: NoticeStatus;
  enteredId: string;
  matched: OfficialNotice | null;
  extracted: ExtractedNotice;
  /** Plain-language reasons for the status. */
  reasons: string[];
  nextSteps: string[];
}

const MONTHS = [
  "january", "february", "march", "april", "may", "june", "july", "august", "september",
  "october", "november", "december",
];

/** Makes IDs comparable despite spacing, case and common OCR slips (O/0, I/1). */
export function normalizeNoticeId(id: string): string {
  return id
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/[\\|_–—-]/g, "/")
    .replace(/\/+/g, "/")
    .replace(/^\/|\/$/g, "");
}

function looseId(id: string): string {
  return normalizeNoticeId(id).replace(/O/g, "0").replace(/[IL]/g, "1").replace(/[^A-Z0-9]/g, "");
}

function iso(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 2000 || year > 2100) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function monthIndex(name: string): number {
  const short = name.toLowerCase().slice(0, 3);
  return MONTHS.findIndex((month) => month.startsWith(short)) + 1;
}

/** Finds every date written in the text, as ISO strings. */
export function extractDates(text: string): string[] {
  const dates: string[] = [];
  const push = (value: string | null) => {
    if (value && !dates.includes(value)) dates.push(value);
  };
  for (const match of text.matchAll(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{4})\b/g)) {
    push(iso(Number(match[3]), Number(match[2]), Number(match[1])));
  }
  const monthNames = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
  for (const match of text.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${monthNames}\\.?,?\\s+(\\d{4})\\b`, "gi"))) {
    push(iso(Number(match[3]), monthIndex(match[2] ?? ""), Number(match[1])));
  }
  for (const match of text.matchAll(new RegExp(`\\b${monthNames}\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`, "gi"))) {
    push(iso(Number(match[3]), monthIndex(match[1] ?? ""), Number(match[2])));
  }
  return dates;
}

function extractReference(text: string): string | null {
  const labelled = text.match(
    /(?:ref(?:erence)?\.?\s*(?:no\.?|number|id)?|notice\s*(?:id|no\.?|number)|circular\s*(?:no\.?|number))\s*[:.#-]?\s*([A-Z0-9][A-Z0-9/\\._-]{4,})/i,
  );
  if (labelled?.[1]) return labelled[1].replace(/[.,;]+$/, "");
  const pattern = text.match(/\b[A-Z]{2,6}\/[A-Z]{2,6}\/\d{4}\/\d{1,4}\b/);
  return pattern?.[0] ?? null;
}

function extractTitle(lines: string[]): string | null {
  const subject = lines.find((line) => /^(subject|sub|title)\s*[:.-]/i.test(line));
  if (subject) return subject.replace(/^(subject|sub|title)\s*[:.-]\s*/i, "").trim() || null;
  const headingIndex = lines.findIndex((line) => /^(notice|circular|office order|notification)$/i.test(line));
  const candidates = (headingIndex >= 0 ? lines.slice(headingIndex + 1) : lines).filter(
    (line) => line.split(/\s+/).length >= 3 && !/^(ref|date|reference|notice (id|no))/i.test(line),
  );
  return candidates[0] ?? null;
}

const DETAIL_WORDS = /(last date|deadline|venue|time|commence|begin|closes?|fee|portal|contact|submit|schedule|hall ticket|from\s+\d)/i;

/** Pulls the title, date, reference number and key lines out of raw notice text. */
export function parseNoticeText(text: string): ExtractedNotice {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 2);
  const dateLine = lines.find((line) => /^date\s*[:.-]/i.test(line));
  const dates = extractDates(dateLine ?? "").concat(extractDates(text));
  const title = extractTitle(lines);
  const details = lines
    .filter((line) => DETAIL_WORDS.test(line) && line !== title && line.length > 20 && !/^(subject|sub)\s*[:.-]/i.test(line))
    .slice(0, 4);
  return { title, date: dates[0] ?? null, referenceId: extractReference(text), details };
}

function titleOverlap(officialTitle: string, text: string): number {
  const haystack = text.toLowerCase();
  const words = officialTitle
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3);
  if (words.length === 0) return 0;
  return words.filter((word) => haystack.includes(word)).length / words.length;
}

export function formatNoticeDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const name = MONTHS[(month ?? 1) - 1] ?? "";
  return `${day ?? ""} ${name.charAt(0).toUpperCase()}${name.slice(1)} ${year ?? ""}`.trim();
}

export interface NoticeInput {
  enteredId: string;
  /** Text read from the uploaded file, or null when no file / nothing readable. */
  extractedText: string | null;
  fileProvided: boolean;
}

/**
 * Compares a notice against the sample official registry.
 * A notice we cannot match is "Not Found" or "Needs Manual Verification" —
 * never labelled fake.
 */
export function verifyNotice(input: NoticeInput, registry: OfficialNotice[]): NoticeReport {
  const text = input.extractedText?.trim() ?? "";
  const extracted: ExtractedNotice = text
    ? parseNoticeText(text)
    : { title: null, date: null, referenceId: null, details: [] };
  const entered = normalizeNoticeId(input.enteredId);
  const matched = registry.find((notice) => looseId(notice.id) === looseId(entered)) ?? null;
  const officeSteps = [
    "Check the notice board on the official college website or student portal.",
    "Ask the issuing department or your class coordinator to confirm the notice.",
    "Do not pay fees or share personal details based on this notice until it is confirmed.",
  ];

  if (!matched) {
    return {
      status: "not_found",
      enteredId: entered,
      matched: null,
      extracted,
      reasons: [
        `The notice ID "${entered}" is not in the sample registry of official notices.`,
        "This does not prove the notice is fake — it may be new, issued by another office, or the ID may contain a typing mistake.",
      ],
      nextSteps: ["Re-check the notice ID for typing errors.", ...officeSteps],
    };
  }

  const reasons: string[] = [];
  if (!input.fileProvided) {
    reasons.push("The notice ID exists in the sample registry, but no notice file was uploaded to compare against it.");
  } else if (!text) {
    reasons.push("The notice ID exists in the sample registry, but no readable text could be extracted from the uploaded file.");
  } else {
    if (extracted.referenceId && looseId(extracted.referenceId) !== looseId(matched.id)) {
      reasons.push(
        `The reference number printed on the uploaded notice ("${extracted.referenceId}") is different from the ID you entered.`,
      );
    }
    const overlap = titleOverlap(matched.title, text);
    if (overlap < 0.6) {
      reasons.push(
        `The uploaded notice does not match the official title on record for this ID ("${matched.title}").`,
      );
    }
    const dates = extractDates(text);
    if (extracted.date && !dates.includes(matched.date)) {
      reasons.push(
        `The date on the uploaded notice (${formatNoticeDate(extracted.date)}) differs from the official issue date (${formatNoticeDate(matched.date)}).`,
      );
    }
  }

  if (reasons.length > 0) {
    return {
      status: "manual",
      enteredId: entered,
      matched,
      extracted,
      reasons,
      nextSteps: [
        "Compare your copy with the official version published by the issuing department.",
        ...officeSteps,
      ],
    };
  }

  return {
    status: "verified",
    enteredId: entered,
    matched,
    extracted,
    reasons: [
      "The notice ID matches an entry in the sample registry.",
      "The title and date read from the uploaded notice agree with the registry entry.",
    ],
    nextSteps: [
      "Follow instructions only through the official channels named in the notice.",
      "If the notice asks for payment, use the official college payment portal only.",
    ],
  };
}
