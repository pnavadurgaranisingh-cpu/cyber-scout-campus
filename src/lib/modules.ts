/** The five CampusCyber modules, used by the homepage, features page and dashboard. */
export const MODULES = [
  {
    id: "internship",
    to: "/internship-detector",
    title: "Fake Internship & Placement Detector",
    short: "Internship Detector",
    description: "Paste an offer and see warning signs such as fees, odd links and unrealistic pay.",
    cta: "Analyze an offer",
  },
  {
    id: "scholarship",
    to: "/scholarship-detector",
    title: "Fake Scholarship Detector",
    short: "Scholarship Detector",
    description: "Check a scholarship message for fake fees, false eligibility claims and suspicious links.",
    cta: "Verify a scholarship",
  },
  {
    id: "qr",
    to: "/qr-checker",
    title: "College QR Code Safety Checker",
    short: "QR Safety Checker",
    description: "Upload a QR code and preview exactly where it leads before you open anything.",
    cta: "Check a QR code",
  },
  {
    id: "notice",
    to: "/notice-verifier",
    title: "Fake College Notice Detector",
    short: "Notice Detector",
    description: "Upload a notice and compare its ID against a sample list of official college notices.",
    cta: "Verify a notice",
  },
  {
    id: "quest",
    to: "/cyberquest",
    title: "CyberQuest Challenge",
    short: "CyberQuest",
    description: "Play short challenges, earn XP and badges, and climb the leaderboard.",
    cta: "Start a challenge",
  },
] as const;

export type ModuleKey = (typeof MODULES)[number]["id"];
