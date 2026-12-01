import { describe, expect, it } from "vitest";
import { cleanManualExtras } from "@/lib/kit/brand-manual";
import { manualFontPair } from "@/lib/kit/identity";
import { sanitizeElementOptions } from "@/lib/kit/element-shapes";
import { colorPrefsSchema, hasIdentidad, identidadSchema, parseIdentidad } from "@/lib/kit/preferences";
import { setExtraFamilies } from "@/lib/kit/fonts";
import { keepAllowedFonts } from "@/lib/kit/schemas";

describe("lo que se lee del manual además de los colores", () => {
  it("deja las tipografías que la app sabe usar y la más parecida cuando no están", () => {
    const x = cleanManualExtras({
      tipografias: { titulos: { manual: "Gotham Bold", parecida: "Montserrat" }, texto: { manual: "inter", parecida: "" } },
      elementos: [{ nombre: "Trama de puntos", descripcion: "Puntos pequeños en cuadrícula" }],
    });
    expect(x.tipografias.titulos).toEqual({ manual: "Gotham Bold", app: "Montserrat", exacta: false });
    expect(x.tipografias.texto).toEqual({ manual: "inter", app: "Inter", exacta: true });
    expect(x.elementos).toHaveLength(1);
  });
  it("descarta una tipografía sin equivalente en la lista y cualquier cosa inventada", () => {
    const x = cleanManualExtras({ tipografias: { titulos: { manual: "Fuente Rara", parecida: "Comic Sans MS" }, texto: null }, elementos: [{ nombre: "" }, { nombre: "Línea" }, { nombre: "línea" }] });
    expect(x.tipografias.titulos).toBeUndefined();
    expect(x.elementos.map((e) => e.nombre)).toEqual(["Línea"]); // sin nombre y repetidos fuera
    expect(cleanManualExtras("basura")).toEqual({ tipografias: {}, elementos: [] });
    expect(cleanManualExtras(null)).toEqual({ tipografias: {}, elementos: [] });
  });
  it("una letra que se bajó de Google Fonts cuenta como exacta y se avisa", () => {
    const json = { tipografias: { titulos: { manual: "Josefin Sans Bold", familia: "Josefin Sans", parecida: "Montserrat" }, texto: null } };
    // Sin haberla bajado, solo hay una parecida.
    expect(cleanManualExtras(json).tipografias.titulos).toEqual({ manual: "Josefin Sans Bold", app: "Montserrat", exacta: false });
    // Ya bajada (la app la conoce): es la exacta y se avisa que se descargó.
    setExtraFamilies(["Josefin Sans"]);
    try {
      expect(cleanManualExtras(json, { titulos: { family: "Josefin Sans", downloaded: true } }).tipografias.titulos).toEqual({ manual: "Josefin Sans Bold", app: "Josefin Sans", exacta: true, descargada: true });
      // Si ya estaba bajada de antes, también es exacta, pero no se dice «la descargamos».
      expect(cleanManualExtras(json, { titulos: { family: "Josefin Sans", downloaded: false } }).tipografias.titulos).toEqual({ manual: "Josefin Sans Bold", app: "Josefin Sans", exacta: true });
    } finally {
      setExtraFamilies([]);
    }
  });
  it("máximo 4 elementos", () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ nombre: `E${i}`, descripcion: "x" }));
    expect(cleanManualExtras({ elementos: many }).elementos).toHaveLength(4);
  });

  it("lo que manda el navegador se vuelve a validar contra la lista de la app", () => {
    const ok = parseIdentidad(JSON.stringify({ tipografias: { titulos: { manual: "Gotham", app: "montserrat", exacta: false } }, elementos: [] }));
    expect(ok?.tipografias.titulos?.app).toBe("Montserrat");
    expect(parseIdentidad(JSON.stringify({ tipografias: { titulos: { manual: "X", app: "Comic Sans MS" } }, elementos: [] }))).toBeUndefined();
    expect(parseIdentidad("no es json")).toBeUndefined();
    expect(parseIdentidad("")).toBeUndefined();
    expect(parseIdentidad(JSON.stringify({ tipografias: { texto: { manual: "Gotham", app: "Anton" } }, elementos: [] }))).toBeUndefined(); // Anton no es de texto
  });
  it("las preferencias de color guardadas antes (sin identidad) se siguen leyendo", () => {
    const old = colorPrefsSchema.parse({ origen: "manual", colores: ["#AE0091"] });
    expect(old.identidad).toBeUndefined();
    expect(hasIdentidad(old.identidad)).toBe(false);
    expect(hasIdentidad(identidadSchema.parse({ elementos: [{ nombre: "Marco" }] }))).toBe(true);
  });

  describe("ronda 3: las letras de su manual van primero", () => {
    const others = keepAllowedFonts([{ id: "A", nombre: "x", titulos: "Anton", texto: "Inter", porque: "" }, { id: "B", nombre: "y", titulos: "Poppins", texto: "Nunito", porque: "" }]);
    it("usa su pareja tal cual y la marca como de su manual", () => {
      const p = manualFontPair({ titulos: { manual: "Playfair Display", app: "Playfair Display", exacta: true }, texto: { manual: "Lato", app: "Lato", exacta: true } }, others)!;
      expect(p).toMatchObject({ titulos: "Playfair Display", texto: "Lato", delManual: true });
      expect(keepAllowedFonts([p])).toHaveLength(1); // cumple las reglas de la app
    });
    it("con una sola familia para todo, el texto lleva otra de lectura (la app pide dos)", () => {
      const p = manualFontPair({ titulos: { manual: "Inter", app: "Inter", exacta: true }, texto: { manual: "Inter", app: "Inter", exacta: true } }, others)!;
      expect(p.titulos).toBe("Inter");
      expect(p.texto).not.toBe("Inter");
      expect(keepAllowedFonts([p])).toHaveLength(1);
    });
    it("si solo trae la de texto, el título sale de las opciones", () => {
      const p = manualFontPair({ texto: { manual: "Nunito", app: "Nunito", exacta: true } }, others)!;
      expect(p.texto).toBe("Nunito");
      expect(p.titulos).not.toBe("Nunito");
    });
    it("avisa cuando la tipografía no es la misma, y sin tipografías no hace nada", () => {
      const p = manualFontPair({ titulos: { manual: "Gotham Bold", app: "Montserrat", exacta: false } }, others)!;
      expect(p.porque).toMatch(/Gotham Bold/);
      expect(manualFontPair({}, others)).toBeNull();
      expect(manualFontPair(undefined, others)).toBeNull();
    });
  });

  it("ronda 5: los elementos de su manual van primero y llevan su etiqueta", () => {
    const d = "M6 30 L20 8 L34 30";
    const raw = [
      { nombre: "Libre 1", relleno: false, trazos: ["M4 4 L30 30"] },
      { nombre: "Triángulo de la marca", relleno: false, trazos: [d], del_manual: true },
      { nombre: "Libre 2", relleno: true, trazos: ["M10 10 L20 30 L30 10Z"] },
    ];
    const out = sanitizeElementOptions(raw, { tanda: 0 });
    expect(out[0]).toMatchObject({ nombre: "Triángulo de la marca", delManual: true });
    expect(out.filter((o) => o.delManual)).toHaveLength(1);
    // En la tanda 2 ya no se reparten como «de su manual».
    expect(sanitizeElementOptions(raw, { tanda: 1 }).some((o) => o.delManual)).toBe(false);
  });
});
