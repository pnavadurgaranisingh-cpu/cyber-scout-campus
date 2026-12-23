import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Globe, Mail, Phone } from "lucide-react";

import { PageHeader } from "@/components/site/PageHeader";

const TITLE = "Contact | CampusCyber";
const DESCRIPTION = "Where to report a scam and who to ask when a message, link or notice looks suspicious.";

export const Route = createFileRoute("/contact")({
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
      <PageHeader icon={<Mail />} eyebrow="Get in touch" title="Contact" description={DESCRIPTION} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold">If you think you have been scammed</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
          Act quickly. CampusCyber is a learning demo and cannot investigate a case, so use the official channels
          below.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <Phone className="size-6 text-primary" aria-hidden />
            <h3 className="mt-4 text-lg font-semibold">Cybercrime helpline (India)</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Call the national helpline to report online financial fraud as soon as you notice it.
            </p>
            <a href="tel:1930" className="mt-4 inline-block text-2xl font-bold text-primary hover:underline">
              1930
            </a>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <Globe className="size-6 text-primary" aria-hidden />
            <h3 className="mt-4 text-lg font-semibold">National Cyber Crime Reporting Portal</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              File a complaint online with screenshots, links and payment details.
            </p>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block font-semibold text-primary hover:underline"
            >
              cybercrime.gov.in
            </a>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <Building2 className="size-6 text-primary" aria-hidden />
            <h3 className="mt-4 text-lg font-semibold">Your college</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Ask the placement cell about internship offers, the scholarship section about awards, and the college
              office about any notice you cannot confirm.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
          <h2 className="text-xl font-bold">Contact the CampusCyber team</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Questions, feedback or ideas about the project are welcome by email.
          </p>
          <a
            href="mailto:pnavadurgaranisingh@gmail.com"
            className="mt-3 inline-flex items-center gap-2 font-semibold break-all text-primary hover:underline"
          >
            <Mail className="size-4 shrink-0" aria-hidden /> pnavadurgaranisingh@gmail.com
          </a>
          <h3 className="mt-8 text-lg font-semibold">About this project</h3>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            CampusCyber is a college project demonstration. To see what it does and how its sample results work, read
            the{" "}
            <Link to="/about" className="font-semibold text-primary hover:underline">
              About Us
            </Link>{" "}
            page. For how your data is handled, see the{" "}
            <Link to="/privacy" className="font-semibold text-primary hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </>
  );
}
