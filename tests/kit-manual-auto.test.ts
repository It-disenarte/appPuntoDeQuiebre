import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, describe, expect, it, vi } from "vitest";
import * as schema from "@/lib/db/schema";

const holder = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("@/lib/db", () => ({ db: () => holder.db }));
// La IA no está conectada en las pruebas: se simula la ronda 5 con un elemento marcado como «de su manual».
vi.mock("@/lib/skills", async (orig) => ({
  ...(await orig<typeof import("@/lib/skills")>()),
  runKitElements: async () => ({
    output: {
      options: [
        { nombre: "Libre", relleno: false, trazos: ["M4 4 L30 30"] },
        { nombre: "Triángulo de la marca", relleno: false, trazos: ["M6 30 L20 8 L34 30"], del_manual: true },
      ],
    },
    mock: false,
    skillVersion: "kit-visual-v1",
  }),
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
  const [u] = await pdb.insert(schema.users).values({ email: "m@x.com", name: "Mar", passwordHash: "x" }).returning();
  userId = u!.id;
}, 30_000);

const withManual = {
  origen: "manual" as const,
  colores: ["#AE0091", "#F4C542"],
  tonos: [],
  nota: "",
  identidad: {
    tipografias: { titulos: { manual: "Gotham Bold", app: "Montserrat", exacta: false }, texto: { manual: "Lato", app: "Lato", exacta: true } },
    elementos: [{ nombre: "Triángulo de la marca", descripcion: "Un triángulo" }],
  },
};

describe("lo del manual se toma sin volver a preguntar", () => {
  it("las tipografías del manual dejan la ronda 3 ya elegida", async () => {
    const svc = await import("@/lib/kit/service");
    expect((await svc.saveColorPrefs(userId, withManual)).ok).toBe(true);
    const k = await svc.getKit(userId);
    const chosen = k.state.r3?.chosen?.[0] as { titulos: string; texto: string; delManual?: boolean };
    expect(chosen).toMatchObject({ titulos: "Montserrat", texto: "Lato", delManual: true });
    // Las paletas sí se piden: se armaron de nuevo con sus colores.
    expect(k.state.r1).toBeUndefined();
    expect(svc.kitStage(k)).toBe(1);
  }, 30_000);

  it("sin tipografías en el manual, la ronda 3 no se toca (y lo que ya había elegido se conserva)", async () => {
    const svc = await import("@/lib/kit/service");
    const [other] = await pdb.insert(schema.users).values({ email: "n@x.com", name: "Nueva", passwordHash: "x" }).returning();
    await svc.saveColorPrefs(other!.id, { ...withManual, identidad: { tipografias: {}, elementos: [] } });
    expect((await svc.getKit(other!.id)).state.r3).toBeUndefined();
    // Quien ya había elegido letras no las pierde al cambiar solo sus colores.
    await svc.saveColorPrefs(userId, { ...withManual, identidad: { tipografias: {}, elementos: [] } });
    expect((await svc.getKit(userId)).state.r3?.chosen).not.toBeNull();
  }, 30_000);

  it("los elementos del manual quedan elegidos al armar la ronda 5, y el kit sigue de largo", async () => {
    const svc = await import("@/lib/kit/service");
    await svc.saveColorPrefs(userId, withManual);
    const r = await svc.ensureElements(userId, "Mar");
    expect(r.error).toBeUndefined();
    const k = await svc.getKit(userId);
    expect(k.state.elementos).toHaveLength(1);
    expect(k.state.elementos![0]).toMatchObject({ nombre: "Triángulo de la marca", color: null });
    expect(k.state.elementos![0]!.forma?.trazos).toEqual(["M6 30 L20 8 L34 30"]);
    expect(k.state.r5!.tandas[0]!.length).toBe(8);
  }, 30_000);

  it("si ya había elegido sus elementos, no se los pisa", async () => {
    const svc = await import("@/lib/kit/service");
    await svc.saveColorPrefs(userId, { ...withManual, identidad: { tipografias: {}, elementos: [] } });
    await svc.chooseElements(userId, []); // eligió ninguno
    // Subir otra vez un manual con elementos reinicia la ronda (deja de estar elegida)...
    await svc.saveColorPrefs(userId, withManual);
    expect((await svc.getKit(userId)).state.elementos).toBeUndefined();
  }, 30_000);
});
