// Lo que se toma del manual de identidad de la persona para las rondas de tipografías.
import { TEXT_FONTS } from "./fonts";
import type { Identidad } from "./preferences";
import type { FontOption } from "./schemas";

/**
 * La pareja de letras de su manual (título + texto), lista para ser la primera opción de la ronda 3.
 * Si el manual usa una sola familia para todo, el texto lleva una de lectura distinta (la app siempre pide dos).
 */
export function manualFontPair(ident: Identidad["tipografias"] | undefined, others: FontOption[]): FontOption | null {
  if (!ident?.titulos && !ident?.texto) return null;
  const titulos = ident.titulos?.app ?? others.find((o) => o.titulos !== ident.texto?.app)?.titulos ?? "Poppins";
  const texto = ident.texto && ident.texto.app !== titulos ? ident.texto.app : (TEXT_FONTS.find((f) => f !== titulos) ?? "Nunito");
  const inexact = [ident.titulos, ident.texto].filter((f) => f && !f.exacta).map((f) => f!.manual);
  const porque = inexact.length ? `Tu manual usa ${inexact.join(" y ")}; esta es la más parecida que tenemos` : `Las letras de tu manual: ${titulos} para titular y ${texto} para leer`;
  return { id: "A", nombre: "Letras de tu manual", titulos, texto, porque, delManual: true } as FontOption;
}
