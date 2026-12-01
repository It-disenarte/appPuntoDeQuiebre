import type { Metadata } from "next";
import { ThemedLogo } from "@/components/brand/Logo";

export const metadata: Metadata = { title: "Sin conexión" };

// Página que el service worker guarda (con sus encabezados) para mostrarla cuando no hay red.
export default function OfflinePage() {
  return (
    <div className="pt-safe flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <ThemedLogo className="h-16 w-auto" />
      <div className="w-full max-w-sm rounded-2xl border border-line bg-card p-8 shadow-card">
        <h1 className="titular text-xl">Sin conexión</h1>
        <p className="mt-2 text-sm text-muted">Revisa tu internet y vuelve a intentarlo. Tus guiones te esperan.</p>
        <a href="/hoy" className="btn btn-primary btn-lg mt-5 w-full">
          Reintentar
        </a>
      </div>
    </div>
  );
}
