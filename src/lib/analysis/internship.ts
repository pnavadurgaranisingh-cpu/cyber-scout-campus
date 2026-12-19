import { clampScore, riskLevel, type Indicator, type RiskLevel } from "./risk";
import { extractLinks, runTextRules, type TextRule } from "./text-rules";
import { analyzeUrl, type UrlReport } from "./url";

export interface OfferInput {
  message: string;
  company: string;
  website: string;
}

export interface OfferReport {
  score: number;
  level: RiskLevel;
  indicators: Indicator[];
  websiteReport: UrlReport | null;
  linkReports: UrlReport[];
  recommendations: string[];
  summary: string;
}

const RULES: TextRule[] = [
  {
    id: "fees",
    label: "Registration or training fees",
    description: "Genuine employers do not charge students to apply, register, train or receive an offer letter.",
    weight: 32,
    patterns: [
      /(registration|processing|security|training|joining|enrol+ment|application|verification|onboarding|laptop|kit)\s*(fee|fees|deposit|charges?|amount|payment)/i,
      /(refundable|one[- ]time)\s*(deposit|payment|fee)/i,
      /pay\s*(only\s*)?(rs\.?|inr|₹)\s*[\d,]+/i,
      /(rs\.?|inr|₹)\s*[\d,]+\s*(\/-)?\s*(to|for)\s*(confirm|book|reserve|register)/i,
    ],
  },
  {
    id: "salary",
    label: "Unrealistic salary promises",
    description: "Very high pay for little work, or a guaranteed job without an interview, is a classic lure.",
    weight: 20,
    patterns: [
      /earn\s*(up\s*to\s*)?(rs\.?|inr|₹)?\s*[\d,]{4,}\s*(\+)?\s*(per|a|every|\/)\s*(day|week)/i,
      /(guaranteed|100%|assured)\s*(job|placement|selection|offer|stipend)/i,
      /no\s*(interview|experience|skills?)\s*(required|needed)?/i,
      /(work|earn)\s*(only\s*)?[1-3]\s*(-\s*[1-3]\s*)?(hours?|hrs?)\s*(a|per)?\s*day/i,
      /direct(ly)?\s*(selected|selection|joining)/i,
    ],
  },
  {
    id: "recruiter",
    label: "Unverified recruiter details",
    description: "Personal email addresses, chat-app-only contact or a missing company identity make an offer hard to verify.",
    weight: 14,
    patterns: [
      /[a-z0-9._%+-]+@(gmail|yahoo|outlook|hotmail|rediffmail|protonmail)\.[a-z.]+/i,
      /(whats\s*app|telegram)\s*(only|me|us|number|group|at|on|:)/i,
      /(dm|message|contact)\s*(me|us)?\s*on\s*(whats\s*app|telegram|instagram)/i,
    ],
  },
  {
    id: "urgency",
    label: "Pressure to act immediately",
    description: "Scammers rush you so there is no time to check with your placement cell.",
    weight: 12,
    patterns: [
      /(limited|only\s*\d+)\s*(seats?|slots?|openings?|positions?)\s*(left|available|remaining)?/i,
      /within\s*(the\s*next\s*)?\d+\s*(hours?|hrs?|minutes?|mins?)/i,
      /(hurry|act\s*now|last\s*chance|offer\s*expires|immediately|urgent(ly)?)/i,
    ],
  },
  {
    id: "sensitive",
    label: "Requests for sensitive information",
    description: "No recruiter needs your OTP, card details, UPI PIN or bank password. Identity documents should only go to a verified employer.",
    weight: 22,
    patterns: [
      /\b(otp|cvv|upi\s*pin|atm\s*pin|net\s*banking\s*password)\b/i,
      /(share|send|submit|upload)\s*(your\s*)?(aadhaa?r|pan\s*card|bank\s*(account|details)|debit\s*card|credit\s*card|passbook)/i,
    ],
  },
];

const GENERIC_COMPANY_WORDS = new Set([
  "pvt", "private", "ltd", "limited", "llp", "inc", "india", "the", "and", "solutions",
  "technologies", "technology", "tech", "services", "group", "company", "corp", "global",
  "systems", "software", "consulting", "consultancy",
]);

function companyMatchesDomain(company: string, domain: string): boolean {
  const compact = domain.replace(/[^a-z0-9]/g, "");
  const words = company
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 3 && !GENERIC_COMPANY_WORDS.has(word));
  if (words.length === 0) return true;
  const initials = company
    .split(/\s+/)
    .map((word) => word.charAt(0).toLowerCase())
    .join("");
  return words.some((word) => compact.includes(word)) || (initials.length >= 3 && compact.includes(initials));
}

/** Rule-based sample analysis of an internship or placement offer. */
export function analyzeOffer(input: OfferInput): OfferReport {
  const indicators = runTextRules(input.message, RULES);
  const websiteReport = input.website.trim() ? analyzeUrl(input.website) : null;
  const linkReports = extractLinks(input.message)
    .map((link) => analyzeUrl(link))
    .filter((report) => report.valid);

  const allLinks = [...(websiteReport?.valid ? [websiteReport] : []), ...linkReports];
  const flagged = allLinks.filter((report) => report.verdict === "suspicious");
  const worstLink = allLinks.reduce((max, report) => Math.max(max, report.score), 0);
  indicators.splice(1, 0, {
    id: "links",
    label: "Suspicious links",
    description: "Shortened links, look-alike names and unusual endings hide where you are really being sent.",
    detected: flagged.length > 0,
    evidence: flagged.map(
      (report) => `${report.domain ?? report.input} — ${report.flags.map((flag) => flag.label).join(", ")}`,
    ),
    weight: flagged.length > 0 ? Math.round(Math.min(30, worstLink * 0.4)) : 0,
  });

  const recruiter = indicators.find((indicator) => indicator.id === "recruiter");
  if (recruiter) {
    if (!websiteReport) {
      recruiter.detected = true;
      recruiter.evidence.push("No company website was provided, so the employer could not be looked up.");
    } else if (!websiteReport.valid) {
      recruiter.detected = true;
      recruiter.evidence.push("The website entered is not a valid web address.");
    } else if (websiteReport.domain && !companyMatchesDomain(input.company, websiteReport.domain)) {
      recruiter.detected = true;
      recruiter.evidence.push(
        `The website "${websiteReport.domain}" does not obviously match the company name "${input.company.trim()}".`,
      );
    }
  }

  const detected = indicators.filter((indicator) => indicator.detected);
  const score = clampScore(detected.reduce((sum, indicator) => sum + indicator.weight, 6));
  const level = riskLevel(score);

  const recommendations: string[] = [];
  const has = (id: string) => detected.some((indicator) => indicator.id === id);
  if (has("fees")) recommendations.push("Do not pay any registration, training or security fee. Legitimate internships never ask students for money.");
  if (has("links")) recommendations.push("Do not open the flagged links. Type the company's official address yourself or search for it.");
  if (has("sensitive")) recommendations.push("Never share OTPs, card numbers, UPI PINs or banking passwords with anyone claiming to be a recruiter.");
  if (has("recruiter")) recommendations.push("Ask for an official company email address and look up the recruiter on the company's own careers page or LinkedIn.");
  if (has("salary")) recommendations.push("Compare the stipend with similar roles. Guaranteed jobs without an interview are not how hiring works.");
  if (has("urgency")) recommendations.push("Take your time. A genuine employer will wait while you verify the offer.");
  recommendations.push("Confirm the offer with your college Training & Placement Cell before replying.");
  recommendations.push("Check whether the role is listed on the company's official careers page or the AICTE Internship Portal.");
  if (level !== "low") recommendations.push("If you already paid or shared details, report it at cybercrime.gov.in or call the 1930 cyber helpline.");

  const summary =
    level === "high"
      ? "Several strong warning signs were found in this offer."
      : level === "medium"
        ? "Some warning signs were found. Verify this offer before you respond."
        : "No strong warning signs were found by the sample rules. That does not confirm the offer is genuine — verify it with your placement cell.";

  return { score, level, indicators, websiteReport, linkReports, recommendations, summary };
}
