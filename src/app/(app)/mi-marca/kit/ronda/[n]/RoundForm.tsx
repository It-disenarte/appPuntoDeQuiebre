"use client";

import { useActionState, useState } from "react";
import { Button, cn, FormError } from "@/components/ui";
import { ElementGlyph, ReelCover, Swatches, type Look } from "@/components/kit/KitPreview";
import { chooseElementsAction, chooseManualAction, chooseOptionsAction, refreshAction, startRoundAction, type KitActionState } from "@/lib/kit/actions";
import { submitKeepingState } from "@/lib/form-submit";
import { fontStack } from "@/lib/kit/fonts";
import { contrastRatio } from "@/lib/kit/contrast";
import { elementColor, MIN_ELEMENT_CONTRAST, suggestedColors } from "@/lib/kit/element-colors";
import { MAX_ELEMENT_TANDAS, type ElementOption } from "@/lib/kit/element-shapes";
import { ELEMENTS, MAX_ELEMENTS, type ElementPick, type FontOption, type PaletteOption, type TitleOption } from "@/lib/kit/schemas";
import { titleLookOf } from "@/lib/kit/look";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";
import { Icon } from "@/components/ui/Icon";
import { CustomColor } from "../../colores/CustomColor";

type Opt = PaletteOption | FontOption | TitleOption;
type ManualData = { presets: { id: string; nombre: string }[]; styles: { id: string; nombre: string }[]; titleFonts: string[]; textFonts: string[] };

const card = "flex cursor-pointer flex-col gap-2 rounded-lg border border-line-input bg-card p-3 has-[:checked]:border-accent has-[:checked]:ring-4 has-[:checked]:ring-accent/15";

function Preview({ n, option, look, hook }: { n: number; option: Opt; look: Look; hook: string }) {
  if (n <= 2) {
    const o = option as PaletteOption;
    const l: Look = { ...look, colores: o.colores };
    return (
      <>
        <ReelCover look={l} text={hook} />
        <Swatches colores={o.colores} />
      </>
    );
  }
  if (n === 3) {
    const o = option as FontOption;
    const c = look.colores;
    return (
      <div style={{ background: c.fondo, borderRadius: 12, padding: 14, minHeight: 150 }}>
        <p style={{ fontFamily: fontStack(o.titulos), fontSize: 24, lineHeight: 1.1, color: c.texto, fontWeight: 700 }}>{hook}</p>
        <p style={{ fontFamily: fontStack(o.texto), fontSize: 13, color: c.texto, marginTop: 10, fontWeight: 700 }}>Así se lee tu texto: claro, con acentos y ñ.</p>
        <p className="mt-3 text-[11px] text-muted">
          {o.titulos} + {o.texto}
        </p>
      </div>
    );
  }
  const o = option as TitleOption;
  return <ReelCover look={{ ...look, title: titleLookOf(o) }} text={hook} />;
}

function Cards({ n, tandas, look, hook, multiple }: { n: number; tandas: Opt[][]; look: Look; hook: string; multiple: boolean }) {
  const last = tandas.length - 1;
  // Las letras de su manual de identidad llegan ya elegidas: solo las revisa.
  const fromManual = (tandas[last] ?? []).find((o) => (o as { delManual?: boolean }).delManual);
  const [picked, setPicked] = useState<string[]>(() => (fromManual ? [`${last}:${fromManual.id}`] : []));
  const toggle = (v: string) => setPicked((cur) => (multiple ? (cur.includes(v) ? cur.filter((x) => x !== v) : cur.length < 2 ? [...cur, v] : cur) : [v]));
  const renderTanda = (t: number) => (
    <div className="grid grid-cols-2 gap-3">
      {tandas[t]!.map((o) => {
        const value = `${t}:${o.id}`;
        return (
          <label key={value} className={card}>
            <input type={multiple ? "checkbox" : "radio"} name="opcion" value={value} checked={picked.includes(value)} onChange={() => toggle(value)} className="sr-only" />
            <Preview n={n} option={o} look={look} hook={hook} />
            <span className="text-sm font-semibold">
              {(o as { nombre?: string }).nombre || `Opción ${o.id}`}
              {(o as { delManual?: boolean }).delManual && <span className="ml-2 rounded-sm bg-nav-active-bg px-1.5 py-0.5 text-[11px] font-semibold text-nav-active-fg">De tu manual</span>}
            </span>
            {(o as { porque?: string }).porque && <span className="text-xs text-muted">{(o as { porque?: string }).porque}</span>}
          </label>
        );
      })}
    </div>
  );
  return (
    <div className="flex flex-col gap-4">
      {renderTanda(last)}
      {last > 0 && (
        <details className="rounded-lg bg-hover p-3">
          <summary className="cursor-pointer text-sm font-semibold">Ver opciones anteriores ({last})</summary>
          <div className="mt-3 flex flex-col gap-5">
            {Array.from({ length: last }, (_, i) => (
              <div key={i}>
                <p className="mb-2 text-xs font-semibold text-muted">Tanda {i + 1}</p>
                {renderTanda(i)}
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export function StartRound({ n }: { n: number }) {
  const [state, action, pending] = useActionState<KitActionState, FormData>(startRoundAction, undefined);
  return (
    <form onSubmit={submitKeepingState(action)} className="flex flex-col gap-3">
      <FormError message={state?.error} />
      <input type="hidden" name="ronda" value={n} />
      <Button type="submit" size="lg" disabled={pending} className="self-start">
        {pending && <LoadingOverlay title={n === 5 ? "Dibujando tus elementos…" : "Preparando tus opciones…"} />}{pending ? (n === 5 ? "Dibujando tus elementos…" : "Preparando tus opciones…") : n === 5 ? "Dibujar mis elementos" : "Empezar esta ronda"}
      </Button>
    </form>
  );
}

export function RoundForm({ n, tandas, look, hook, refreshes, maxRefresh, manual }: { n: 1 | 2 | 3 | 4; tandas: Opt[][]; look: Look; hook: string; refreshes: number; maxRefresh: number; manual: ManualData }) {
  const [state, action, pending] = useActionState<KitActionState, FormData>(chooseOptionsAction, undefined);
  const [rState, rAction, rPending] = useActionState<KitActionState, FormData>(refreshAction, undefined);
  const [mState, mAction, mPending] = useActionState<KitActionState, FormData>(chooseManualAction, undefined);
  const multiple = n === 4;
  const left = maxRefresh - refreshes;

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={submitKeepingState(action)} className="flex flex-col gap-4">
        <FormError message={state?.error} />
        <input type="hidden" name="ronda" value={n} />
        <Cards n={n} tandas={tandas} look={look} hook={hook} multiple={multiple} />
        <p className="text-xs text-muted">{multiple ? "Puedes elegir 1 o 2 estilos." : "Elige una opción."}</p>
        <Button type="submit" size="lg" disabled={pending} className="self-start">
          {pending ? "Guardando…" : "Continuar"}
        </Button>
      </form>

      {left > 0 ? (
        <form onSubmit={submitKeepingState(rAction)} className="flex flex-col gap-2 rounded-lg bg-hover p-4">
          <FormError message={rState?.error} />
          <input type="hidden" name="ronda" value={n} />
          <label htmlFor="nota" className="text-sm font-semibold text-ink">
            ¿Ninguna te convence? Cuéntanos qué no te gustó (opcional)
          </label>
          <input id="nota" name="nota" maxLength={300} className="h-12 rounded-md border border-line-input bg-card px-4 text-base outline-none focus:border-muted focus:ring-1 focus:ring-muted" />
          <Button type="submit" variant="outline" size="sm" disabled={rPending} className="self-start">
            {rPending ? "Buscando nuevas opciones…" : "Ninguna me convence"}
          </Button>
          <p className="text-xs text-muted">{left === 1 ? "Puedes pedir opciones nuevas 1 vez más en esta ronda." : `Puedes pedir opciones nuevas ${left} veces más en esta ronda.`} Después eliges de una lista.</p>
        </form>
      ) : (
        <form onSubmit={submitKeepingState(mAction)} className="flex flex-col gap-3 rounded-lg bg-hover p-4">
          <p className="text-sm font-semibold">Ya usaste los 2 cambios. Elige tú de esta lista corta:</p>
          <FormError message={mState?.error} />
          <input type="hidden" name="ronda" value={n} />
          {n <= 2 && (
            <select name="preset" defaultValue="" className="h-12 rounded-md border border-line-input bg-card px-4 text-base" aria-label="Paleta">
              <option value="" disabled>
                Elige una paleta
              </option>
              {manual.presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
          )}
          {n === 3 && (
            <div className="grid grid-cols-2 gap-3">
              <select name="titulos" defaultValue="" className="h-12 rounded-md border border-line-input bg-card px-3 text-base" aria-label="Letra de títulos">
                <option value="" disabled>
                  Letra de títulos
                </option>
                {manual.titleFonts.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <select name="texto" defaultValue="" className="h-12 rounded-md border border-line-input bg-card px-3 text-base" aria-label="Letra de texto">
                <option value="" disabled>
                  Letra de texto
                </option>
                {manual.textFonts.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          )}
          {n === 4 && (
            <select name="style" defaultValue="" className="h-12 rounded-md border border-line-input bg-card px-4 text-base" aria-label="Estilo de títulos">
              <option value="" disabled>
                Elige un estilo
              </option>
              {manual.styles.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          )}
          <Button type="submit" variant="outline" size="sm" disabled={mPending} className="self-start">
            {mPending ? "Guardando…" : "Usar esta"}
          </Button>
        </form>
      )}
    </div>
  );
}

/**
 * Ronda 5: dos tandas de 8 elementos dibujados para esta marca (la IA los propone; sin IA salen los de la biblioteca de la app).
 * Cada elegido lleva el color que sugiere su paleta, o el que la persona prefiera (tablero, código o cuentagotas).
 */
export function ElementsForm({ look, initial, tandas, saved }: { look: Look; initial: ElementPick[]; tandas: ElementOption[][]; saved: boolean }) {
  const [state, action, pending] = useActionState<KitActionState, FormData>(chooseElementsAction, undefined);
  const [rState, rAction, rPending] = useActionState<KitActionState, FormData>(refreshAction, undefined);
  const fondo = look.colores.fondo;
  const suggested = suggestedColors(look.colores);
  // Se ve la tanda más nueva; con las dos ya generadas se puede ir y venir.
  const [view, setView] = useState<number | null>(null);
  const shown = view ?? tandas.length - 1;
  const canMore = tandas.length < MAX_ELEMENT_TANDAS;
  // Si todavía no ha guardado esta ronda, los elementos de su manual de identidad llegan ya elegidos para que los revise.
  const [picked, setPicked] = useState<ElementPick[]>(() =>
    saved
      ? initial.map((e) => ({ ...e, color: elementColor(e.color, look.colores) }))
      : (tandas[0] ?? []).filter((o) => o.delManual).slice(0, MAX_ELEMENTS).map((o) => ({ id: o.id, nombre: o.nombre, forma: o.forma, color: suggested[0]!.hex })),
  );
  const [picking, setPicking] = useState<string | null>(null);
  const find = (id: string) => picked.find((p) => p.id === id);
  const toggle = (o: ElementOption) =>
    setPicked((cur) => (cur.some((p) => p.id === o.id) ? cur.filter((p) => p.id !== o.id) : cur.length < MAX_ELEMENTS ? [...cur, { id: o.id, nombre: o.nombre, forma: o.forma, color: suggested[0]!.hex }] : cur));
  const paint = (id: string, color: string) => setPicked((cur) => cur.map((p) => (p.id === id ? { ...p, color } : p)));
  const nameOf = (p: ElementPick) => p.nombre ?? ELEMENTS.find((e) => e.id === p.id)?.label ?? p.id;

  return (
    <div className="flex flex-col gap-4">
      <FormError message={rState?.error} />
      <div className="flex items-center justify-between gap-3">
        <p className="rotulo text-muted">
          Tanda {shown + 1} de {MAX_ELEMENT_TANDAS}
        </p>
        {canMore ? (
          <form onSubmit={submitKeepingState(rAction)}>
            <input type="hidden" name="ronda" value={5} />
            <Button type="submit" variant="outline" size="sm" disabled={rPending}>
              {rPending && <LoadingOverlay title="Dibujando otros 8 para tu marca…" />}
              <Icon name="refresh" size={16} /> {rPending ? "Dibujando…" : "Ver otros 8"}
            </Button>
          </form>
        ) : (
          <Button type="button" variant="outline" size="sm" onClick={() => setView(shown === 0 ? tandas.length - 1 : 0)}>
            <Icon name="refresh" size={16} /> {shown === 0 ? "Ver la otra tanda" : "Ver la primera tanda"}
          </Button>
        )}
      </div>

      <form onSubmit={submitKeepingState(action)} className="flex flex-col gap-4">
        <FormError message={state?.error} />
        <div className="grid grid-cols-4 gap-3">
          {(tandas[shown] ?? []).map((o) => {
            const mine = find(o.id);
            return (
              <label key={o.id} title={o.porque || undefined} className={cn(card, "items-center", !mine && picked.length >= MAX_ELEMENTS && "opacity-50")}>
                <input type="checkbox" checked={Boolean(mine)} onChange={() => toggle(o)} className="sr-only" />
                <span className="grid size-14 place-items-center rounded-lg border border-line" style={{ background: fondo }}>
                  <ElementGlyph id={o.id} forma={o.forma} color={mine?.color ?? suggested[0]!.hex} size={36} />
                </span>
                <span className="text-center text-xs font-semibold">{o.nombre}</span>
                {o.delManual && <span className="rounded-sm bg-nav-active-bg px-1.5 py-0.5 text-[10px] font-semibold text-nav-active-fg">De tu manual</span>}
              </label>
            );
          })}
        </div>

        <p className="text-xs text-muted">
          {picked.length} de {MAX_ELEMENTS} elegidos. Son opcionales.
        </p>

        {picked.map((p) => {
          const inPalette = suggested.some((c) => c.hex === p.color);
          const faint = contrastRatio(p.color!, fondo) < MIN_ELEMENT_CONTRAST;
          return (
            <fieldset key={p.id} className="flex flex-col gap-3 rounded-lg border border-line bg-hover p-4">
              <input type="hidden" name="elemento" value={p.id} />
              <input type="hidden" name={`color_${p.id}`} value={p.color!} />
              <legend className="sr-only">Color de {nameOf(p)}</legend>
              <div className="flex items-center gap-3">
                <span className="grid size-14 shrink-0 place-items-center rounded-lg border border-line" style={{ background: fondo }}>
                  <ElementGlyph id={p.id} forma={p.forma} color={p.color!} size={36} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">Color de «{nameOf(p)}»</p>
                  <p className="text-xs text-muted">Te sugerimos los de tu paleta. También puedes elegir otro.</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label={`Colores sugeridos para ${nameOf(p)}`}>
                {suggested.map((c, i) => (
                  <button key={c.hex} type="button" aria-pressed={p.color === c.hex} onClick={() => (paint(p.id, c.hex), setPicking(null))} className="opcion tap gap-2">
                    <span aria-hidden className="size-5 rounded-full border border-line-input" style={{ background: c.hex }} />
                    {c.label}
                    {i === 0 && <span className="text-xs font-medium opacity-80">· recomendado</span>}
                  </button>
                ))}
                {!inPalette && (
                  <button type="button" aria-pressed="true" className="opcion tap gap-2">
                    <span aria-hidden className="size-5 rounded-full border border-line-input" style={{ background: p.color! }} />
                    Tu color
                  </button>
                )}
                <button type="button" aria-expanded={picking === p.id} onClick={() => setPicking(picking === p.id ? null : p.id)} className="opcion tap gap-2">
                  <Icon name="pipette" size={16} /> Otro color
                </button>
              </div>
              {faint && <p className="text-xs font-semibold text-stage-conv-fg">Este color casi no se ve sobre tu fondo. Mejor elige uno más fuerte.</p>}
              {picking === p.id && <CustomColor full={false} onAdd={(hex) => (paint(p.id, hex), setPicking(null))} />}
            </fieldset>
          );
        })}

        <Button type="submit" size="lg" disabled={pending} className="self-start">
          {pending ? "Guardando…" : picked.length ? "Continuar" : "Continuar sin elementos"}
        </Button>
      </form>
    </div>
  );
}
