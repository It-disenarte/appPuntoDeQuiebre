// "Tus colores": lo que la persona ya tiene (manual de identidad) o le gusta, antes de las rondas de paletas.
import { z } from "zod";
import { contrastRatio, HEX, luminance, MIN_CONTRAST, mix, normHex } from "./contrast";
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
] as const;

export const MAX_FAVORITES = 3;
export const MAX_TONES = 2;
export const MAX_BRAND_COLORS = 6;
export const MANUAL_MAX_BYTES = 20 * 1024 * 1024;

const hex = z.string().regex(HEX).transform(normHex);

export const colorPrefsSchema = z.object({
  /** manual = sus colores de marca (se respetan tal cual); favoritos = punto de partida; ninguna = que la app proponga. */
  origen: z.enum(["manual", "favoritos", "ninguna"]),
  colores: z.array(hex).max(MAX_BRAND_COLORS).default([]),
  tonos: z.array(z.string()).max(MAX_TONES).default([]),
  nota: z.string().max(200).default(""),
});
export type ColorPrefs = z.infer<typeof colorPrefsSchema>;

/** Arma las preferencias de "favoritos": los colores salen de la lista (no de lo que mande el navegador). */
export function favoritesPrefs(colorIds: string[], toneIds: string[], nota: string): ColorPrefs {
  const colores = FAVORITE_COLORS.filter((c) => colorIds.includes(c.id)).slice(0, MAX_FAVORITES).map((c) => c.hex as string);
  const tonos = FAVORITE_TONES.filter((t) => toneIds.includes(t.id)).slice(0, MAX_TONES).map((t) => t.id as string);
  const clean = nota.trim().slice(0, 200);
  return { origen: colores.length || tonos.length || clean ? "favoritos" : "ninguna", colores, tonos, nota: clean };
}

const BLACK = "#000000";
const WHITE = "#FFFFFF";
/** Un acento distinto cuando solo hay un color: el que más se separe del principal. */
const accentFor = (principal: string) => ["#F4C542", "#1FA3C4", "#E8604C"].find((c) => contrastRatio(c, principal) >= 2) ?? "#F4C542";

/**
 * Dos paletas legibles hechas con SUS colores. Sirve para respetar exactamente un manual de identidad y como versión
 * de prueba (sin IA) para los favoritos.
 */
export function palettesFromColors(prefs: ColorPrefs, variant = 0): PaletteOption[] {
  const list = prefs.colores;
  if (!list.length) return [];
  const turn = list.length > 1 ? variant % list.length : 0;
  const rotated = [...list.slice(turn), ...list.slice(0, turn)];
  const soft = prefs.tonos.includes("pastel") && prefs.origen !== "manual";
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
