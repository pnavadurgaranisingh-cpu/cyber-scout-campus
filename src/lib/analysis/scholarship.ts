import { clampScore, riskLevel, type Indicator, type RiskLevel } from "./risk";
import { extractLinks, runTextRules, type TextRule } from "./text-rules";
import { analyzeUrl, type UrlReport } from "./url";

export interface ScholarshipInput {
  message: string;
  name: string;
  link: string;
}

export interface ScholarshipReport {
  score: number;
  level: RiskLevel;
  indicators: Indicator[];
  linkReport: UrlReport | null;
  linkReports: UrlReport[];
  recommendations: string[];
  verificationSteps: string[];
  summary: string;
}

const RULES: TextRule[] = [
  {
    id: "fees",
    label: "Suspicious application fees",
    description: "Government and reputable scholarships do not ask for a processing, registration or 'release' fee.",
    weight: 32,
    patterns: [
      /(application|processing|registration|verification|release|disbursement|courier|documentation)\s*(fee|fees|charges?|amount|deposit)/i,
      /pay\s*(only\s*)?(rs\.?|inr|₹)\s*[\d,]+/i,
      /(refundable)\s*(deposit|fee|amount)/i,
      /(rs\.?|inr|₹)\s*[\d,]+\s*(\/-)?\s*(to|for)\s*(claim|receive|release|activate|process)/i,
    ],
  },
  {
    id: "eligibility",
    label: "Fake eligibility claims",
    description: "Real scholarships have clear criteria and a selection process. 'Everyone is eligible' or 'you are already selected' is a red flag.",
    weight: 22,
    patterns: [
      /(you\s*(have|are|'ve)\s*(been\s*)?(selected|chosen|shortlisted|won|awarded))/i,
      /(all|every|any)\s*students?\s*(are\s*)?(eligible|qualify|can\s*apply)/i,
      /no\s*(eligibility|criteria|marks|documents?|exam|income\s*proof)\s*(required|needed|criteria)?/i,
      /(guaranteed|100%|assured)\s*(scholarship|selection|approval|amount)/i,
    ],
  },
  {
    id: "sensitive",
    label: "Requests for bank or identity details",
    description: "Scholarship money is paid through official portals. Nobody needs your OTP, PIN or card number to send it.",
    weight: 22,
    patterns: [
      /\b(otp|cvv|upi\s*pin|atm\s*pin)\b/i,
      /(share|send|submit|upload|whatsapp)\s*(your\s*)?(aadhaa?r|pan\s*card|bank\s*(account|details)|debit\s*card|passbook)/i,
    ],
  },
  {
    id: "urgency",
    label: "Pressure to act immediately",
    description: "Very short deadlines stop you from checking the official scholarship portal.",
    weight: 12,
    patterns: [
      /within\s*(the\s*next\s*)?\d+\s*(hours?|hrs?|minutes?|mins?)/i,
      /(hurry|act\s*now|last\s*chance|expires\s*(today|tonight)|immediately|urgent(ly)?|today\s*only)/i,
      /(limited|only\s*\d+)\s*(seats?|slots?|scholarships?)\s*(left|available|remaining)?/i,
    ],
  },
  {
    id: "contact",
    label: "Unofficial contact channel",
    description: "Official schemes use government or university email addresses, not personal mail or chat apps.",
    weight: 12,
    patterns: [
      /[a-z0-9._%+-]+@(gmail|yahoo|outlook|hotmail|rediffmail)\.[a-z.]+/i,
      /(whats\s*app|telegram)\s*(only|me|us|number|group|at|on|:)/i,
    ],
  },
];

const OFFICIAL_NAMES = /(government|govt\.?|ministry|national\s*scholarship|nsp|pm\s*scholarship|prime\s*minister|ugc|aicte|central\s*sector|state\s*scholarship)/i;

/** Rule-based sample analysis of a scholarship announcement. */
export function analyzeScholarship(input: ScholarshipInput): ScholarshipReport {
  const indicators = runTextRules(input.message, RULES);
  const linkReport = input.link.trim() ? analyzeUrl(input.link) : null;
  const linkReports = extractLinks(input.message)
    .map((link) => analyzeUrl(link))
    .filter((report) => report.valid);
  const allLinks = [...(linkReport?.valid ? [linkReport] : []), ...linkReports];
  const flagged = allLinks.filter((report) => report.verdict === "suspicious");
  const worstLink = allLinks.reduce((max, report) => Math.max(max, report.score), 0);

  indicators.splice(2, 0, {
    id: "links",
    label: "Suspicious links",
    description: "The application link should lead to an official portal you can recognise.",
    detected: flagged.length > 0,
    evidence: flagged.map(
      (report) => `${report.domain ?? report.input} — ${report.flags.map((flag) => flag.label).join(", ")}`,
    ),
    weight: flagged.length > 0 ? Math.round(Math.min(30, worstLink * 0.4)) : 0,
  });

  const claimsOfficial = OFFICIAL_NAMES.test(`${input.name} ${input.message}`);
  const anyOfficialLink = allLinks.some((report) => report.officialSuffix);
  const impersonation = claimsOfficial && allLinks.length > 0 && !anyOfficialLink;
  indicators.push({
    id: "impersonation",
    label: "Official name without an official link",
    description: "The message uses a government or regulator name but the link does not end in an official suffix such as .gov.in.",
    detected: impersonation,
    evidence: impersonation
      ? allLinks.slice(0, 2).map((report) => `Link goes to "${report.domain ?? report.input}", not an official government address.`)
      : [],
    weight: 16,
  });

  const detected = indicators.filter((indicator) => indicator.detected);
  const score = clampScore(detected.reduce((sum, indicator) => sum + indicator.weight, 6));
  const level = riskLevel(score);
  const has = (id: string) => detected.some((indicator) => indicator.id === id);

  const recommendations: string[] = [];
  if (has("fees")) recommendations.push("Do not pay any fee to apply for or 'release' a scholarship.");
  if (has("links") || has("impersonation")) recommendations.push("Do not apply through the link in the message. Open the official portal by typing its address yourself.");
  if (has("sensitive")) recommendations.push("Never share OTPs, PINs or card details. Bank details belong only on the official portal's own form.");
  if (has("eligibility")) recommendations.push("Be wary of awards you never applied for. Real schemes publish eligibility rules and a merit list.");
  if (has("urgency")) recommendations.push("Ignore the countdown. Official deadlines are published on the scheme's website.");
  if (has("contact")) recommendations.push("Reply only to official email addresses listed on the scheme's website.");
  recommendations.push("Ask your college scholarship cell or class coordinator whether they know this scheme.");
  if (level !== "low") recommendations.push("If you already paid or shared details, report it at cybercrime.gov.in or call the 1930 cyber helpline.");

  const verificationSteps = [
    "Search for the scheme by name on the National Scholarship Portal (scholarships.gov.in).",
    "Check the official website of the ministry, state department, university or trust that is said to offer it.",
    "Confirm that the application address ends in an official suffix such as .gov.in, .nic.in or .ac.in.",
    "Look for a published notification with a scheme code, eligibility criteria and last date.",
    "Verify with your college scholarship cell before submitting documents.",
  ];

  const summary =
    level === "high"
      ? "Several strong warning signs were found in this scholarship message."
      : level === "medium"
        ? "Some warning signs were found. Verify this scholarship on an official portal first."
        : "No strong warning signs were found by the sample rules. That does not confirm the scholarship is genuine — follow the verification steps below.";

  return { score, level, indicators, linkReport, linkReports, recommendations, verificationSteps, summary };
}
