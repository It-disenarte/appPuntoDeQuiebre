import { getApiCreator } from "@/lib/auth/gates";
import { findExtraFont, getExtraFonts, readExtraFontFile } from "@/lib/kit/google-fonts";

export const dynamic = "force-dynamic";

/** Archivo de una tipografía bajada de Google Fonts, para que la pantalla la dibuje. Solo familias ya registradas. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; peso: string }> }) {
  if (!(await getApiCreator())) return new Response(null, { status: 401 });
  const { slug, peso } = await params;
  const list = await getExtraFonts().catch(() => []);
  const entry = list.find((f) => f.slug === slug);
  if (!entry || !/^\d{3}$/.test(peso) || !entry.weights[peso]) return new Response(null, { status: 404 });
  const file = await readExtraFontFile((await findExtraFont(entry.family))!.family, Number(peso)).catch(() => null);
  if (!file) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(file.data), { headers: { "Content-Type": "font/ttf", "Cache-Control": "private, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
