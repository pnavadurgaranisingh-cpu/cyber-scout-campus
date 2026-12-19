import { Briefcase, FileCheck2, Gamepad2, GraduationCap, QrCode, type LucideProps } from "lucide-react";

import type { ModuleId } from "@/lib/store";

const ICONS = {
  internship: Briefcase,
  scholarship: GraduationCap,
  qr: QrCode,
  notice: FileCheck2,
  quest: Gamepad2,
} as const;

export function ModuleIcon({ module, ...props }: { module: ModuleId } & LucideProps) {
  const Icon = ICONS[module];
  return <Icon aria-hidden {...props} />;
}
