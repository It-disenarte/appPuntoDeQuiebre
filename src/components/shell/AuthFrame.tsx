import type { ReactNode } from "react";
import { ThemedLogo } from "@/components/brand/Logo";
import { GrietaAnimada } from "@/components/shell/GrietaAnimada";
import { ThemeSwitch } from "@/components/shell/ThemeSwitch";

/** Marco de las pantallas de acceso: tarjeta centrada con la marca encima y la grieta animada del logo detrás. */
export function AuthFrame({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="pt-safe relative isolate flex min-h-dvh flex-col">
      <GrietaAnimada />
      <header className="flex items-center justify-end gap-3 p-4">
        <p className="text-right text-xs text-muted">Creadores · Punto de Quiebre by Diseñarte México</p>
        <ThemeSwitch />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 pt-2 pb-10">
        <ThemedLogo className="mb-6 h-18 w-auto" />
        <div className="anim-pop w-full max-w-sm rounded-2xl border border-line bg-card p-6 sm:p-8">
          <h1 className="titular text-xl">{title}</h1>
          {subtitle && <p className="mt-1 mb-5 text-[13px] text-muted">{subtitle}</p>}
          {children}
        </div>
        <p className="mt-6 max-w-sm text-center text-[13px] text-muted">Tu marca personal, de “no sé qué grabar” a publicar con constancia y datos.</p>
      </main>
    </div>
  );
}
