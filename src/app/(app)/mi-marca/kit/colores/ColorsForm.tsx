"use client";

import { useActionState, useState } from "react";
import { Button, Card, cn, FormError } from "@/components/ui";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";
import { saveColorPrefsAction, type KitActionState } from "@/lib/kit/actions";
import { submitKeepingState } from "@/lib/form-submit";
import { errorText } from "@/lib/net-error";
import { FAVORITE_COLORS, FAVORITE_TONES, hasIdentidad, MANUAL_MAX_BYTES, MAX_FAVORITES, MAX_TONES, type Identidad } from "@/lib/kit/preferences";
import { CustomColor } from "./CustomColor";

type BrandColor = { hex: string; nombre: string };

const pick = (list: string[], id: string, max: number) => (list.includes(id) ? list.filter((x) => x !== id) : list.length < max ? [...list, id] : list);
const chip = "tap flex cursor-pointer items-center gap-2 rounded-md border border-line-input bg-card px-3 py-2 text-sm font-semibold has-[:checked]:border-accent has-[:checked]:ring-4 has-[:checked]:ring-accent/15";

/** Tipografías y elementos gráficos que se leyeron del manual: la persona deja marcados los que quiere llevar a las rondas. */
function Found({ identidad, off, setOff }: { identidad: Identidad; off: string[]; setOff: (f: (cur: string[]) => string[]) => void }) {
  const toggle = (key: string) => setOff((cur) => (cur.includes(key) ? cur.filter((x) => x !== key) : [...cur, key]));
  const fonts = (["titulos", "texto"] as const).flatMap((k) => (identidad.tipografias[k] ? [{ key: `font:${k}`, label: k === "titulos" ? "Títulos" : "Texto", f: identidad.tipografias[k]! }] : []));
  return (
    <>
      {fonts.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-semibold">Tipografías que encontramos. Quita las que no quieras usar:</legend>
          {fonts.map(({ key, label, f }) => (
            <label key={key} className={chip}>
              <input type="checkbox" checked={!off.includes(key)} onChange={() => toggle(key)} className="sr-only" />
              <span className={cn("min-w-0", off.includes(key) && "text-fg-faint line-through")}>
                {label}: <span className="font-bold">{f.manual}</span>
                {f.descargada && <span className="block text-xs font-normal text-muted">La descargamos de Google Fonts para ti.</span>}
                {!f.exacta && <span className="block text-xs font-normal text-muted">No está en Google Fonts (suele ser de pago); usaremos {f.app}, la más parecida.</span>}
              </span>
            </label>
          ))}
        </fieldset>
      )}
      {identidad.elementos.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-semibold">Elementos gráficos que encontramos. Quita los que no quieras usar:</legend>
          {identidad.elementos.map((e) => {
            const key = `el:${e.nombre}`;
            return (
              <label key={key} className={chip}>
                <input type="checkbox" checked={!off.includes(key)} onChange={() => toggle(key)} className="sr-only" />
                <span className={cn("min-w-0", off.includes(key) && "text-fg-faint line-through")}>
                  {e.nombre}
                  {e.descripcion && <span className="block text-xs font-normal text-muted">{e.descripcion}</span>}
                </span>
              </label>
            );
          })}
        </fieldset>
      )}
    </>
  );
}

/** Antes de las paletas: manual de identidad en PDF o colores y tonos favoritos. */
export function ColorsForm() {
  const [state, action, pending] = useActionState<KitActionState, FormData>(saveColorPrefsAction, undefined);
  const [has, setHas] = useState<"si" | "no" | null>(null);
  const [brand, setBrand] = useState<BrandColor[]>([]);
  const [identidad, setIdentidad] = useState<Identidad | null>(null);
  const [offExtras, setOffExtras] = useState<string[]>([]);
  const [read, setRead] = useState(false);
  const [off, setOff] = useState<string[]>([]);
  const [reading, setReading] = useState(false);
  const [readError, setReadError] = useState<string>();
  const [colors, setColors] = useState<string[]>([]);
  const [tones, setTones] = useState<string[]>([]);
  const [custom, setCustom] = useState<string[]>([]);
  const full = colors.length + custom.length >= MAX_FAVORITES;
  const chosenBrand = brand.filter((c) => !off.includes(c.hex));
  // Lo que dejó marcado del manual (tipografías y elementos) viaja con el formulario.
  const keptIdentidad: Identidad | null = identidad
    ? {
        tipografias: {
          ...(identidad.tipografias.titulos && !offExtras.includes("font:titulos") ? { titulos: identidad.tipografias.titulos } : {}),
          ...(identidad.tipografias.texto && !offExtras.includes("font:texto") ? { texto: identidad.tipografias.texto } : {}),
        },
        elementos: identidad.elementos.filter((e) => !offExtras.includes(`el:${e.nombre}`)),
      }
    : null;
  const extras = hasIdentidad(keptIdentidad) ? JSON.stringify(keptIdentidad) : "";

  async function upload(file: File | undefined) {
    if (!file) return;
    setReadError(undefined);
    setBrand([]);
    setOff([]);
    setIdentidad(null);
    setOffExtras([]);
    setRead(false);
    if (file.size > MANUAL_MAX_BYTES) return setReadError("El PDF pesa demasiado (máximo 20 MB). Sube solo las páginas de color.");
    setReading(true);
    try {
      const res = await fetch("/api/kit/manual", { method: "POST", headers: { "Content-Type": "application/pdf" }, body: file });
      const data = (await res.json().catch(() => ({}))) as { colores?: BrandColor[]; identidad?: Identidad | null; error?: string };
      if (!res.ok || !data.colores) setReadError(data.error ?? "No pude leer el PDF. Intenta de nuevo.");
      else {
        setBrand(data.colores);
        setIdentidad(hasIdentidad(data.identidad) ? data.identidad : null);
        setRead(true);
      }
    } catch (e) {
      setReadError(errorText(e, "No pude subir el PDF. Intenta de nuevo."));
    } finally {
      setReading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <p className="font-semibold">¿Tienes un manual de identidad con tus colores en PDF?</p>
        <div className="flex gap-3">
          <Button type="button" variant="outline" aria-pressed={has === "si"} onClick={() => setHas("si")}>
            Sí, lo tengo
          </Button>
          <Button type="button" variant="outline" aria-pressed={has === "no"} onClick={() => setHas("no")}>
            No tengo
          </Button>
        </div>
      </Card>

      {has === "si" && (
        <Card className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="manual" className="text-sm font-semibold text-ink">
              Sube tu manual (PDF, máximo 20 MB). Leemos tus colores, tipografías y elementos gráficos; no guardamos el archivo.
            </label>
            <input
              id="manual"
              type="file"
              accept="application/pdf,.pdf"
              disabled={reading}
              onChange={(e) => (void upload(e.target.files?.[0]), (e.target.value = ""))}
              className="text-sm file:mr-3 file:rounded-md file:border-0 file:bg-nav-active-bg file:px-4 file:py-2 file:font-semibold file:text-accent-text"
            />
            {reading && <LoadingOverlay title="Leyendo tu manual…" />}
            <FormError message={readError} />
          </div>

          {read && brand.length === 0 && hasIdentidad(identidad) && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-fg-2">No encontramos colores en tu manual, pero sí esto. Elige tus colores abajo y llevamos esto a tus rondas.</p>
              <Found identidad={identidad} off={offExtras} setOff={setOffExtras} />
            </div>
          )}
          {brand.length > 0 && (
            <form onSubmit={submitKeepingState(action)} className="flex flex-col gap-3">
              <input type="hidden" name="origen" value="manual" />
              <input type="hidden" name="extras" value={extras} />
              <p className="text-sm font-semibold">Encontramos estos colores. Quita los que no quieras usar:</p>
              <div className="flex flex-wrap gap-2">
                {brand.map((c) => (
                  <label key={c.hex} className={chip}>
                    <input type="checkbox" name="hex" value={c.hex} checked={!off.includes(c.hex)} onChange={() => setOff((cur) => (cur.includes(c.hex) ? cur.filter((x) => x !== c.hex) : [...cur, c.hex]))} className="sr-only" />
                    <span className="size-6 rounded-full border border-line-input" style={{ background: c.hex }} aria-hidden />
                    <span className={cn(off.includes(c.hex) && "text-fg-faint line-through")}>
                      {c.nombre || c.hex} <span className="font-normal text-muted">{c.nombre ? c.hex : ""}</span>
                    </span>
                  </label>
                ))}
              </div>
              {hasIdentidad(identidad) && <Found identidad={identidad} off={offExtras} setOff={setOffExtras} />}
              {hasIdentidad(identidad) && <p className="text-xs text-muted">Las tipografías y los elementos que dejes marcados se toman tal cual: esas rondas quedan listas. Si quieres cambiarlos, entras a su ronda después.</p>}
              <FormError message={state?.error} />
              <Button type="submit" size="lg" disabled={pending || !chosenBrand.length} className="self-start">
                {pending && <LoadingOverlay title="Preparando tus opciones…" />}
                {pending ? "Preparando tus opciones…" : "Usar estos colores"}
              </Button>
            </form>
          )}
        </Card>
      )}

      {(has === "no" || (has === "si" && (readError || (read && brand.length === 0)))) && (
        <Card>
          <form onSubmit={submitKeepingState(action)} className="flex flex-col gap-4">
            <input type="hidden" name="origen" value="favoritos" />
            <input type="hidden" name="extras" value={extras} />
            <fieldset className="flex min-w-0 flex-col gap-2">
              <legend className="mb-2 font-semibold">¿Cuáles son tus colores favoritos?</legend>
              <p className="text-xs text-muted">Elige hasta {MAX_FAVORITES}.</p>
              <div className="flex flex-wrap gap-2">
                {FAVORITE_COLORS.map((c) => (
                  <label key={c.id} className={cn(chip, !colors.includes(c.id) && full && "opacity-50")}>
                    <input type="checkbox" name="color" value={c.id} checked={colors.includes(c.id)} onChange={() => setColors((cur) => pick(cur, c.id, MAX_FAVORITES - custom.length))} className="sr-only" />
                    <span className="size-6 rounded-full border border-line-input" style={{ background: c.hex }} aria-hidden />
                    {c.label}
                  </label>
                ))}
                {custom.map((hex) => (
                  <button key={hex} type="button" onClick={() => setCustom((cur) => cur.filter((x) => x !== hex))} aria-label={`Quitar el color ${hex}`} className={cn(chip, "border-accent ring-4 ring-accent/15")}>
                    <input type="hidden" name="custom" value={hex} />
                    <span className="size-6 rounded-full border border-line-input" style={{ background: hex }} aria-hidden />
                    <span className="font-mono">{hex}</span>
                    <span aria-hidden>✕</span>
                  </button>
                ))}
              </div>
              <CustomColor full={full} onAdd={(hex) => setCustom((cur) => (cur.includes(hex) ? cur : [...cur, hex]))} />
            </fieldset>
            <fieldset className="flex min-w-0 flex-col gap-2">
              <legend className="mb-2 font-semibold">¿Qué tonos te gustan?</legend>
              <p className="text-xs text-muted">Elige hasta {MAX_TONES}.</p>
              <div className="flex flex-wrap gap-2">
                {FAVORITE_TONES.map((t) => (
                  <label key={t.id} className={cn(chip, !tones.includes(t.id) && tones.length >= MAX_TONES && "opacity-50")}>
                    <input type="checkbox" name="tono" value={t.id} checked={tones.includes(t.id)} onChange={() => setTones((cur) => pick(cur, t.id, MAX_TONES))} className="sr-only" />
                    {t.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="nota-color" className="text-sm font-semibold text-ink">
                ¿Algo más sobre tus colores? (opcional)
              </label>
              <input id="nota-color" name="nota" maxLength={200} placeholder="Por ejemplo: el verde de mi logo, nada de rosa" className="h-12 rounded-md border border-line-input bg-card px-4 text-base outline-none focus:border-muted focus:ring-1 focus:ring-muted" />
            </div>
            <FormError message={state?.error} />
            <Button type="submit" size="lg" disabled={pending} className="self-start">
              {pending && <LoadingOverlay title="Preparando tus opciones…" />}
              {pending ? "Preparando tus opciones…" : colors.length || custom.length || tones.length ? "Ver mis opciones" : "No sé, sorpréndeme"}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
