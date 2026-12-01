import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/kit/contrast";
import { elementColor, MIN_ELEMENT_CONTRAST, suggestedColors } from "@/lib/kit/element-colors";
import { ELEMENTS_PER_TANDA, sanitizeElementOptions, shapeId, validForma, validPath } from "@/lib/kit/element-shapes";
import { mockKitElements, mockKitFinal, mockKitRound, type KitInput } from "@/lib/kit/mock";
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

describe("elementos dibujados por la IA", () => {
  const leaf = { relleno: true, trazos: ["M20 4C10 12 8 24 20 36C32 24 30 12 20 4Z"] };
  const wave = { relleno: false, trazos: ["M4 20c4-8 8-8 12 0s8 8 12 0 6-6 8-4"] };

  it("acepta trazos de verdad y rechaza lo que no es un trazo", () => {
    expect(validPath("M6 30 L20 8 L34 30")).toBe(true);
    expect(validPath("M20 4C10 12 8 24 20 36Z")).toBe(true);
    expect(validPath('M0 0 L10 10" onload="alert(1)')).toBe(false);
    expect(validPath("<script>alert(1)</script>")).toBe(false);
    expect(validPath("L6 30 L20 8")).toBe(false); // no empieza con M
    expect(validPath("M0 0 L900 900")).toBe(false); // fuera de la cuadrícula
    expect(validPath("M1 1")).toBe(false); // sin dibujo
    expect(validPath(`M0 0 ${"L1 1 ".repeat(200)}`)).toBe(false); // demasiado largo
    expect(validPath(42)).toBe(false);
  });
  it("una forma lleva de 1 a 4 trazos válidos", () => {
    expect(validForma(leaf)).toBe(true);
    expect(validForma({ relleno: true, trazos: [] })).toBe(false);
    expect(validForma({ relleno: true, trazos: Array(5).fill("M1 1 L5 5") })).toBe(false);
    expect(validForma({ relleno: "si", trazos: ["M1 1 L5 5"] })).toBe(false);
  });
  it("el identificador depende solo del dibujo", () => {
    expect(shapeId(leaf)).toBe(shapeId({ relleno: true, trazos: ["M20 4C10 12 8 24 20 36C32 24 30 12 20 4Z"] }));
    expect(shapeId(leaf)).not.toBe(shapeId(wave));
  });

  it("deja 8 distintos: descarta inválidos y repetidos, y completa con la biblioteca", () => {
    const raw = [
      { id: "A", nombre: "Hoja", porque: "Tu marca crece", ...leaf },
      { id: "B", nombre: "Hoja otra vez", ...leaf }, // repetida
      { id: "C", nombre: "Mala", relleno: false, trazos: ['M0 0" onload="x'] }, // inválida
      { id: "D", nombre: "Ola", ...wave },
      { id: "E", nombre: "Sin dibujo" },
    ];
    const out = sanitizeElementOptions(raw, { tanda: 0 });
    expect(out).toHaveLength(ELEMENTS_PER_TANDA);
    expect(out.slice(0, 2).map((o) => o.nombre)).toEqual(["Hoja", "Ola"]);
    expect(out[0]!.forma).toEqual(leaf);
    expect(new Set(out.map((o) => o.id)).size).toBe(ELEMENTS_PER_TANDA);
    expect(out.slice(2).every((o) => !o.forma)).toBe(true); // el resto, de la biblioteca de la app
  });
  it("la tanda nueva no repite lo ya visto", () => {
    const first = sanitizeElementOptions([{ nombre: "Hoja", ...leaf }], { tanda: 0 });
    const second = sanitizeElementOptions([{ nombre: "Hoja", ...leaf }, { nombre: "Ola", ...wave }], { tanda: 1, taken: new Set(first.map((o) => o.id)) });
    expect(second).toHaveLength(ELEMENTS_PER_TANDA);
    expect(second.map((o) => o.id).some((id) => first.some((f) => f.id === id))).toBe(false);
    expect(second[0]!.nombre).toBe("Ola");
  });
  it("sin IA, la ronda de prueba ofrece la tanda de la biblioteca que toca", () => {
    const a = mockKitElements(input());
    const b = mockKitElements(input({ refresh: { numero: 1, nota: null, opciones_rechazadas: [] } }));
    expect(a).toHaveLength(8);
    expect(b).toHaveLength(8);
    expect(a.some((o) => b.some((x) => x.id === o.id))).toBe(false);
    expect(sanitizeElementOptions(a, { tanda: 0, allowBuiltin: true }).map((o) => o.id)).toEqual(a.map((o) => o.id));
  });
  it("el kit final conserva el dibujo de la IA elegido", () => {
    const base = (mockKitRound(input()) as PaletteOption[])[0]!;
    const fonts = (mockKitRound(input({ numero_ronda: 3 })) as FontOption[])[0]!;
    const k = mockKitFinal(
      input({ modo: "final", numero_ronda: 5, elecciones_previas: [{ ronda: 1, eligio: "A", opcion: base }, { ronda: 3, eligio: "A", opcion: fonts }, { ronda: 5, eligio: shapeId(leaf), opcion: { id: shapeId(leaf), nombre: "Hoja", color: "#12ab34", forma: leaf } }] }),
      null,
    );
    expect(k.elementos[0]).toMatchObject({ id: shapeId(leaf), nombre: "Hoja", forma: leaf, color: "#12AB34" });
  });
});
