import { describe, expect, it } from "vitest";
import { DESIGN_IDS, DESIGNS, designTanda, nextDesign } from "@/lib/kit/designs";
import { contrastRatio } from "@/lib/kit/contrast";
import { favoritesPrefs, followsColors, inFamily, palettesFromColors, paletteVariants } from "@/lib/kit/preferences";
import { titleOptionSchema } from "@/lib/kit/schemas";

describe("estilos de título", () => {
  it("tres tandas de 4, doce estilos y ninguno repetido", () => {
    const all = [0, 1, 2].flatMap(designTanda);
    expect(all).toHaveLength(12);
    expect(new Set(all.map((o) => o.diseno))).toEqual(new Set(DESIGN_IDS));
    expect(new Set(DESIGNS.map((o) => o.nombre)).size).toBe(12);
    for (const o of all) expect(titleOptionSchema.parse(o).diseno).toBe(o.diseno);
  });
  it("el cambio por 👎 nunca cae en el mismo ni en el otro que ya usa", () => {
    for (const id of DESIGN_IDS) expect(["marcador", "etiquetas", id]).not.toContain(nextDesign(id, ["marcador", "etiquetas"]).diseno);
  });
});

describe("solo sus colores", () => {
  it("reconoce tonos suyos y rechaza los ajenos", () => {
    expect(inFamily("#FFB3C7", ["#E63B6B"])).toBe(true); // el mismo rosa, claro
    expect(inFamily("#FFFFFF", ["#E63B6B"])).toBe(true);
    expect(inFamily("#FF8A1F", ["#E63B6B"])).toBe(false); // naranja que no eligió
  });
  it("con un solo color ninguna paleta mete otro, en ninguna ronda", () => {
    for (const hex of ["#E63B6B", "#F4C20D", "#14365D", "#16161A"]) {
      const prefs = favoritesPrefs([], [], "", [hex]);
      for (const p of palettesFromColors(prefs)) {
        expect(followsColors(p, [hex])).toBe(true);
        for (const v of paletteVariants(p.colores)) {
          expect(followsColors(v, [hex])).toBe(true);
          expect(contrastRatio(v.colores.texto, v.colores.fondo)).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
});
