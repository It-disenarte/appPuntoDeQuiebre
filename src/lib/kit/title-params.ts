// Estilos de título «a la medida»: la IA los arma combinando piezas (letra, trazo, sombra, subrayado, caja, textura) y el código
// los valida. Sirve para seguir instrucciones como «que parezca hecho a lápiz» o «estilo neón», que una biblioteca fija no puede.
import { z } from "zod";
import { titleFont } from "./fonts";

/** A qué color de SU paleta se refiere cada pieza: nunca un color inventado. */
export const TITLE_ROLES = ["texto", "principal", "acento", "fondo"] as const;
export const TITLE_OUTLINES = ["ninguno", "fino", "grueso", "lapiz"] as const;
export const TITLE_SHADOWS = ["ninguna", "suave", "dura", "doble", "lapiz", "brillo"] as const;
export const TITLE_UNDERLINES = ["ninguno", "recto", "ondulado", "doble", "lapiz", "marcador", "garabato"] as const;
export const TITLE_BOXES = ["ninguna", "solida", "translucida", "banda", "lapiz", "etiqueta", "papel", "globo"] as const;
export const TITLE_TEXTURES = ["ninguna", "lapiz", "tiza"] as const;

const num = (min: number, max: number, fallback: number) => z.number().min(min).max(max).catch(fallback);

export const titleParamSchema = z.object({
  /** Familia de la lista de la app. Si no es válida se ignora y se usa la de su kit. */
  fuente: z.string().max(60).optional().catch(undefined),
  peso: num(300, 900, 700),
  mayusculas: z.boolean().catch(false),
  tracking: num(-0.05, 0.25, 0),
  inclinacion: num(-8, 8, 0),
  color: z.enum(TITLE_ROLES).catch("texto"),
  detalle: z.enum(TITLE_ROLES).catch("acento"),
  contorno: z.enum(TITLE_OUTLINES).catch("ninguno"),
  hueco: z.boolean().catch(false),
  sombra: z.enum(TITLE_SHADOWS).catch("ninguna"),
  subrayado: z.enum(TITLE_UNDERLINES).catch("ninguno"),
  caja: z.enum(TITLE_BOXES).catch("ninguna"),
  textura: z.enum(TITLE_TEXTURES).catch("ninguna"),
});
export type TitleParam = z.infer<typeof titleParamSchema>;

/** Lo que de verdad cambia el aspecto: un estilo sin nada de esto sería igual al básico. */
export const hasLook = (p: TitleParam) =>
  p.contorno !== "ninguno" || p.sombra !== "ninguna" || p.subrayado !== "ninguno" || p.caja !== "ninguna" || p.textura !== "ninguna" || p.hueco || p.mayusculas || p.tracking !== 0 || p.inclinacion !== 0 || Boolean(p.fuente) || p.peso !== 700 || p.color !== "texto";

/** Valida lo que mandó la IA: completa lo que falte y quita una letra que la app no conoce. Devuelve null si no es un estilo. */
export function cleanParam(raw: unknown): TitleParam | null {
  if (!raw || typeof raw !== "object") return null;
  const parsed = titleParamSchema.safeParse(raw);
  if (!parsed.success) return null;
  const p = parsed.data;
  const fuente = p.fuente ? (titleFont(p.fuente) ?? undefined) : undefined;
  const out: TitleParam = { ...p, fuente };
  if (!fuente) delete out.fuente;
  return hasLook(out) ? out : null;
}

/** Los campos de siempre (para el video editado), lo más cercano a un estilo armado con piezas. */
export function legacyFromParam(p: TitleParam) {
  const caja = p.caja === "solida" || p.caja === "etiqueta" || p.caja === "globo" ? ("solida" as const) : p.caja === "translucida" ? ("translucida" as const) : p.caja === "banda" ? ("banda" as const) : ("ninguna" as const);
  const resaltado = p.subrayado === "marcador" ? ("marcador" as const) : p.subrayado === "ninguno" ? ("ninguno" as const) : ("linea" as const);
  return { mayusculas: p.mayusculas, caja, alineacion: "centro" as const, resaltado };
}

/** Huella del estilo: sirve para no repetir uno que ya se mostró. */
export const paramSignature = (p: TitleParam) => JSON.stringify(Object.entries(p).sort(([a], [b]) => a.localeCompare(b)));
