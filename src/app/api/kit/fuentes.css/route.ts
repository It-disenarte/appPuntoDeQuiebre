import { getApiCreator } from "@/lib/auth/gates";
import { extraFontsCss } from "@/lib/kit/google-fonts";

export const dynamic = "force-dynamic";

/** Hoja de estilos con las tipografías que se bajaron de Google Fonts a pedido. Vacía si no hay ninguna. */
export async function GET() {
  if (!(await getApiCreator())) return new Response(null, { status: 401 });
  const css = await extraFontsCss().catch(() => "");
  return new Response(css, { headers: { "Content-Type": "text/css; charset=utf-8", "Cache-Control": "private, max-age=60", "X-Content-Type-Options": "nosniff" } });
}
