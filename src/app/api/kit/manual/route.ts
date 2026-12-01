import { isSameOrigin } from "@/lib/auth/dal";
import { getApiCreator } from "@/lib/auth/gates";
import { readBrandManual } from "@/lib/kit/brand-manual";
import { MANUAL_MAX_BYTES } from "@/lib/kit/preferences";
import { HOUR, rateLimit } from "@/lib/rate";

export const dynamic = "force-dynamic";

const TOO_BIG = "El PDF pesa demasiado (máximo 20 MB). Sube solo las páginas de color.";

/**
 * Lee los colores, tipografías y elementos gráficos de un manual de identidad en PDF (no se guarda). Esta ruta está EXCLUIDA del proxy (src/proxy.ts),
 * que recortaría archivos grandes: aquí se valida todo.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origen no permitido" }, { status: 403 });
  const user = await getApiCreator();
  if (!user) return Response.json({ error: "Inicia sesión con una cuenta activa." }, { status: 401 });

  const declared = Number(request.headers.get("content-length"));
  if (!Number.isFinite(declared) || declared <= 0 || declared > MANUAL_MAX_BYTES) return Response.json({ error: TOO_BIG }, { status: 413 });
  // Cada lectura cuesta una llamada a la IA.
  if (!(await rateLimit(`kit-manual:user:${user.id}`, 6, HOUR))) return Response.json({ error: "Demasiados intentos seguidos. Intenta en un rato." }, { status: 429 });

  // Se lee contando bytes: si manda más de lo que declaró, se corta.
  const chunks: Uint8Array[] = [];
  let received = 0;
  for await (const chunk of (request.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
    received += chunk.length;
    if (received > declared) return Response.json({ error: TOO_BIG }, { status: 413 });
    chunks.push(chunk);
  }
  if (!received) return Response.json({ error: "Archivo vacío." }, { status: 400 });

  const r = await readBrandManual(user.id, Buffer.concat(chunks));
  if (!r.ok) return Response.json({ error: r.error }, { status: 400 });
  return Response.json({ ok: true, colores: r.colores, identidad: r.identidad });
}
