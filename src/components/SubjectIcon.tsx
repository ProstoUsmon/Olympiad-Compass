import { Atom, BrainCircuit, CodeXml, Dna, FlaskConical, Globe, Languages, Microscope, Mountain, Scale, Sigma, Telescope, TrendingUp, type LucideIcon } from "lucide-react";
import type { SubjectId } from "@/lib/types";

export const SUBJECT_ICONS: Record<SubjectId, LucideIcon> = {
  mathematics: Sigma, physics: Atom, chemistry: FlaskConical, informatics: CodeXml, biology: Dna, astronomy: Telescope, "junior-science": Microscope,
  "earth-science": Mountain, ai: BrainCircuit, philosophy: Scale, geography: Globe, linguistics: Languages, economics: TrendingUp,
};

export function SubjectIcon({ id, className }: { id: SubjectId; className?: string }) {
  const Icon = SUBJECT_ICONS[id];
  return <Icon aria-hidden className={className} />;
}
