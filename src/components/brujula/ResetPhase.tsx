"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/ui/Icon";
import { resetPhaseAction } from "@/lib/brujula/actions";
import type { PhaseId } from "@/lib/brujula/service";

function Confirm() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-secondary btn-sm text-danger">
      <Icon name="trash" size={16} /> {pending ? "Borrando…" : "Sí, borrar y rehacer"}
    </button>
  );
}

/**
 * Entrar a una fase y poder borrar lo que lleva para rehacerla. Primero explica qué se borra y qué no
 * (la guía pide que toda acción destructiva diga su consecuencia).
 */
export function ResetPhase({ phase, name, deletes, alsoDeletes, keeps }: { phase: PhaseId; name: string; deletes: string; alsoDeletes?: string; keeps: string }) {
  const [open, setOpen] = useState(false);
  return (
    <section aria-label={`Rehacer ${name}`} className="glass-card flex flex-col gap-3 rounded-lg border border-line p-4 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold">¿Quieres rehacer {name}?</p>
          <p className="text-[13px] text-muted">Borra lo que lleva y empiezas de nuevo.</p>
        </div>
        {!open && (
          <button type="button" onClick={() => setOpen(true)} aria-expanded={false} className="btn btn-secondary btn-sm">
            <Icon name="refresh" size={16} /> Borrar y rehacer
          </button>
        )}
      </div>
      {open && (
        <form action={resetPhaseAction} role="alert" className="flex flex-col gap-3 rounded-md bg-tint-red-bg p-3 text-sm text-tint-red-fg">
          <input type="hidden" name="phase" value={phase} />
          <p>
            <strong>Se borra:</strong> {deletes}
            {alsoDeletes ? ` ${alsoDeletes}` : ""}
          </p>
          <p>
            <strong>No se toca:</strong> {keeps}
          </p>
          <p className="font-semibold">No se puede deshacer.</p>
          <div className="flex flex-wrap gap-2">
            <Confirm />
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm text-ink">
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
