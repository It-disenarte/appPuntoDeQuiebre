import type { Metadata } from "next";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = { title: "Sin conexión" };

// Página que el service worker guarda (con sus encabezados) para mostrarla cuando no hay red.
export default function OfflinePage() {
  return (
    <div className="pt-safe flex min-h-dvh flex-col items-center justify-center gap-8 bg-accent px-8 text-center text-blanco">
      <Logo surface="azul" className="w-48" />
      <div>
        <h1 className="titular text-2xl">Sin conexión</h1>
        <p className="mt-3 max-w-xs text-azul-100">Revisa tu internet y vuelve a intentarlo. Tus guiones te esperan.</p>
      </div>
      <a href="/hoy" className="tap rounded-full bg-card px-6 py-3 font-semibold text-accent-text">
        Reintentar
      </a>
    </div>
  );
}
