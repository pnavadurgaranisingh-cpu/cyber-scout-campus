import { clampScore, riskLevel, type RiskLevel } from "./risk";

/**
 * "recognised" only ever means "matches CampusCyber's small sample list".
 * Anything we have no information about is "unverified" — never "fraudulent".
 */
export type UrlVerdict = "recognised" | "unverified" | "suspicious";

export interface UrlFlag {
  id: string;
  label: string;
  detail: string;
  weight: number;
}

export interface UrlReport {
  input: string;
  valid: boolean;
  /** True when the link opens a normal web page (http or https). */
  isWeb: boolean;
  href: string | null;
  protocol: string | null;
  hostname: string | null;
  /** The part of the address that identifies who owns the site, e.g. "example.com". */
  domain: string | null;
  officialSuffix: boolean;
  flags: UrlFlag[];
  score: number;
  level: RiskLevel;
  verdict: UrlVerdict;
  summary: string;
}

/** Demo allow-list. A real deployment would load this from the backend. */
export const SAMPLE_RECOGNISED_DOMAINS = [
  "scholarships.gov.in",
  "aicte-india.org",
  "ugc.gov.in",
  "cybercrime.gov.in",
  "india.gov.in",
  "education.gov.in",
  "linkedin.com",
  "internshala.com",
  "naukri.com",
  "campuscyber.edu.in",
];

const MULTI_PART_SUFFIXES = [
  "gov.in",
  "nic.in",
  "ac.in",
  "edu.in",
  "co.in",
  "org.in",
  "net.in",
  "res.in",
  "co.uk",
  "ac.uk",
  "com.au",
];
const OFFICIAL_SUFFIXES = [".gov.in", ".nic.in", ".ac.in", ".edu.in", ".edu", ".gov"];
const SHORTENERS = [
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "is.gd",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
  "tiny.cc",
  "ow.ly",
  "rebrand.ly",
  "t.ly",
];
const RISKY_TLDS = [
  "xyz", "top", "tk", "ml", "ga", "cf", "gq", "click", "work", "loan", "zip", "mov", "buzz",
  "rest", "icu", "cam", "live", "site", "online",
];
const FREE_HOSTS = [
  "forms.gle",
  "sites.google.com",
  "blogspot.com",
  "weebly.com",
  "wixsite.com",
  "000webhostapp.com",
  "github.io",
  "netlify.app",
  "web.app",
  "pages.dev",
];
const BAIT_WORDS = /(login|signin|verify|kyc|claim|free|bonus|prize|winner|urgent|otp|wallet|refund)/i;
const OFFICIAL_WORDS = /(^|[.-])(gov|nic|aicte|ugc|nsp|govt)([.-]|$)/i;

export function registrableDomain(hostname: string): string {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  const labels = host.split(".");
  if (labels.length <= 2) return host;
  const lastTwo = labels.slice(-2).join(".");
  if (MULTI_PART_SUFFIXES.includes(lastTwo)) return labels.slice(-3).join(".");
  return lastTwo;
}

function isIpAddress(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":");
}

function parse(input: string): URL | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if (!hasScheme && !/^[^\s/]+\.[^\s/]{2,}/.test(trimmed)) return null;
    return url;
  } catch {
    return null;
  }
}

function invalidReport(input: string, summary: string): UrlReport {
  return {
    input,
    valid: false,
    isWeb: false,
    href: null,
    protocol: null,
    hostname: null,
    domain: null,
    officialSuffix: false,
    flags: [],
    score: 0,
    level: "low",
    verdict: "unverified",
    summary,
  };
}

/** Rule-based look at a link. Runs fully offline and never opens the link. */
export function analyzeUrl(input: string): UrlReport {
  const url = parse(input);
  if (!url) return invalidReport(input, "This does not look like a web address.");

  const protocol = url.protocol.replace(":", "");
  if (protocol !== "http" && protocol !== "https") {
    const flags: UrlFlag[] = [
      {
        id: "non-web",
        label: "Not a normal web page",
        detail: `This opens a "${protocol}:" action (for example a payment, call or app) instead of a website. Only continue if you expected exactly this.`,
        weight: 35,
      },
    ];
    return {
      input,
      valid: true,
      isWeb: false,
      href: url.href,
      protocol,
      hostname: url.hostname || null,
      domain: url.hostname ? registrableDomain(url.hostname) : null,
      officialSuffix: false,
      flags,
      score: 55,
      level: riskLevel(55),
      verdict: "suspicious",
      summary: "This code triggers an action instead of opening a website.",
    };
  }

  const hostname = url.hostname.toLowerCase();
  const domain = registrableDomain(hostname);
  const flags: UrlFlag[] = [];
  const add = (id: string, label: string, detail: string, weight: number) =>
    flags.push({ id, label, detail, weight });

  const officialSuffix = OFFICIAL_SUFFIXES.some((suffix) => hostname.endsWith(suffix));
  const tld = hostname.split(".").pop() ?? "";
  const subdomainCount = hostname.split(".").length - domain.split(".").length;

  if (protocol === "http") {
    add("http", "No secure connection (http)", "The link does not use https, so anything you type could be read by others.", 15);
  }
  if (isIpAddress(hostname)) {
    add("ip", "Numeric address instead of a name", "Genuine organisations use a named website, not a raw number address.", 30);
  }
  if (url.username || url.password) {
    add("userinfo", 'Hidden address trick ("@" in link)', "Text before the @ sign is ignored by browsers and is often used to disguise the real site.", 30);
  }
  if (SHORTENERS.includes(domain)) {
    add("shortener", "Shortened link hides the destination", "Link shorteners conceal where you will actually land. Ask for the full official address.", 25);
  }
  if (hostname.includes("xn--")) {
    add("punycode", "Look-alike characters in the name", "The address uses special encoded characters that can imitate a well-known site.", 25);
  }
  if (RISKY_TLDS.includes(tld)) {
    add("tld", `Unusual ending (.${tld})`, "This ending is cheap to register and is frequently seen in scam campaigns. It is not proof of fraud.", 20);
  }
  if (!officialSuffix && OFFICIAL_WORDS.test(hostname)) {
    add("official-words", "Official-sounding words on a non-official site", "The name mentions a government or regulator but the address does not end in an official suffix such as .gov.in or .ac.in.", 25);
  }
  if (FREE_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))) {
    add("free-host", "Free hosting or form service", "Anyone can create a page here in minutes, so it does not prove who is behind it.", 12);
  }
  if (subdomainCount >= 3) {
    add("subdomains", "Many nested sub-addresses", "Long chains of dots are used to push the real site name out of view.", 10);
  }
  if ((hostname.match(/-/g) ?? []).length >= 3) {
    add("hyphens", "Many hyphens in the name", "Stitched-together names often imitate a real brand.", 10);
  }
  if (BAIT_WORDS.test(`${hostname}${url.pathname}`)) {
    add("bait", "Pressure or reward words in the link", "Words such as verify, claim, free or prize are common in phishing links.", 10);
  }
  if (url.href.length > 140) {
    add("long", "Very long link", "Extremely long links make it hard to see where you are really going.", 5);
  }

  const recognised = SAMPLE_RECOGNISED_DOMAINS.includes(domain);
  const flagTotal = flags.reduce((sum, flag) => sum + flag.weight, 0);
  const strongest = flags.reduce((max, flag) => Math.max(max, flag.weight), 0);
  const base = recognised ? 5 : officialSuffix ? 12 : 22;
  const score = clampScore(base + flagTotal);

  let verdict: UrlVerdict = "unverified";
  if (flagTotal >= 35 || strongest >= 25) verdict = "suspicious";
  else if (recognised && flags.length === 0) verdict = "recognised";

  const summary =
    verdict === "suspicious"
      ? "This link shows warning signs. Do not open it until you confirm it through an official channel."
      : verdict === "recognised"
        ? "This domain is on CampusCyber's sample list of well-known sites. Still check the full address yourself."
        : "CampusCyber has no information about this site. It is unverified — not confirmed safe and not confirmed fraudulent.";

  return {
    input,
    valid: true,
    isWeb: true,
    href: url.href,
    protocol,
    hostname,
    domain,
    officialSuffix,
    flags,
    score,
    level: riskLevel(score),
    verdict,
    summary,
  };
}

export const URL_VERDICT_LABEL: Record<UrlVerdict, string> = {
  recognised: "On sample known list",
  unverified: "Unverified",
  suspicious: "Looks suspicious",
};
