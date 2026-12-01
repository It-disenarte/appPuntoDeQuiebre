// Dibujos de los elementos gráficos que propone la IA. Llegan como trazos SVG (atributo `d`) en una cuadrícula de 40 × 40
// y se validan con código antes de guardarse o pintarse: solo comandos de trazo y números, nada más.
import { ELEMENT_SETS } from "./schemas";

export type ElementForma = { relleno: boolean; trazos: string[] };
/** Una opción de la ronda 5: de la biblioteca de la app (sin `forma`) o dibujada por la IA para esta marca. */
export type ElementOption = { id: string; nombre: string; porque: string; forma?: ElementForma; /** Sale de su manual de identidad. */ delManual?: boolean };

export const ELEMENTS_PER_TANDA = 8;
export const MAX_ELEMENT_TANDAS = 2;

const ALLOWED = /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]+$/;
const START = /^\s*[Mm]/;
const NUMBER = /-?\d*\.?\d+(?:[eE][+-]?\d+)?/g;

/** ¿Es un trazo seguro y razonable? Empieza con M, solo usa comandos de trazo, y todo cae dentro (o casi) de la cuadrícula. */
export function validPath(d: unknown): d is string {
  if (typeof d !== "string" || d.length < 4 || d.length > 600) return false;
  if (!ALLOWED.test(d) || !START.test(d)) return false;
  const nums = d.match(NUMBER) ?? [];
  if (nums.length < 4 || nums.length > 120) return false;
  return nums.every((n) => Number.isFinite(Number(n)) && Math.abs(Number(n)) <= 60);
}

export function validForma(f: unknown): f is ElementForma {
  const x = f as ElementForma | undefined;
  return Boolean(x) && typeof x!.relleno === "boolean" && Array.isArray(x!.trazos) && x!.trazos.length >= 1 && x!.trazos.length <= 4 && x!.trazos.every(validPath);
}

/** Huella corta del dibujo: sirve de identificador y para no repetir. */
export function shapeId(f: ElementForma): string {
  let h = 5381;
  for (const ch of `${f.relleno ? 1 : 0}|${f.trazos.map((t) => t.replace(/\s+/g, "")).join("|")}`) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
  return `ia-${h.toString(36)}`;
}

/** Las 8 de la biblioteca de la app para la tanda `n` (respaldo y modo de prueba). */
export const builtinTanda = (n: number): ElementOption[] => ELEMENT_SETS[Math.min(Math.max(n, 0), ELEMENT_SETS.length - 1)]!.map((e) => ({ id: e.id, nombre: e.label, porque: "" }));

/**
 * Deja solo los dibujos válidos y distintos (entre sí y de los `taken`). Si la IA dio menos de 8, se completa con la biblioteca
 * de la app (nunca se queda atorada la ronda).
 */
export function sanitizeElementOptions(raw: unknown[], opts: { taken?: Set<string>; allowBuiltin?: boolean; tanda: number }): ElementOption[] {
  const seen = new Set(opts.taken ?? []);
  const out: ElementOption[] = [];
  const builtinIds = new Set(ELEMENT_SETS.flat().map((e) => e.id as string));
  const list = [...(raw as { id?: unknown; nombre?: unknown; porque?: unknown; relleno?: unknown; trazos?: unknown; forma?: unknown; del_manual?: unknown }[])];
  // Los de su manual de identidad van primero (solo en la primera tanda).
  if (opts.tanda === 0) list.sort((a, b) => Number(b?.del_manual === true) - Number(a?.del_manual === true));
  for (const o of list) {
    if (out.length >= ELEMENTS_PER_TANDA) break;
    const nombre = typeof o?.nombre === "string" ? o.nombre.trim().slice(0, 40) : "";
    const porque = typeof o?.porque === "string" ? o.porque.trim().slice(0, 140) : "";
    // De la biblioteca (solo en modo de prueba).
    if (opts.allowBuiltin && typeof o?.id === "string" && builtinIds.has(o.id) && !seen.has(o.id)) {
      seen.add(o.id);
      out.push({ id: o.id, nombre: nombre || o.id, porque });
      continue;
    }
    const forma = o?.forma ?? { relleno: o?.relleno === true, trazos: o?.trazos };
    if (!validForma(forma)) continue;
    const clean: ElementForma = { relleno: forma.relleno, trazos: forma.trazos.map((t) => t.trim()) };
    const id = shapeId(clean);
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ id, nombre: nombre || "Elemento", porque, forma: clean, ...(opts.tanda === 0 && o?.del_manual === true ? { delManual: true } : {}) });
  }
  if (out.length < ELEMENTS_PER_TANDA) {
    for (const b of builtinTanda(opts.tanda).concat(builtinTanda(opts.tanda === 0 ? 1 : 0))) {
      if (out.length >= ELEMENTS_PER_TANDA) break;
      if (!seen.has(b.id)) {
        seen.add(b.id);
        out.push(b);
      }
    }
  }
  return out;
}

/** Los identificadores ya vistos en tandas anteriores (para no repetir). */
export const takenIds = (tandas: ElementOption[][]): Set<string> => new Set(tandas.flat().map((o) => o.id));
