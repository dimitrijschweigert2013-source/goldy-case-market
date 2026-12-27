import { useId } from "react";
import { Pointer } from "./Pointer";
import type { Skin } from "@/lib/skins";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { wheelOrigin } from "@/lib/upgrade";

type Props = { chance: number; rotation: number; spinning: boolean; target: Skin | undefined; result: "win" | "lose" | null; spinMs: number };

/** A thick ring whose winning area rises from the bottom like liquid. */
export function UpgradeWheel({ chance, rotation, spinning, target, result, spinMs }: Props) {
  const { t } = useLang();
  const id = useId();
  const fraction = Math.max(0, Math.min(1, chance));
  const perimeter = 2 * Math.PI * 41;
  return (
    <div data-testid="upgrade-wheel" className="relative mx-auto aspect-square w-full">
      <svg viewBox="4 4 92 92" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-liquid`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--gold)" /><stop offset="1" stopColor="var(--gold-deep)" /></linearGradient>
        </defs>
        <circle cx="50" cy="50" r="41" fill="var(--card)" stroke="var(--border)" strokeWidth="9" />
        <circle data-testid="winning-fill" cx="50" cy="50" r="41" fill="none" stroke={`url(#${id}-liquid)`} strokeWidth="9" strokeDasharray={`${fraction * perimeter} ${perimeter}`} transform={`rotate(${90 - fraction * 180} 50 50)`} style={{ transition: "stroke-dasharray 350ms ease, transform 350ms ease" }} />
        <circle cx="50" cy="50" r="34" fill="none" stroke="var(--border)" strokeWidth="0.5" />
      </svg>
      <div className="pointer-events-none absolute inset-0 z-10" style={{ transform: `rotate(${rotation + wheelOrigin(chance)}deg)`, transition: spinning ? `transform ${spinMs}ms cubic-bezier(0.08,0.82,0.03,1)` : "none" }}>
        <Pointer className="absolute left-1/2 top-[-5%] h-[29%] w-[9%] -translate-x-1/2" />
      </div>
      <div className="absolute inset-[22%] flex flex-col items-center justify-center text-center">
        <div key={result ?? "idle"} className={cn("font-display text-3xl font-bold tabular-nums text-foreground", result && "animate-pop-in")}>
          {result === "win" ? t("wheel.won") : result === "lose" ? t("wheel.lost") : `${(chance * 100).toFixed(2)}%`}
        </div>
        <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{t("up.chance")}</div>
        {!target && <div className="mt-3 text-[10px] text-muted-foreground">{t("wheel.hint")}</div>}
      </div>
    </div>
  );
}
