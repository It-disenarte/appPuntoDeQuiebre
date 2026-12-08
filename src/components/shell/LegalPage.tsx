import Link from "next/link";
import type { ReactNode } from "react";
import { ThemedLogo } from "@/components/brand/Logo";
import { ThemeSwitch } from "@/components/shell/ThemeSwitch";
import { TERMS_VERSION } from "@/lib/legal";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="glass-layer pt-safe sticky top-0 z-20 border-b">
        <div className="mx-auto flex h-topbar max-w-3xl items-center justify-between gap-4 px-4">
          <Link href="/" aria-label="Inicio">
            <ThemedLogo className="h-auto w-36" />
          </Link>
          <ThemeSwitch />
        </div>
      </header>
      <main className="anim-page mx-auto max-w-3xl px-5 py-8 select-text">
        <h1 className="titular text-2xl">{title}</h1>
        <p className="mt-2 rounded-lg bg-stage-conv-bg px-4 py-3 text-sm text-ink">
          Borrador pendiente de revisión legal · versión {TERMS_VERSION}. El texto definitivo lo entrega el abogado antes del lanzamiento.
        </p>
        <div className="mt-8 flex flex-col gap-4 leading-relaxed text-ink [&_h2]:mt-4 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_h2]:tracking-wide [&_h2]:uppercase">{children}</div>
      </main>
    </div>
  );
}
