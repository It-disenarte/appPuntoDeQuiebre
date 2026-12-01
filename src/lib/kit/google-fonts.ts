import "server-only";
import { Readable } from "node:stream";
import { getSetting, setSetting } from "@/lib/settings";
import { getObject, putObjectStream, storageConfigured } from "@/lib/storage";
import { setExtraFamilies, titleFont } from "./fonts";

/**
 * Tipografías de Google Fonts que no están en la lista de la app, bajadas a pedido (por ejemplo, la de un manual de identidad).
 * Se descargan UNA vez desde los servidores oficiales de Google, se guardan en nuestro almacenamiento y desde ahí se sirven:
 * el navegador de la persona nunca habla con Google. Solo se acepta el nombre exacto de una familia que Google tenga publicada.
 */

const SETTING = "kit_extra_fonts";
const MAX_FAMILIES = 300;
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const TIMEOUT_MS = 12_000;
/** Un navegador viejo hace que Google devuelva TTF (el único formato que lee ffmpeg para el video). */
const UA_TTF = "Mozilla/5.0 (Linux; U; Android 4.0.3; es-mx; KFTT Build/IML74K) AppleWebKit/534.30 (KHTML, like Gecko) Version/4.0 Safari/534.30";
const UA_MODERN = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

export type ExtraFont = { family: string; slug: string; weights: Record<string, string> };
export type FontFace = { family: string; weight: number; url: string };

/** Solo letras, números y espacios: así el nombre es seguro en una URL y dentro de una regla de CSS. */
export const FAMILY_RE = /^[A-Za-z][A-Za-z0-9 ]{1,38}[A-Za-z0-9]$/;
const STYLE_WORDS = /\s+(thin|extra ?light|ultra ?light|light|regular|book|normal|medium|semi ?bold|demi ?bold|bold|extra ?bold|ultra ?bold|heavy|black|italic|oblique|condensed|narrow)$/i;

/** Nombres a probar: el que dice el manual y el mismo sin la palabra de estilo ("Poppins SemiBold" → "Poppins"). */
export function candidateFamilies(name: string): string[] {
  let cur = name.replace(/\s+/g, " ").trim();
  const out: string[] = [];
  for (let i = 0; i < 4 && cur; i++) {
    if (FAMILY_RE.test(cur) && !out.includes(cur)) out.push(cur);
    const next = cur.replace(STYLE_WORDS, "").trim();
    if (next === cur) break;
    cur = next;
  }
  return out;
}

export const slugOf = (family: string) => family.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Lee los `@font-face` de la hoja de Google (solo estilo normal): familia, grosor y archivo. */
export function parseFontCss(css: string): FontFace[] {
  const out: FontFace[] = [];
  for (const m of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const body = m[1]!;
    if (/font-style:\s*(italic|oblique)/i.test(body)) continue;
    const family = /font-family:\s*['"]?([^;'"]+)['"]?\s*;/i.exec(body)?.[1]?.trim();
    const weight = Number(/font-weight:\s*(\d{3})/i.exec(body)?.[1]);
    const url = /url\((['"]?)(https:[^)'"]+)\1\)/i.exec(body)?.[2];
    if (family && weight >= 100 && weight <= 900 && url) out.push({ family, weight, url });
  }
  return out;
}

/** Los archivos solo pueden venir de los servidores de fuentes de Google (nunca de una dirección que dijera la hoja). */
export function isGoogleFontUrl(u: string): boolean {
  try {
    const url = new URL(u);
    return url.protocol === "https:" && url.hostname === "fonts.gstatic.com" && url.pathname.startsWith("/s/") && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** ¿Los primeros bytes son los de una tipografía (TTF, OTF o colección)? */
export function looksLikeFont(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  const tag = buf.toString("latin1", 0, 4);
  return (buf[0] === 0 && buf[1] === 1 && buf[2] === 0 && buf[3] === 0) || tag === "true" || tag === "OTTO" || tag === "ttcf";
}

/* ───────────── Registro de las que ya se bajaron ───────────── */

let cache: { at: number; list: ExtraFont[] } | null = null;
const CACHE_MS = 60_000;

export async function getExtraFonts(force = false): Promise<ExtraFont[]> {
  if (!force && cache && Date.now() - cache.at < CACHE_MS) return cache.list;
  const row = await getSetting<{ fonts?: ExtraFont[] }>(SETTING);
  const list = (row?.fonts ?? []).filter((f) => FAMILY_RE.test(f.family) && f.slug && f.weights && Object.keys(f.weights).length > 0);
  cache = { at: Date.now(), list };
  return list;
}

/** Deja a las validaciones (titleFont/textFont) saber qué familias extra existen. Nunca rompe la pantalla si falla. */
export async function loadExtraFonts(force = false): Promise<void> {
  try {
    setExtraFamilies((await getExtraFonts(force)).map((f) => f.family));
  } catch {
    // Sin registro, solo valen las de la lista de la app.
  }
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/* ───────────── Descarga ───────────── */

async function getText(url: string, ua: string): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": ua }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

const cssUrl = (family: string, weights: number[] | null) => `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}${weights ? `:wght@${weights.join(";")}` : ""}&display=swap`;
/** Pesos que se piden, de más a menos deseado: no todas las familias tienen 400 y 700. */
const ATTEMPTS: (number[] | null)[] = [[400, 700], [400], [700], null];

/** Baja una familia de Google Fonts y la guarda. Devuelve null si no existe, no sirve para español o no se pudo. */
async function download(requested: string): Promise<{ family: string; faces: { weight: number; data: Buffer }[] } | null> {
  for (const attempt of ATTEMPTS) {
    const url = cssUrl(requested, attempt);
    const ttfCss = await getText(url, UA_TTF);
    if (!ttfCss) continue;
    const faces = parseFontCss(ttfCss).filter((f) => isGoogleFontUrl(f.url) && same(f.family, requested));
    if (!faces.length) continue;
    // Debe cubrir el alfabeto latino (acentos y ñ): en la hoja moderna aparece como el subconjunto «latin».
    const modern = await getText(url, UA_MODERN);
    if (!modern || !/\/\*\s*latin\s*\*\//.test(modern)) return null;

    const byWeight = new Map<number, string>();
    for (const f of faces) if (!byWeight.has(f.weight)) byWeight.set(f.weight, f.url);
    const out: { weight: number; data: Buffer }[] = [];
    for (const [weight, fileUrl] of [...byWeight].slice(0, 3)) {
      try {
        const res = await fetch(fileUrl, { headers: { "User-Agent": UA_TTF }, signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (!res.ok) continue;
        const data = Buffer.from(await res.arrayBuffer());
        if (data.length > MAX_FILE_BYTES || !looksLikeFont(data)) continue;
        out.push({ weight, data });
      } catch {
        // Se intenta con los demás pesos.
      }
    }
    return out.length ? { family: faces[0]!.family, faces: out } : null;
  }
  return null;
}

export type ResolvedFont = { family: string; /** true = se acaba de bajar de Google Fonts (no estaba en la lista). */ downloaded: boolean };

/**
 * Deja disponible la tipografía que pide un manual: si ya está en la app (lista fija o ya bajada) la devuelve; si no, la baja de
 * Google Fonts. Devuelve null si Google no la tiene (por ejemplo, las comerciales) o si no se puede guardar.
 */
export async function ensureGoogleFont(name: string): Promise<ResolvedFont | null> {
  await loadExtraFonts();
  for (const candidate of candidateFamilies(name)) {
    const known = titleFont(candidate);
    if (known) return { family: known, downloaded: false };
  }
  if (!storageConfigured()) return null;
  const list = await getExtraFonts(true).catch(() => null);
  if (!list || list.length >= MAX_FAMILIES) return null;

  for (const candidate of candidateFamilies(name)) {
    const got = await download(candidate);
    if (!got) continue;
    const family = FAMILY_RE.test(got.family) ? got.family : candidate;
    const slug = slugOf(family);
    if (!slug) continue;
    const weights: Record<string, string> = {};
    for (const f of got.faces) {
      const key = `kit-fonts/${slug}/${f.weight}.ttf`;
      await putObjectStream(key, Readable.from(f.data), "font/ttf");
      weights[String(f.weight)] = key;
    }
    // Se vuelve a leer justo antes de escribir, por si otra persona agregó una a la vez.
    const fresh = (await getExtraFonts(true).catch(() => list)) ?? list;
    const next = [...fresh.filter((f) => !same(f.family, family)), { family, slug, weights }];
    await setSetting(SETTING, { fonts: next }, null);
    cache = { at: Date.now(), list: next };
    setExtraFamilies(next.map((f) => f.family));
    return { family, downloaded: true };
  }
  return null;
}

/* ───────────── Lectura ───────────── */

export async function findExtraFont(family: string): Promise<ExtraFont | null> {
  return (await getExtraFonts()).find((f) => same(f.family, family)) ?? null;
}

/** El archivo TTF de una familia extra y el peso más cercano al pedido. */
export async function readExtraFontFile(family: string, weight?: number): Promise<{ data: Buffer; weight: number; family: string } | null> {
  const f = await findExtraFont(family);
  if (!f) return null;
  const weights = Object.keys(f.weights).map(Number).sort((a, b) => a - b);
  const w = weight && weights.includes(weight) ? weight : weights.reduce((best, x) => (Math.abs(x - (weight ?? 700)) < Math.abs(best - (weight ?? 700)) ? x : best), weights[0]!);
  const obj = await getObject(f.weights[String(w)]!);
  if (!obj) return null;
  return { data: Buffer.from(await new Response(obj.body).arrayBuffer()), weight: w, family: f.family };
}

/** Hoja de estilos con las familias extra: cada archivo se sirve desde esta misma app. */
export async function extraFontsCss(): Promise<string> {
  const list = await getExtraFonts();
  return list
    .flatMap((f) =>
      Object.keys(f.weights)
        .map(Number)
        .sort((a, b) => a - b)
        .map((w) => `@font-face{font-family:"${f.family}";font-style:normal;font-weight:${w};font-display:swap;src:url("/api/kit/fuente-extra/${f.slug}/${w}") format("truetype");}`),
    )
    .join("\n");
}
