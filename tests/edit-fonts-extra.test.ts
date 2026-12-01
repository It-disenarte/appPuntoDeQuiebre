import { readFile } from "node:fs/promises";
import path from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";

// Una tipografía «bajada de Google Fonts» (aquí, el archivo de Lato que ya está en el repo, para tener un TTF real).
const holder = vi.hoisted(() => ({ data: Buffer.alloc(0) }));
vi.mock("@/lib/kit/google-fonts", () => ({
  loadExtraFonts: async () => undefined,
  findExtraFont: async (family: string) => (family.toLowerCase() === "mi fuente extra" ? { family: "Mi Fuente Extra", slug: "mi-fuente-extra", weights: { "400": "k/400.ttf", "700": "k/700.ttf" } } : null),
  readExtraFontFile: async (_f: string, w?: number) => ({ data: holder.data, weight: w ?? 700, family: "Mi Fuente Extra" }),
}));

beforeAll(async () => {
  const dir = path.join(process.cwd(), "assets", "fonts-ttf");
  const index = JSON.parse(await readFile(path.join(dir, "index.json"), "utf8")) as Record<string, Record<string, string>>;
  holder.data = await readFile(path.join(dir, Object.values(index["Lato"]!)[0]!));
});

describe("el video también usa las tipografías bajadas de Google Fonts", () => {
  it("saca el archivo del almacenamiento y lo deja listo para ffmpeg", async () => {
    const { resolveKitFont } = await import("@/lib/edit/fonts");
    const t = await resolveKitFont("Mi Fuente Extra", "titulo");
    const x = await resolveKitFont("mi fuente extra", "texto");
    expect(t.file).toMatch(/mi-fuente-extra-700\.ttf$/);
    expect(x.file).toMatch(/mi-fuente-extra-700\.ttf$/);
    expect(t.fullName.length).toBeGreaterThan(0);
    const buf = await readFile(t.file);
    expect(buf.equals(holder.data)).toBe(true);
  });
  it("una que no está ni en la lista ni bajada sigue rechazándose", async () => {
    const { resolveKitFont } = await import("@/lib/edit/fonts");
    await expect(resolveKitFont("Comic Sans MS", "titulo")).rejects.toThrow(/no está en la lista/);
  });
});
