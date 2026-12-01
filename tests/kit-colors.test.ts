import { describe, expect, it } from "vitest";
import { cleanBrandColors } from "@/lib/kit/brand-manual";
import { contrastRatio } from "@/lib/kit/contrast";
import { hexToHsv, hsvToHex } from "@/lib/kit/hsv";
import { mockKitRound, type KitInput } from "@/lib/kit/mock";
import { colorPrefsSchema, FAVORITE_COLORS, favoritesPrefs, palettesFromColors } from "@/lib/kit/preferences";

const readableBoth = (list: ReturnType<typeof palettesFromColors>) => list.every((p) => contrastRatio(p.colores.texto, p.colores.fondo) >= 4.5);

describe("colores antes de las paletas", () => {
  it("los favoritos salen de la lista permitida y se limitan", () => {
    const p = favoritesPrefs(["verde", "rosa", "azul", "negro", "inventado"], ["pastel", "vivos", "frios"], "  nada de rojo ");
    expect(p).toMatchObject({ origen: "favoritos", tonos: ["vivos", "pastel"], nota: "nada de rojo" });
    expect(p.colores).toHaveLength(3);
    expect(favoritesPrefs([], [], "  ").origen).toBe("ninguna");
  });
  it("los colores del cuentagotas van primero, solo si son HEX y sin pasar del máximo", () => {
    const p = favoritesPrefs(["verde", "rosa", "azul"], ["tierra", "neon"], "", ["#ae0091", "rojo", "#AE0091", "#123456"]);
    expect(p.colores).toEqual(["#AE0091", "#123456", "#2E7D4F"]);
    expect(p.tonos).toEqual(["tierra", "neon"]);
    expect(colorPrefsSchema.safeParse(p).success).toBe(true);
  });
  it("con manual la primera opción usa sus HEX exactos y todo se lee", () => {
    const prefs = colorPrefsSchema.parse({ origen: "manual", colores: ["#ae0091", "#f4c542", "#2b1e2a"] });
    const [light, dark] = palettesFromColors(prefs);
    expect(light!.colores).toMatchObject({ principal: "#AE0091", acento: "#F4C542", texto: "#2B1E2A" });
    expect(dark!.colores.principal).toBe("#AE0091");
    expect(readableBoth([light!, dark!])).toBe(true);
  });
  it("cualquier color de la lista da paletas legibles, incluso solo uno y en refrescos", () => {
    for (const c of FAVORITE_COLORS)
      for (const variant of [0, 1, 2]) expect(readableBoth(palettesFromColors(favoritesPrefs([c.id], ["pastel"], ""), variant))).toBe(true);
    expect(palettesFromColors(favoritesPrefs([], ["frios"], ""))).toEqual([]);
  });
  it("la versión de prueba parte de sus colores en la ronda 1", () => {
    const base = { modo: "ronda", numero_ronda: 1, creador_id: "x", auditoria: null, respuestas_tarjetas: [], tono_elegido: [], gancho_muestra: "g", elecciones_previas: [], calificaciones_revelacion: [], refresh: { numero: 0, nota: null, opciones_rechazadas: [] } } satisfies KitInput;
    const own = mockKitRound({ ...base, colores_preferidos: favoritesPrefs(["verde"], [], "") }) as { nombre: string; colores: { principal: string } }[];
    expect(own.map((o) => o.colores.principal)).toEqual(["#2E7D4F", "#2E7D4F"]);
    expect((mockKitRound(base) as { nombre: string }[])[0]!.nombre).not.toMatch(/Tus colores/);
  });
  it("de lo que conteste la IA sobre el manual solo quedan HEX válidos y sin repetir", () => {
    const r = cleanBrandColors({ colores: [{ hex: "ae0091", nombre: "Magenta" }, { hex: "#AE0091" }, { hex: "rojo" }, { hex: "#12345" }, { hex: "#000000", nombre: "x".repeat(80) }] });
    expect(r.map((c) => c.hex)).toEqual(["#AE0091", "#000000"]);
    expect(r[1]!.nombre).toHaveLength(40);
    expect(cleanBrandColors("nada")).toEqual([]);
  });
  it("el tablero de color va y viene del HEX sin cambiar el color", () => {
    for (const hex of ["#000000", "#FFFFFF", "#808080", "#FF0000", "#00FF00", "#0000FF", "#AE0091", "#0F7A5C", "#F4C542", "#1A1AE6"]) expect(hsvToHex(hexToHsv(hex))).toBe(hex);
    expect(hsvToHex({ h: 360, s: 1, v: 1 })).toBe("#FF0000");
  });
});
