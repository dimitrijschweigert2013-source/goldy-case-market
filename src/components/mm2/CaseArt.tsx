import type { CaseDef } from "@/lib/cases";
import { cn } from "@/lib/utils";

/** Closed themed chest, without items layered over it. */
export function CaseArt({ c, className }: { c: CaseDef; className?: string }) {
  return (
    <div className={cn("relative aspect-square w-full", className)}>
      <img src={c.image} alt={c.name} width={368} height={368} className="h-full w-full object-contain" />
    </div>
  );
}
