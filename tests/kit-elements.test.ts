import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/kit/contrast";
import { elementColor, MIN_ELEMENT_CONTRAST, suggestedColors } from "@/lib/kit/element-colors";
import { mockKitFinal, mockKitRound, type KitInput } from "@/lib/kit/mock";
import { ELEMENT_IDS, ELEMENT_SETS, OFFERED_IDS, type FontOption, type PaletteOption } from "@/lib/kit/schemas";

const OLD = ["onda", "destello", "linea", "circulo", "etiqueta_serie", "flecha", "subrayado", "estrella"];
const input = (over: Partial<KitInput> = {}): KitInput => ({
  modo: "ronda",
  numero_ronda: 1,
  creador_id: "u1",
  auditoria: null,
  respuestas_tarjetas: [],
  tono_elegido: ["inspiradora", "energetica"],
  gancho_muestra: "Lo que sea que hagas, hazlo bonito",
  elecciones_previas: [],
  calificaciones_revelacion: [],
  refresh: { numero: 0, nota: null, opciones_rechazadas: [] },
  ...over,
});
const colores = { principal: "#191BDF", acento: "#FE6807", fondo: "#FFFFFF", texto: "#09080D" };

describe("elementos gráficos (ronda 5)", () => {
  it("son dos tandas de 8, sin repetirse y sin los de antes", () => {
    expect(ELEMENT_SETS).toHaveLength(2);
    for (const s of ELEMENT_SETS) expect(s).toHaveLength(8);
    expect(new Set(OFFERED_IDS).size).toBe(16);
    for (const id of OLD) expect(OFFERED_IDS).not.toContain(id);
  });
  it("los de antes se siguen aceptando en kits ya guardados", () => {
    for (const id of OLD) expect(ELEMENT_IDS).toContain(id);
  });

  describe("color según la paleta", () => {
    it("sugiere primero el acento y solo colores que se ven sobre el fondo", () => {
      const s = suggestedColors(colores);
      expect(s[0]).toEqual({ hex: "#FE6807", label: "Acento" });
      for (const c of s) expect(contrastRatio(c.hex, colores.fondo)).toBeGreaterThanOrEqual(MIN_ELEMENT_CONTRAST);
    });
    it("descarta el acento que se pierde en el fondo", () => {
      const s = suggestedColors({ ...colores, acento: "#FAFAFA" });
      expect(s.map((c) => c.hex)).not.toContain("#FAFAFA");
      expect(s.length).toBeGreaterThan(0);
    });
    it("respeta el color que eligió la persona y, sin él, usa el sugerido", () => {
      expect(elementColor("#12ab34", colores)).toBe("#12AB34");
      expect(elementColor(null, colores)).toBe("#FE6807");
      expect(elementColor("no-es-color", colores)).toBe("#FE6807");
    });
  });

  it("el kit final lleva el color elegido de cada elemento", () => {
    const base = (mockKitRound(input()) as PaletteOption[])[0]!;
    const fonts = (mockKitRound(input({ numero_ronda: 3 })) as FontOption[])[0]!;
    const k = mockKitFinal(
      input({
        modo: "final",
        numero_ronda: 5,
        elecciones_previas: [
        { ronda: 1, eligio: "A", opcion: base },
        { ronda: 3, eligio: "A", opcion: fonts },
        { ronda: 5, eligio: "rayo", opcion: { id: "rayo", color: "#12ab34" } },
        { ronda: 5, eligio: "corona", opcion: { id: "corona", color: null } },
        ],
      }),
      null,
    );
    expect(k.elementos.map((e) => e.id)).toEqual(["rayo", "corona"]);
    expect(k.elementos[0]!.color).toBe("#12AB34");
    expect(k.elementos[1]!.color).toBe(suggestedColors(k.colores)[0]!.hex);
  });
});
