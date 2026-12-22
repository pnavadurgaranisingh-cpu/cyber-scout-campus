import {
  Brain,
  Briefcase,
  Crown,
  Eye,
  Fish,
  Footprints,
  GraduationCap,
  QrCode,
  Search,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";

/** Icons shared by CyberQuest challenges and badges. */
export const QUEST_ICONS: Record<string, LucideIcon> = {
  brain: Brain,
  briefcase: Briefcase,
  fish: Fish,
  graduation: GraduationCap,
  qr: QrCode,
  users: Users,
  footprints: Footprints,
  star: Star,
  crown: Crown,
  search: Search,
  eye: Eye,
};

export function QuestIcon({ name, className }: { name: string; className?: string }) {
  const Icon = QUEST_ICONS[name] ?? Star;
  return <Icon className={className} aria-hidden />;
}
