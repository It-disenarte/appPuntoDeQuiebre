import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { ParamTitle } from "@/components/kit/ParamTitle";
import * as schema from "@/lib/db/schema";
import { cleanParam, hasLook, legacyFromParam, paramSignature, titleParamSchema } from "@/lib/kit/title-params";

const holder = vi.hoisted(() => ({ db: null as unknown, calls: [] as unknown[] }));
vi.mock("@/lib/db", () => ({ db: () => holder.db }));

/** La IA simulada: devuelve estilos «a lápiz» (uno repetido, uno con letra desconocida, uno sin dibujo) y anota con qué se le pidió. */
vi.mock("@/lib/skills", async (orig) => ({
  ...(await orig<typeof import("@/lib/skills")>()),
  runKitRound: async (_u: string, input: { numero_ronda: number; refresh: { nota: string | null; opciones_rechazadas: unknown[] } }) => {
    holder.calls.push(input);
    if (input.numero_ronda !== 4) throw new Error("solo se espera la ronda 4");
    const lapiz = { fuente: "Caveat", textura: "lapiz", contorno: "lapiz", subrayado: "lapiz", caja: "lapiz", sombra: "lapiz", color: "texto" };
    return {
      mock: false,
      skillVersion: "kit-visual-v1",
      output: {
        options: [
          { id: "A", nombre: "Lápiz con caja", porque: "Como un boceto", param: lapiz },
          { id: "B", nombre: "Lápiz igual", porque: "repetido", param: lapiz },
          { id: "C", nombre: "Garabato", porque: "Trazo suelto", param: { ...lapiz, caja: "ninguna", subrayado: "garabato", sombra: "ninguna" } },
          { id: "D", nombre: "Letra inventada", porque: "x", param: { ...lapiz, fuente: "Comic Sans MS", subrayado: "doble", caja: "papel" } },
          { id: "E", nombre: "Sin dibujo", porque: "x" },
        ],
      },
    };
  },
}));

const client = new PGlite();
const pdb = drizzle(client, { schema, casing: "snake_case" });
let userId = "";

beforeAll(async () => {
  process.env.DATABASE_URL = "postgres://u:p@localhost:5432/db";
  process.env.APP_URL = "https://app.example.com";
  delete process.env.ANTHROPIC_API_KEY;
  holder.db = pdb;
  await migrate(pdb, { migrationsFolder: "./drizzle" });
  const [u] = await pdb.insert(schema.users).values({ email: "t@x.com", name: "Tina", passwordHash: "x" }).returning();
  userId = u!.id;
}, 30_000);

describe("estilos de título armados con piezas", () => {
  it("completa lo que falte con valores seguros y rechaza lo que no es un estilo", () => {
    expect(cleanParam({ textura: "lapiz" })).toMatchObject({ textura: "lapiz", peso: 700, color: "texto", detalle: "acento", caja: "ninguna" });
    expect(cleanParam({ textura: "inventada", sombra: "x" })).toBeNull(); // sin ninguna pieza válida no hay estilo
    expect(cleanParam(null)).toBeNull();
    expect(cleanParam("lápiz")).toBeNull();
    expect(cleanParam({})).toBeNull();
  });
  it("una letra que la app no conoce se ignora, y una conocida se acepta", () => {
    expect(cleanParam({ fuente: "Comic Sans MS", textura: "lapiz" })?.fuente).toBeUndefined();
    expect(cleanParam({ fuente: "caveat", textura: "lapiz" })?.fuente).toBe("Caveat");
  });
  it("los colores son solo roles de su paleta, nunca un HEX; y los números se acotan", () => {
    expect(cleanParam({ color: "#FF0000", textura: "lapiz" })?.color).toBe("texto");
    const p = titleParamSchema.parse({ peso: 5000, tracking: 9, inclinacion: -90 });
    expect(p).toMatchObject({ peso: 700, tracking: 0, inclinacion: 0 });
  });
  it("conserva los campos de siempre coherentes con el dibujo (para el video)", () => {
    expect(legacyFromParam(cleanParam({ caja: "etiqueta", subrayado: "marcador", mayusculas: true })!)).toEqual({ mayusculas: true, caja: "solida", alineacion: "centro", resaltado: "marcador" });
    expect(legacyFromParam(cleanParam({ caja: "lapiz", subrayado: "lapiz" })!)).toMatchObject({ caja: "ninguna", resaltado: "linea" });
  });
  it("dos estilos con las mismas piezas tienen la misma huella; con otra pieza, otra", () => {
    const a = cleanParam({ textura: "lapiz", caja: "papel" })!;
    expect(paramSignature(a)).toBe(paramSignature(cleanParam({ caja: "papel", textura: "lapiz" })!));
    expect(paramSignature(a)).not.toBe(paramSignature(cleanParam({ textura: "tiza", caja: "papel" })!));
    expect(hasLook(a)).toBe(true);
  });

  describe("dibujo", () => {
    const colors = { principal: "#AE0091", acento: "#F4C542", fondo: "#FFFFFF", texto: "#222222" };
    const draw = (p: object, c = colors, ink = "#222222") => renderToStaticMarkup(createElement(ParamTitle, { param: cleanParam(p)!, text: "Hazlo bonito", colors: c, titleFont: "Poppins", ink, size: 22 }));
    const q = (name: string) => `&quot;${name}&quot;`; // el HTML escapa las comillas
    it("«a lápiz»: letra manuscrita, filtro de grafito, caja y subrayado a mano", () => {
      const html = draw({ fuente: "Caveat", textura: "lapiz", contorno: "lapiz", subrayado: "lapiz", caja: "lapiz", sombra: "lapiz" });
      expect(html).toContain("Hazlo bonito");
      expect(html).toContain(q("Caveat"));
      expect(html).toContain('id="pq-lapiz"');
      expect(html).toContain("filter:url(#pq-lapiz)");
      expect(html.match(/<path /g)!.length).toBeGreaterThanOrEqual(4); // dos de la caja y dos del subrayado
    });
    it("neón: brillo con el acento de su paleta y letras huecas (sobre fondo oscuro)", () => {
      const dark = { principal: "#AE0091", acento: "#F4C542", fondo: "#14101A", texto: "#FFFFFF" };
      const html = draw({ sombra: "brillo", hueco: true, detalle: "acento" }, dark, "#FFFFFF");
      expect(html).toContain("0 0 4px #F4C542");
      expect(html).toContain("color:transparent");
    });
    it("un acento que no se vería sobre el fondo se cambia por uno que sí (no se pierde el título)", () => {
      const html = draw({ sombra: "brillo", hueco: true, detalle: "acento" }); // amarillo sobre blanco
      expect(html).not.toContain("#F4C542");
    });
    it("sin textura no mete los filtros, y usa la letra de su kit si el estilo no trae una", () => {
      const html = draw({ sombra: "suave", mayusculas: true });
      expect(html).not.toContain("pq-lapiz");
      expect(html).toContain(q("Poppins"));
      expect(html).toContain("text-transform:uppercase");
    });
    it("nunca parte una palabra a la mitad", () => {
      expect(draw({ sombra: "suave" })).toContain("overflow-wrap:normal");
    });
    it("el color elegido que no se lee sobre el fondo se cambia por uno que sí", () => {
      const html = draw({ color: "fondo", sombra: "suave" }); // letras blancas sobre fondo blanco
      expect(html).not.toMatch(/color:#FFFFFF/i);
    });
  });
});

describe("«Ninguna me convence» en la ronda de títulos", () => {
  it("llama a la IA con lo que escribió la persona y deja 4 estilos distintos que no repiten", async () => {
    const svc = await import("@/lib/kit/service");
    await svc.ensureRound(userId, "Tina", 4); // primera tanda: la biblioteca
    holder.calls.length = 0;
    const r = await svc.refreshRound(userId, "Tina", 4, "dame algo como hecho a lápiz");
    expect(r.ok).toBe(true);
    // 1. La instrucción llegó a la IA, junto con lo que ya vio para no repetirlo.
    expect(holder.calls).toHaveLength(1);
    const sent = holder.calls[0] as { refresh: { nota: string; opciones_rechazadas: unknown[] } };
    expect(sent.refresh.nota).toBe("dame algo como hecho a lápiz");
    expect(sent.refresh.opciones_rechazadas).toHaveLength(4);
    // 2. Quedó la tanda nueva con 4 estilos.
    const k = await svc.getKit(userId);
    const tanda = k.state.r4!.tandas[1] as { id: string; nombre: string; param?: { fuente?: string; textura: string } }[];
    expect(tanda).toHaveLength(4);
    expect(tanda.map((o) => o.id)).toEqual(["A", "B", "C", "D"]);
    // 3. El repetido y el que no traía dibujo se fueron; la letra desconocida se limpió.
    expect(tanda.filter((o) => o.nombre === "Lápiz igual")).toHaveLength(0);
    expect(tanda.filter((o) => o.nombre === "Sin dibujo")).toHaveLength(0);
    expect(tanda.find((o) => o.nombre === "Letra inventada")?.param?.fuente).toBeUndefined();
    // 4. Los que sí son de lápiz conservan su dibujo (y el resto, de la biblioteca de la app).
    expect(tanda.find((o) => o.nombre === "Lápiz con caja")?.param).toMatchObject({ fuente: "Caveat", textura: "lapiz" });
    const names = tanda.map((o) => o.nombre);
    expect(new Set(names).size).toBe(4);
    // 5. La ronda no se considera «vieja» por tener estilos sin diseño de la biblioteca.
    expect(svc.isOldTitleRound(4, k.state.r4)).toBe(false);
  }, 30_000);

  it("se puede elegir uno de los estilos armados con piezas", async () => {
    const svc = await import("@/lib/kit/service");
    const k0 = await svc.getKit(userId);
    const pick = (k0.state.r4!.tandas[1] as { id: string; param?: unknown }[]).find((o) => o.param)!;
    expect((await svc.chooseOptions(userId, 4, [`1:${pick.id}`])).ok).toBe(true);
    const chosen = (await svc.getKit(userId)).state.r4!.chosen as { param?: unknown }[];
    expect(chosen[0]!.param).toBeTruthy();
  }, 30_000);
});
