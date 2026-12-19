import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="CampusCyber home">
      <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/40 transition-transform duration-300 group-hover:scale-105">
        <ShieldCheck className="size-5" aria-hidden />
      </span>
      <span className="font-display text-lg font-bold tracking-tight">
        Campus<span className="text-primary">Cyber</span>
      </span>
    </Link>
  );
}
