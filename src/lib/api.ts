/**
 * CampusCyber service layer.
 *
 * Every page calls these functions and nothing else for analysis. Today they
 * run the rule-based SAMPLE analysers in the browser. To connect the planned
 * Python Flask + PostgreSQL backend, replace each body with a fetch to the
 * matching endpoint listed in docs/BACKEND_INTEGRATION.md — the return types
 * are the contract the UI depends on.
 */
import { SAMPLE_NOTICES } from "@/data/notices";

import { analyzeOffer, type OfferInput, type OfferReport } from "./analysis/internship";
import { verifyNotice, type NoticeInput, type NoticeReport } from "./analysis/notice";
import { analyzeScholarship, type ScholarshipInput, type ScholarshipReport } from "./analysis/scholarship";
import { analyzeUrl, type UrlReport } from "./analysis/url";

/** Set VITE_API_BASE_URL once the Flask API exists, e.g. "http://localhost:5000/api". */
export const API_BASE_URL: string | undefined = import.meta.env["VITE_API_BASE_URL"];

/** Short pause so students see that an analysis step is happening. */
const pause = (ms = 900) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function checkInternshipOffer(input: OfferInput): Promise<OfferReport> {
  await pause();
  return analyzeOffer(input);
}

export async function checkScholarship(input: ScholarshipInput): Promise<ScholarshipReport> {
  await pause();
  return analyzeScholarship(input);
}

export async function checkQrDestination(content: string): Promise<UrlReport> {
  await pause(600);
  return analyzeUrl(content);
}

export async function checkNotice(input: NoticeInput): Promise<NoticeReport> {
  await pause(600);
  return verifyNotice(input, SAMPLE_NOTICES);
}
