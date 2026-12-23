import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";

import { PageHeader } from "@/components/site/PageHeader";

const TITLE = "Privacy Policy | CampusCyber";
const DESCRIPTION = "CampusCyber is a demo: your progress is kept only in this browser.";

const SECTIONS = [
  {
    title: "What is stored",
    points: [
      "Your demo account (name, email and a scrambled form of your password), your check counts, recent activity and CyberQuest scores.",
      "All of it is kept in this browser's local storage on your device. It is not sent to a CampusCyber server, because the demo does not have one.",
    ],
  },
  {
    title: "Messages and files you check",
    points: [
      "Offer and scholarship messages are analysed in your browser.",
      "QR code images and notice files are read in your browser. The text-reading and PDF tools may download their own program files the first time you use them, but your file is not uploaded.",
      "Only a short summary of each check (its title and result) is saved to your recent activity.",
    ],
  },
  {
    title: "Demo accounts",
    points: [
      "Accounts exist only in the browser where they were created and cannot be used on another device.",
      "This is not a secure login system. Do not reuse a password from a real account.",
    ],
  },
  {
    title: "Visit statistics",
    points: [
      "The hosted website records basic visit statistics, such as which pages are opened and which buttons are clicked, to show how the site is used.",
    ],
  },
  {
    title: "Removing your data",
    points: [
      "Use Reset progress on the dashboard to clear your checks and scores.",
      "Clearing this site's data in your browser settings removes everything, including demo accounts.",
    ],
  },
];

export const Route = createFileRoute("/privacy")({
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
  return (
    <>
      <PageHeader icon={<Lock />} eyebrow="Your data" title="Privacy Policy" description={DESCRIPTION} />
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-12 sm:px-6">
        {SECTIONS.map((section) => (
          <section key={section.title} className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="text-lg font-semibold">{section.title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-primary">
              {section.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-sm text-muted-foreground">
          Questions about the project? See the{" "}
          <Link to="/contact" className="font-semibold text-primary hover:underline">
            Contact
          </Link>{" "}
          page.
        </p>
      </div>
    </>
  );
}
