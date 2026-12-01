import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => ({ settings: new Map<string, unknown>(), objects: new Map<string, Buffer>(), configured: true }));
vi.mock("@/lib/settings", () => ({
  getSetting: async (k: string) => store.settings.get(k) ?? null,
  setSetting: async (k: string, v: unknown) => void store.settings.set(k, v),
}));
vi.mock("@/lib/storage", () => ({
  storageConfigured: () => store.configured,
  putObjectStream: async (key: string, body: AsyncIterable<Buffer>) => {
    const chunks: Buffer[] = [];
    for await (const c of body) chunks.push(Buffer.from(c));
    store.objects.set(key, Buffer.concat(chunks));
  },
  getObject: async (key: string) => {
    const b = store.objects.get(key);
    return b ? { body: new Response(new Uint8Array(b)).body!, contentType: "font/ttf", contentLength: b.length, contentRange: undefined, partial: false } : null;
  },
}));

import { candidateFamilies, ensureGoogleFont, extraFontsCss, FAMILY_RE, isGoogleFontUrl, looksLikeFont, parseFontCss, readExtraFontFile, slugOf } from "@/lib/kit/google-fonts";
import { setExtraFamilies, textFont, titleFont } from "@/lib/kit/fonts";

const TTF = Buffer.concat([Buffer.from([0, 1, 0, 0]), Buffer.alloc(64, 7)]);
const ttfCss = (family: string, files: Record<number, string>) =>
  Object.entries(files)
    .map(([w, url]) => `@font-face {\n  font-family: '${family}';\n  font-style: normal;\n  font-weight: ${w};\n  src: url(${url}) format('truetype');\n}`)
    .join("\n");

/** Simula a Google: solo conoce lo que se le diga. */
function fakeGoogle(families: Record<string, { files: Record<number, string>; latin?: boolean; bytes?: Buffer }>) {
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      calls.push(url);
      const ua = String((init?.headers as Record<string, string> | undefined)?.["User-Agent"] ?? "");
      if (url.startsWith("https://fonts.googleapis.com/css2")) {
        const name = decodeURIComponent(/family=([^:&]+)/.exec(url)![1]!.replace(/\+/g, " "));
        const g = families[name];
        if (!g) return new Response("not found", { status: 400 });
        const weights = /wght@([\d;]+)/.exec(url)?.[1]?.split(";").map(Number);
        const files = Object.fromEntries(Object.entries(g.files).filter(([w]) => !weights || weights.includes(Number(w))));
        if (!Object.keys(files).length) return new Response("bad weights", { status: 400 });
        return new Response(/Android/.test(ua) ? ttfCss(name, files) : `/* ${g.latin === false ? "cyrillic" : "latin"} */\n${ttfCss(name, files)}`);
      }
      const hit = Object.values(families).find((g) => Object.values(g.files).includes(url));
      return hit ? new Response(new Uint8Array(hit.bytes ?? TTF)) : new Response("nope", { status: 404 });
    }),
  );
  return calls;
}

beforeEach(() => {
  store.settings.clear();
  store.objects.clear();
  store.configured = true;
  setExtraFamilies([]);
});
afterEach(() => vi.unstubAllGlobals());

describe("piezas sueltas", () => {
  it("prueba el nombre del manual y el mismo sin la palabra de estilo", () => {
    expect(candidateFamilies("Poppins SemiBold")).toEqual(["Poppins SemiBold", "Poppins"]);
    expect(candidateFamilies("Gotham Bold")).toEqual(["Gotham Bold", "Gotham"]);
    expect(candidateFamilies("Open Sans Extra Bold")).toContain("Open Sans");
    expect(candidateFamilies("  Lato  ")).toEqual(["Lato"]);
  });
  it("rechaza nombres que no son de una familia (nada de símbolos que se cuelen a una URL o a CSS)", () => {
    for (const bad of ['Poppins"; } body{display:none', "../../etc/passwd", "a", "Lato<script>", "Roboto&family=Evil", ""]) {
      expect(candidateFamilies(bad)).toEqual([]);
      expect(FAMILY_RE.test(bad)).toBe(false);
    }
  });
  it("lee las reglas de la hoja y deja el estilo normal", () => {
    const css = ttfCss("Lato", { 400: "https://fonts.gstatic.com/s/lato/a.ttf", 700: "https://fonts.gstatic.com/s/lato/b.ttf" }) + "\n@font-face { font-family: 'Lato'; font-style: italic; font-weight: 400; src: url(https://fonts.gstatic.com/s/lato/i.ttf); }";
    expect(parseFontCss(css)).toEqual([
      { family: "Lato", weight: 400, url: "https://fonts.gstatic.com/s/lato/a.ttf" },
      { family: "Lato", weight: 700, url: "https://fonts.gstatic.com/s/lato/b.ttf" },
    ]);
  });
  it("los archivos solo pueden venir de los servidores de fuentes de Google", () => {
    expect(isGoogleFontUrl("https://fonts.gstatic.com/s/lato/a.ttf")).toBe(true);
    for (const bad of ["http://fonts.gstatic.com/s/a.ttf", "https://evil.com/s/a.ttf", "https://fonts.gstatic.com.evil.com/s/a.ttf", "https://user:pw@fonts.gstatic.com/s/a.ttf", "https://fonts.gstatic.com/other/a.ttf", "file:///etc/passwd", "javascript:alert(1)"]) {
      expect(isGoogleFontUrl(bad)).toBe(false);
    }
  });
  it("reconoce una tipografía por sus primeros bytes", () => {
    expect(looksLikeFont(TTF)).toBe(true);
    expect(looksLikeFont(Buffer.from("OTTO" + "x".repeat(20)))).toBe(true);
    expect(looksLikeFont(Buffer.from("<html>no soy una fuente</html>"))).toBe(false);
    expect(looksLikeFont(Buffer.alloc(3))).toBe(false);
  });
});

describe("bajar una tipografía de Google Fonts", () => {
  it("la baja, la guarda, la registra y desde entonces la app la acepta", async () => {
    fakeGoogle({ "Josefin Sans": { files: { 400: "https://fonts.gstatic.com/s/josefin/400.ttf", 700: "https://fonts.gstatic.com/s/josefin/700.ttf" } } });
    expect(titleFont("Josefin Sans")).toBeNull();
    const r = await ensureGoogleFont("Josefin Sans Bold");
    expect(r).toEqual({ family: "Josefin Sans", downloaded: true });
    expect([...store.objects.keys()].sort()).toEqual(["kit-fonts/josefin-sans/400.ttf", "kit-fonts/josefin-sans/700.ttf"]);
    expect(titleFont("josefin sans")).toBe("Josefin Sans");
    expect(textFont("Josefin Sans")).toBe("Josefin Sans");
    const css = await extraFontsCss();
    expect(css).toContain('font-family:"Josefin Sans"');
    expect(css).toContain("/api/kit/fuente-extra/josefin-sans/700");
    const file = await readExtraFontFile("Josefin Sans", 700);
    expect(file?.weight).toBe(700);
    expect(file?.data.equals(TTF)).toBe(true);
  });

  it("la segunda vez no vuelve a bajarla", async () => {
    const calls = fakeGoogle({ "Josefin Sans": { files: { 400: "https://fonts.gstatic.com/s/josefin/400.ttf" } } });
    await ensureGoogleFont("Josefin Sans");
    const before = calls.length;
    expect(await ensureGoogleFont("Josefin Sans")).toEqual({ family: "Josefin Sans", downloaded: false });
    expect(calls.length).toBe(before);
  });

  it("una de la lista de la app no se baja: se usa la que ya hay", async () => {
    const calls = fakeGoogle({});
    expect(await ensureGoogleFont("poppins bold")).toEqual({ family: "Poppins", downloaded: false });
    expect(calls).toHaveLength(0);
  });

  it("si Google no la tiene (por ejemplo una comercial), devuelve null y no guarda nada", async () => {
    fakeGoogle({});
    expect(await ensureGoogleFont("Gotham Bold")).toBeNull();
    expect(store.objects.size).toBe(0);
    expect(store.settings.size).toBe(0);
  });

  it("acepta familias que no tienen 400 y 700 (pide los pesos que sí hay)", async () => {
    fakeGoogle({ "Fascinate Inline": { files: { 400: "https://fonts.gstatic.com/s/fascinate/400.ttf" } } });
    expect(await ensureGoogleFont("Fascinate Inline")).toEqual({ family: "Fascinate Inline", downloaded: true });
    expect([...store.objects.keys()]).toEqual(["kit-fonts/fascinate-inline/400.ttf"]);
  });

  it("rechaza las que no cubren el alfabeto latino (acentos y ñ)", async () => {
    fakeGoogle({ "Noto Sans JP": { files: { 400: "https://fonts.gstatic.com/s/notojp/400.ttf" }, latin: false } });
    expect(await ensureGoogleFont("Noto Sans JP")).toBeNull();
    expect(store.objects.size).toBe(0);
  });

  it("no baja un archivo que no venga de los servidores de Google, aunque la hoja lo diga", async () => {
    const calls = fakeGoogle({ "Evil Font": { files: { 400: "https://evil.com/s/evil.ttf" } } });
    expect(await ensureGoogleFont("Evil Font")).toBeNull();
    expect(calls.some((u) => u.startsWith("https://evil.com"))).toBe(false);
    expect(store.objects.size).toBe(0);
  });

  it("no guarda un archivo que no es una tipografía", async () => {
    fakeGoogle({ "Fake Font": { files: { 400: "https://fonts.gstatic.com/s/fake/400.ttf" }, bytes: Buffer.from("<html>no soy una fuente, soy una página</html>") } });
    expect(await ensureGoogleFont("Fake Font")).toBeNull();
    expect(store.objects.size).toBe(0);
  });

  it("sin almacenamiento configurado no baja nada (no tendría dónde guardarla)", async () => {
    store.configured = false;
    const calls = fakeGoogle({ "Josefin Sans": { files: { 400: "https://fonts.gstatic.com/s/josefin/400.ttf" } } });
    expect(await ensureGoogleFont("Josefin Sans")).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it("si Google no responde, devuelve null en lugar de romper", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("sin red"))));
    expect(await ensureGoogleFont("Josefin Sans")).toBeNull();
  });

  it("nombres raros ni siquiera salen a internet", async () => {
    const calls = fakeGoogle({});
    for (const bad of ['Poppins"; } body{', "../../x", "Roboto&family=Evil"]) expect(await ensureGoogleFont(bad)).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it("el nombre de la carpeta de la familia es seguro", () => {
    expect(slugOf("Josefin Sans")).toBe("josefin-sans");
    expect(slugOf("DM Serif Display")).toBe("dm-serif-display");
  });
});
