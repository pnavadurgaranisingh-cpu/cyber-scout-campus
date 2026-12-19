import { Link } from "@tanstack/react-router";

import { MODULES } from "@/lib/modules";

import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Detect. Verify. Learn. Stay Protected. A cybersecurity awareness platform built for college students.
          </p>
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-muted-foreground">
            CampusCyber is an educational demo. Its results are sample results from simple rules and are not a
            substitute for official verification.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Security tools</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {MODULES.map((module) => (
              <li key={module.id}>
                <Link to={module.to} className="transition-colors hover:text-primary">
                  {module.short}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">CampusCyber</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link to="/about" className="transition-colors hover:text-primary">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="transition-colors hover:text-primary">
                Contact
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="transition-colors hover:text-primary">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © 2026 CampusCyber · Smart Cybersecurity Platform for College Students
      </div>
    </footer>
  );
}
