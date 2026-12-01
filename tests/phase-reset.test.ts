import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import * as schema from "@/lib/db/schema";
import { INTAKE_VERSION } from "@/lib/brujula/content";
import { MOCK_STORY } from "@/lib/brujula/voice";

const holder = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("@/lib/db", () => ({ db: () => holder.db }));

const client = new PGlite();
const pdb = drizzle(client, { schema, casing: "snake_case" });
let userId = "";
let otherId = "";

/** Deja a la persona con las cinco fases hechas (sin IA: versión de prueba). */
async function fillEverything(id: string) {
  const svc = await import("@/lib/brujula/service");
  await pdb.insert(schema.creatorIntake).values({
    userId: id,
    story: {
      steps: Object.fromEntries(Object.entries(MOCK_STORY).map(([k, text]) => [k, { text, source: "texto" as const, seconds: null, mock: true }])),
      sell: { mode: "hoy" as const, text: "Asesorías de huerto" },
      storyChoice: "algo_salio_mal" as const,
    },
    quick: { redes: ["instagram"], formatos: ["frente_a_camara"], tono: ["inspiradora"], referentes: ["@uno", "@dos", "@tres"] },
    contentVersion: INTAKE_VERSION,
  });
  await svc.runManualJob(id);
  await pdb.insert(schema.schedules).values({ userId: id, answers: {}, result: {} });
  await pdb.insert(schema.kitVisual).values({ userId: id, state: { preferencias: { origen: "ninguna", colores: [], tonos: [], nota: "" } }, mock: true });
  await pdb.insert(schema.kitPhotos).values({ userId: id, storageKey: `kit/${id}/1.jpg`, contentType: "image/jpeg", size: 10 });
}

const has = async (table: "creatorIntake" | "brandManuals" | "voiceProfiles" | "schedules" | "kitVisual", id: string) =>
  (await pdb.select().from(schema[table]).where(eq(schema[table].userId, id))).length > 0;

beforeAll(async () => {
  process.env.DATABASE_URL = "postgres://u:p@localhost:5432/db";
  process.env.APP_URL = "https://app.example.com";
  delete process.env.ANTHROPIC_API_KEY;
  holder.db = pdb;
  await migrate(pdb, { migrationsFolder: "./drizzle" });
  const [u] = await pdb.insert(schema.users).values({ email: "r@x.com", name: "Rita", passwordHash: "x" }).returning();
  const [o] = await pdb.insert(schema.users).values({ email: "o@x.com", name: "Otra", passwordHash: "x" }).returning();
  userId = u!.id;
  otherId = o!.id;
}, 30_000);

beforeEach(async () => {
  for (const id of [userId, otherId]) {
    for (const t of [schema.kitPhotos, schema.kitVisual, schema.schedules, schema.voiceProfiles, schema.brandManuals, schema.creatorIntake]) await pdb.delete(t).where(eq(t.userId, id));
  }
  await fillEverything(userId);
  await fillEverything(otherId);
}, 30_000);

describe("rehacer una fase", () => {
  it("historia: borra la historia y lo que salió de ella (brújula y voz); no toca kit ni horario", async () => {
    const svc = await import("@/lib/brujula/service");
    await svc.resetPhase(userId, "historia");
    expect(await has("creatorIntake", userId)).toBe(false);
    expect(await has("brandManuals", userId)).toBe(false);
    expect(await has("voiceProfiles", userId)).toBe(false);
    expect(await has("kitVisual", userId)).toBe(true);
    expect(await has("schedules", userId)).toBe(true);
  }, 30_000);

  it("brújula: borra la brújula y la voz; conserva la historia", async () => {
    const svc = await import("@/lib/brujula/service");
    await svc.resetPhase(userId, "brujula");
    expect(await has("brandManuals", userId)).toBe(false);
    expect(await has("voiceProfiles", userId)).toBe(false);
    expect(await has("creatorIntake", userId)).toBe(true);
    expect(await has("kitVisual", userId)).toBe(true);
  }, 30_000);

  it("voz: se vuelve a calcular y desaparecen los ajustes hechos a mano; conserva la brújula", async () => {
    const svc = await import("@/lib/brujula/service");
    const before = (await svc.getVoiceProfile(userId))!;
    await pdb.update(schema.voiceProfiles).set({ content: { ...before.content, resumen: "EDITADO A MANO" } }).where(eq(schema.voiceProfiles.userId, userId));
    expect(JSON.stringify((await svc.getVoiceProfile(userId))!.content)).toContain("EDITADO A MANO");
    await svc.resetPhase(userId, "voz");
    const after = (await svc.getVoiceProfile(userId))!;
    expect(after).not.toBeNull();
    expect(JSON.stringify(after.content)).not.toContain("EDITADO A MANO");
    expect(await has("brandManuals", userId)).toBe(true);
  }, 30_000);

  it("voz sin brújula: solo se borra", async () => {
    const svc = await import("@/lib/brujula/service");
    await svc.resetPhase(userId, "brujula");
    await pdb.insert(schema.voiceProfiles).values({ userId, content: {}, skillVersion: "x" });
    await svc.resetPhase(userId, "voz");
    expect(await has("voiceProfiles", userId)).toBe(false);
  }, 30_000);

  it("kit: borra el estado del kit y conserva las fotos", async () => {
    const svc = await import("@/lib/brujula/service");
    const photos = async () => (await pdb.select().from(schema.kitPhotos).where(eq(schema.kitPhotos.userId, userId))).length;
    expect(await photos()).toBe(1);
    await svc.resetPhase(userId, "kit");
    expect(await has("kitVisual", userId)).toBe(false);
    expect(await photos()).toBe(1);
    expect(await has("brandManuals", userId)).toBe(true);
  }, 30_000);

  it("horario: borra el horario y nada más", async () => {
    const svc = await import("@/lib/brujula/service");
    await svc.resetPhase(userId, "horario");
    expect(await has("schedules", userId)).toBe(false);
    expect(await has("creatorIntake", userId)).toBe(true);
    expect(await has("kitVisual", userId)).toBe(true);
  }, 30_000);

  it("nunca toca a otra persona", async () => {
    const svc = await import("@/lib/brujula/service");
    for (const phase of svc.PHASES) await svc.resetPhase(userId, phase);
    for (const t of ["creatorIntake", "brandManuals", "voiceProfiles", "schedules", "kitVisual"] as const) expect(await has(t, otherId)).toBe(true);
  }, 60_000);
});
