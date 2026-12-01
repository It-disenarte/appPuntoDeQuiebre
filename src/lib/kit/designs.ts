// Biblioteca de estilos de título (ronda 4). Cada uno se dibuja distinto y solo con los colores de la paleta elegida,
// así el nombre dice lo que se ve y las tandas nunca repiten. No la inventa la IA.
// Los campos mayusculas/caja/alineacion/resaltado son el equivalente más cercano para el video editado.
export const DESIGN_IDS = ["marcador", "etiquetas", "contorno", "retro", "gigante", "cinta", "marco", "degradado", "barra", "burbuja", "ola", "capas"] as const;
export type DesignId = (typeof DESIGN_IDS)[number];

type Design = {
  diseno: DesignId;
  nombre: string;
  porque: string;
  mayusculas: boolean;
  caja: "ninguna" | "solida" | "translucida" | "banda";
  alineacion: "centro" | "izquierda";
  resaltado: "ninguno" | "marcador" | "palabra_grande" | "linea";
};

const d = (diseno: DesignId, nombre: string, porque: string, mayusculas: boolean, caja: Design["caja"], alineacion: Design["alineacion"], resaltado: Design["resaltado"]): Design => ({ diseno, nombre, porque, mayusculas, caja, alineacion, resaltado });

/** En orden de tanda: cada grupo de 4 junta estilos que se ven muy diferentes entre sí. */
export const DESIGNS: Design[] = [
  d("marcador", "Marcatextos", "Tu palabra clave, resaltada", false, "ninguna", "centro", "marcador"),
  d("etiquetas", "Recortes", "Cada palabra en su etiqueta, como collage", true, "solida", "centro", "ninguno"),
  d("contorno", "Contorno", "Letras huecas y la última rellena", true, "ninguna", "centro", "palabra_grande"),
  d("retro", "Sombra retro", "Tarjeta con sombra marcada", false, "solida", "izquierda", "ninguno"),
  d("gigante", "Palabra gigante", "Una sola palabra se lleva todo", true, "ninguna", "izquierda", "palabra_grande"),
  d("cinta", "Cinta inclinada", "Una franja en diagonal", true, "banda", "centro", "ninguno"),
  d("marco", "Revista", "Marco fino y letras espaciadas", true, "ninguna", "centro", "ninguno"),
  d("degradado", "Degradado", "Tus dos colores fundidos en las letras", false, "ninguna", "centro", "ninguno"),
  d("barra", "Barra lateral", "Editorial, alineado a la izquierda", false, "ninguna", "izquierda", "linea"),
  d("burbuja", "Globo de plática", "Como si lo estuvieras diciendo", false, "solida", "centro", "ninguno"),
  d("ola", "Trazo a mano", "Un subrayado ondulado", false, "ninguna", "centro", "linea"),
  d("capas", "Doble sombra", "Letras con capas de color", true, "ninguna", "centro", "ninguno"),
];

export const DESIGNS_PER_ROUND = 4;

export const designOption = (x: Design, id: string) => ({ ...x, id });

/** Los 4 estilos de la tanda 0, 1 o 2. */
export const designTanda = (tanda: number) => DESIGNS.slice(tanda * DESIGNS_PER_ROUND, (tanda + 1) * DESIGNS_PER_ROUND).map((x, i) => designOption(x, "ABCD"[i]!));

/** Otro estilo distinto de los que ya se usan (cuando no le gusta una portada en la revelación). */
export function nextDesign(current: DesignId, avoid: DesignId[] = []): Design {
  const from = DESIGNS.findIndex((x) => x.diseno === current);
  for (let step = 1; step <= DESIGNS.length; step++) {
    const x = DESIGNS[(from + step) % DESIGNS.length]!;
    if (x.diseno !== current && !avoid.includes(x.diseno)) return x;
  }
  return DESIGNS[0]!;
}
