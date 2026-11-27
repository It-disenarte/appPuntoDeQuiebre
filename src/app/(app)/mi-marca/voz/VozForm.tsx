"use client";

import { useActionState } from "react";
import { Button, ButtonLink, Card, FormError, TextAreaField } from "@/components/ui";
import { saveVoiceAction, type BrujulaState } from "@/lib/brujula/actions";
import { muletillasToText, VOICE_LIST_FIELDS, VOICE_TEXT_FIELDS } from "@/lib/brujula/voice-edit";
import type { PerfilVozV1 } from "@/lib/skills/schemas";

const FORMALITY = ["Muy casual", "Casual", "Intermedio", "Formal", "Muy formal"];

/** Alto del cuadro según lo que ya trae, para leerlo sin tener que desplazarse por dentro. */
const rowsFor = (v: string) => Math.min(12, Math.max(3, v.split("\n").reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 36)), 0) + 1));

export function VozForm({ profile }: { profile: PerfilVozV1 }) {
  const [state, action, pending] = useActionState<BrujulaState, FormData>(saveVoiceAction, undefined);
  // Si hubo un error se conserva lo que la persona había escrito.
  const val = (k: string, saved: string) => {
    const v = state?.fields?.[k];
    return typeof v === "string" ? v : saved;
  };
  const area = (name: string, label: string, saved: string) => {
    const value = val(name, saved);
    return <TextAreaField key={name} label={label} name={name} defaultValue={value} rows={rowsFor(value)} />;
  };

  return (
    <form action={action} className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="formalidad" className="text-sm font-semibold text-ink-800">
            Formalidad
          </label>
          <select id="formalidad" name="formalidad" defaultValue={val("formalidad", String(profile.formalidad))} className="h-12 rounded-xl border border-ink-300 bg-blanco px-3 text-base">
            {FORMALITY.map((f, i) => (
              <option key={f} value={i + 1}>
                {f} ({i + 1} de 5)
              </option>
            ))}
          </select>
        </div>
        {VOICE_TEXT_FIELDS.map(([k, label]) => area(k, label, profile[k]))}
      </Card>

      <Card className="flex flex-col gap-4">
        <p className="text-sm text-ink-600">En las listas, escribe una cosa por renglón. Para quitar algo, borra su renglón.</p>
        {VOICE_LIST_FIELDS.map(([k, label]) => area(k, label, profile[k].join("\n")))}
        {area("muletillas", "Muletillas (palabra: cuándo la usas)", muletillasToText(profile.muletillas))}
      </Card>

      <FormError message={state?.error} />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Guardando…" : "Guardar cambios"}
        </Button>
        <ButtonLink href="/mi-marca/voz" variant="ghost">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  );
}
