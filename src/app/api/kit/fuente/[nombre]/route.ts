import { readFile } from "node:fs/promises";
import path from "node:path";
import { getApiCreator } from "@/lib/auth/gates";
import { ALL_FONTS } from "@/lib/kit/fonts";
import { findExtraFont, loadExtraFonts, readExtraFontFile } from "@/lib/kit/google-fonts";

export const dynamic = "force-dynamic";

/** Archivo TTF de una tipografía del kit, para importarla en CapCut. Solo familias de la lista cerrada (Google Fonts, licencia OFL). */
export async function GET(request: Request, { params }: { params: Promise<{ nombre: string }> }) {
  const user = await getApiCreator();
  const name = decodeURIComponent((await params).nombre);
  const family = ALL_FONTS.find((f) => f.toLowerCase() === name.toLowerCase());
  if (!user) return new Response(null, { status: 404 });
  if (!family) {
    // Una bajada de Google Fonts a pedido: sale del almacenamiento.
    await loadExtraFonts(true);
    const extra = await findExtraFont(name).catch(() => null);
    const want = Number(new URL(request.url).searchParams.get("peso"));
    const file = extra ? await readExtraFontFile(extra.family, want || undefined).catch(() => null) : null;
    if (!extra || !file) return new Response(null, { status: 404 });
    const fileName = `${extra.slug}-${file.weight}.ttf`;
    return new Response(new Uint8Array(file.data), { headers: { "Content-Type": "font/ttf", "Content-Disposition": `attachment; filename="${fileName}"`, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" } });
  }
  const dir = path.join(process.cwd(), "assets", "fonts-ttf");
  const index = JSON.parse(await readFile(path.join(dir, "index.json"), "utf8")) as Record<string, Record<string, string>>;
  const weights = Object.keys(index[family] ?? {}).map(Number).sort((a, b) => a - b);
  if (weights.length === 0) return new Response(null, { status: 404 });
  const want = Number(new URL(request.url).searchParams.get("peso"));
  const w = weights.includes(want) ? want : weights.at(-1)!;
  const file = index[family]![String(w)]!;
  const data = await readFile(path.join(dir, file));
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "font/ttf", "Content-Disposition": `attachment; filename="${file}"`, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" } });
}
