// "Tus colores": lo que la persona ya tiene (manual de identidad) o le gusta, antes de las rondas de paletas.
import { z } from "zod";
import { contrastRatio, HEX, luminance, MIN_CONTRAST, mix, normHex } from "./contrast";
import { textFont, titleFont } from "./fonts";
import { hexToHsv } from "./hsv";
import type { PaletteOption } from "./schemas";

export const FAVORITE_COLORS = [
  { id: "rojo", label: "Rojo", hex: "#D32F2F" },
  { id: "naranja", label: "Naranja", hex: "#F26B1D" },
  { id: "amarillo", label: "Amarillo", hex: "#F4C20D" },
  { id: "verde_lima", label: "Verde lima", hex: "#A4D61A" },
  { id: "verde", label: "Verde", hex: "#2E7D4F" },
  { id: "turquesa", label: "Turquesa", hex: "#119DA4" },
  { id: "azul", label: "Azul", hex: "#2457D6" },
  { id: "azul_marino", label: "Azul marino", hex: "#14365D" },
  { id: "morado", label: "Morado", hex: "#6A2FB8" },
  { id: "rosa", label: "Rosa", hex: "#D6247A" },
  { id: "cafe", label: "Café / tierra", hex: "#8A5230" },
  { id: "negro", label: "Negro", hex: "#16161A" },
] as const;

export const FAVORITE_TONES = [
  { id: "vivos", label: "Vivos" },
  { id: "pastel", label: "Pastel" },
  { id: "calidos", label: "Cálidos" },
  { id: "frios", label: "Fríos" },
  { id: "oscuros", label: "Oscuros" },
  { id: "neutros", label: "Neutros" },
  { id: "tierra", label: "Tierra / naturales" },
  { id: "empolvados", label: "Empolvados" },
  { id: "elegantes", label: "Elegantes" },
  { id: "intensos", label: "Intensos tipo joya" },
  { id: "neon", label: "Neón" },
  { id: "retro", label: "Retro / vintage" },
  { id: "metalicos", label: "Dorados y plateados" },
  { id: "blanco_negro", label: "Blanco y negro" },
] as const;

export const MAX_FAVORITES = 3;
export const MAX_TONES = 2;
export const MAX_BRAND_COLORS = 6;
export const MANUAL_MAX_BYTES = 20 * 1024 * 1024;

const hex = z.string().regex(HEX).transform(normHex);

/** Una tipografía del manual: cómo se llama allá, la que usaremos (de la lista de la app) y si es la misma. */
export const manualFontSchema = z.object({ manual: z.string().trim().max(60), app: z.string().max(60), exacta: z.boolean().default(false), /** Se bajó de Google Fonts porque no estaba en la lista de la app. */ descargada: z.boolean().optional() });
/** Lo que se leyó del manual además de los colores: tipografías y elementos gráficos de marca. */
export const identidadSchema = z.object({
  tipografias: z.object({ titulos: manualFontSchema.optional(), texto: manualFontSchema.optional() }).default({}),
  elementos: z.array(z.object({ nombre: z.string().trim().min(1).max(40), descripcion: z.string().trim().max(140).default("") })).max(4).default([]),
});
export type Identidad = z.infer<typeof identidadSchema>;
export const hasIdentidad = (i?: Identidad | null): i is Identidad => Boolean(i && (i.tipografias.titulos || i.tipografias.texto || i.elementos.length));

/** Valida lo que manda el navegador: las tipografías tienen que ser de la lista de la app. */
export function parseIdentidad(raw: string): Identidad | undefined {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return undefined;
  }
  const p = identidadSchema.safeParse(json);
  if (!p.success) return undefined;
  const t = p.data.tipografias;
  const titulos = t.titulos && titleFont(t.titulos.app) ? { ...t.titulos, app: titleFont(t.titulos.app)! } : undefined;
  const texto = t.texto && textFont(t.texto.app) ? { ...t.texto, app: textFont(t.texto.app)! } : undefined;
  const out: Identidad = { tipografias: { ...(titulos ? { titulos } : {}), ...(texto ? { texto } : {}) }, elementos: p.data.elementos };
  return hasIdentidad(out) ? out : undefined;
}

export const colorPrefsSchema = z.object({
  /** manual = sus colores de marca (se respetan tal cual); favoritos = punto de partida; ninguna = que la app proponga. */
  origen: z.enum(["manual", "favoritos", "ninguna"]),
  colores: z.array(hex).max(MAX_BRAND_COLORS).default([]),
  tonos: z.array(z.string()).max(MAX_TONES).default([]),
  nota: z.string().max(200).default(""),
  /** Tipografías y elementos gráficos que traía su manual de identidad (se revisan en las rondas 3 y 5). */
  identidad: identidadSchema.optional(),
});
export type ColorPrefs = z.infer<typeof colorPrefsSchema>;

/** Arma las preferencias de "favoritos": colores de la lista más los suyos (solo si son un HEX válido). */
export function favoritesPrefs(colorIds: string[], toneIds: string[], nota: string, custom: string[] = []): ColorPrefs {
  // Primero los que eligió con el cuentagotas: son los más precisos y mandan en la paleta.
  const own = custom.filter((c) => HEX.test(c)).map(normHex);
  const listed = FAVORITE_COLORS.filter((c) => colorIds.includes(c.id)).map((c) => c.hex as string);
  const colores = [...new Set([...own, ...listed])].slice(0, MAX_FAVORITES);
  const tonos = FAVORITE_TONES.filter((t) => toneIds.includes(t.id)).slice(0, MAX_TONES).map((t) => t.id as string);
  const clean = nota.trim().slice(0, 200);
  return { origen: colores.length || tonos.length || clean ? "favoritos" : "ninguna", colores, tonos, nota: clean };
}

const BLACK = "#000000";
const WHITE = "#FFFFFF";
/** Con un solo color, el acento es ese mismo color en claro u oscuro (nunca uno que no eligió). */
const accentFor = (principal: string) => (luminance(principal) > 0.25 ? mix(principal, BLACK, 0.6) : mix(principal, WHITE, 0.65));

/**
 * Dos paletas legibles hechas con SUS colores. Sirve para respetar exactamente un manual de identidad y como versión
 * de prueba (sin IA) para los favoritos.
 */
export function palettesFromColors(prefs: ColorPrefs, variant = 0): PaletteOption[] {
  const list = prefs.colores;
  if (!list.length) return [];
  const turn = list.length > 1 ? variant % list.length : 0;
  const rotated = [...list.slice(turn), ...list.slice(0, turn)];
  const soft = prefs.tonos.some((t) => t === "pastel" || t === "empolvados") && prefs.origen !== "manual";
  const principal = soft ? mix(rotated[0]!, WHITE, 0.3) : rotated[0]!;
  const accent = rotated[1] ?? accentFor(principal);

  // Fondo claro: un color claro suyo si lo tiene; si no, blanco apenas teñido. Texto: su color más oscuro si se lee.
  const lightOwn = list.find((c) => c !== principal && c !== accent && luminance(c) > 0.7);
  const background = lightOwn ?? mix(WHITE, principal, 0.05 + variant * 0.02);
  const darkOwn = [...list].sort((a, b) => luminance(a) - luminance(b))[0]!;
  const text = contrastRatio(darkOwn, background) >= MIN_CONTRAST ? darkOwn : mix(principal, BLACK, 0.8);

  const dark = mix(principal, BLACK, 0.82);
  const porque = prefs.origen === "manual" ? "Con los colores de tu manual" : "A partir de tus colores favoritos";
  const suffix = variant > 0 ? ` ${variant + 1}` : "";
  return [
    { id: "A", nombre: `Tus colores en claro${suffix}`, porque, colores: { principal, acento: accent, fondo: background, texto: text } },
    { id: "B", nombre: `Tus colores en oscuro${suffix}`, porque, colores: { principal, acento: accent, fondo: dark, texto: WHITE } },
  ];
}

/** ¿El color pertenece a los suyos? Vale el mismo tono (más claro u oscuro) y los neutros (blancos, grises, negros). */
export function inFamily(color: string, own: string[]): boolean {
  const c = hexToHsv(color);
  if (c.s < 0.15 || c.v < 0.15) return true;
  return own.some((o) => {
    const x = hexToHsv(o);
    if (x.s < 0.15 || x.v < 0.15) return false;
    const diff = Math.abs(c.h - x.h);
    return Math.min(diff, 360 - diff) <= 22;
  });
}

/** Una paleta de la IA respeta sus colores solo si ninguno de los cuatro es ajeno. */
export const followsColors = (o: Pick<PaletteOption, "colores">, own: string[]) => Object.values(o.colores).every((x) => inFamily(x, own));

/** Cuatro variantes de la paleta elegida sin meter colores nuevos (ronda 2). */
export function paletteVariants(base: PaletteOption["colores"], turn = 0): PaletteOption[] {
  const { principal, acento } = base;
  const dark = mix(principal, BLACK, 0.82);
  const ink = mix(principal, BLACK, 0.82);
  const mk = (id: string, nombre: string, porque: string, colores: PaletteOption["colores"]): PaletteOption => ({ id, nombre: turn > 0 ? `${nombre} ${turn + 1}` : nombre, porque, colores });
  return [
    mk("A", "Fondo blanco", "Limpio, con tus colores como protagonistas", { principal, acento, fondo: mix(WHITE, principal, 0.02 * turn), texto: ink }),
    mk("B", "Fondo teñido", "El fondo lleva un toque de tu color", { principal, acento, fondo: mix(WHITE, principal, 0.14 + 0.03 * turn), texto: ink }),
    mk("C", "Al revés", "Tu segundo color pasa a ser el principal", { principal: acento, acento: principal, fondo: mix(WHITE, acento, 0.05 + 0.03 * turn), texto: mix(acento, BLACK, 0.82) }),
    mk("D", "Versión oscura", "El mismo estilo en modo oscuro", { principal, acento: contrastRatio(acento, dark) >= 2 ? acento : mix(acento, WHITE, 0.4), fondo: mix(dark, WHITE, 0.02 * turn), texto: WHITE }),
  ];
}
