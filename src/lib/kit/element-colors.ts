// Colores sugeridos para los elementos gráficos, sacados de la paleta que eligió la persona.
import { contrastRatio, HEX, normHex } from "./contrast";
import type { Colores } from "./schemas";

/** Debajo de esto el elemento casi no se ve sobre el fondo. */
export const MIN_ELEMENT_CONTRAST = 2.5;

const ROLES = [
  ["acento", "Acento"],
  ["principal", "Principal"],
  ["texto", "Texto"],
] as const;

/** Colores de su paleta que sí se ven sobre su fondo, en orden de recomendación (primero el acento). */
export function suggestedColors(c: Colores): { hex: string; label: string }[] {
  const out: { hex: string; label: string }[] = [];
  for (const [key, label] of ROLES) {
    const hex = normHex(c[key]);
    if (contrastRatio(hex, c.fondo) >= MIN_ELEMENT_CONTRAST && !out.some((o) => o.hex === hex)) out.push({ hex, label });
  }
  return out.length ? out : [{ hex: normHex(c.texto), label: "Texto" }];
}

/** El color de un elemento: el que eligió o, si no, el primero que sugiere su paleta. */
export function elementColor(color: string | null | undefined, c: Colores): string {
  return color && HEX.test(color) ? normHex(color) : suggestedColors(c)[0]!.hex;
}
