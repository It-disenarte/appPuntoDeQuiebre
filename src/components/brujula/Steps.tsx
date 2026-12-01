import { Icon } from "@/components/ui/Icon";
import Link from "next/link";
import { cn } from "@/components/ui";
import type { BrujulaOverview } from "@/lib/brujula/service";

type StepId = "historia" | "brujula" | "voz" | "kit" | "horario";

/** Los pasos del alta, con su estado. Cada paso se puede abrir en cualquier momento. */
export function Steps({ overview, current }: { overview: BrujulaOverview; current: StepId }) {
  const steps: { id: StepId; label: string; href: string; done: boolean }[] = [
    { id: "historia", label: "Tu historia", href: "/mi-marca/historia", done: overview.story.ready },
    { id: "brujula", label: "Brújula", href: "/mi-marca/manual", done: overview.manualApproved },
    { id: "voz", label: "Voz", href: "/mi-marca/voz", done: overview.manualApproved && overview.hasVoiceProfile },
    { id: "kit", label: "Kit", href: "/mi-marca/kit", done: overview.kitApproved },
    { id: "horario", label: "Horario", href: "/mi-marca/horario", done: overview.scheduleAccepted },
  ];
  // El paso que toca hacer (el mismo que propone el resto de la app). El perfil de voz se genera solo con la brújula y se da por listo al aprobarla.
  const nextHref = overview.next?.href ?? "";
  const isNext = (s: { id: StepId; href: string; done: boolean }) => !s.done && s.id !== current && nextHref.startsWith(s.href);
  return (
    <nav aria-label="Pasos de tu alta">
      <ol className="grid grid-cols-5 gap-1">
        {steps.map((s, i) => (
          <li key={s.id}>
            <Link
              href={s.href}
              aria-current={s.id === current ? "step" : undefined}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-lg px-1 py-2.5 text-center text-xs font-semibold",
                s.id === current ? "bg-nav-active-bg text-accent-text" : "text-muted hover:bg-track/60",
                isNext(s) && "ring-2 ring-accent",
              )}
            >
              <span className={cn("grid size-7 place-items-center rounded-full text-xs font-semibold", s.done ? "bg-stage-won text-blanco" : s.id === current ? "bg-accent text-blanco" : "bg-track text-fg-2")}>
                {s.done ? <Icon name="check" className="size-4" aria-hidden /> : i + 1}
              </span>
              {s.label}
              {s.done && <span className="sr-only"> (completado)</span>}
              {isNext(s) && <span className="-mt-1 rounded-md bg-accent px-1.5 text-[0.625rem] font-semibold text-accent-fg">Sigue</span>}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
