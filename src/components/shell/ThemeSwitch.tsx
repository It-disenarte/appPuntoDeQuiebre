"use client";

import { useSyncExternalStore } from "react";
import { getThemeMode, setThemeMode } from "@/lib/theme";

// El tema vive en <html data-theme>: se lee de ahí y se observa, así todos los interruptores van de la mano.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** Interruptor de tema claro / oscuro: el sol se convierte en luna. La animación vive en globals.css. */
export function ThemeSwitch() {
  const mode = useSyncExternalStore(subscribe, getThemeMode, () => null);
  // Hasta saber el tema no se dibuja: así el guardado no «se anima» al abrir la página.
  if (!mode) return <span aria-hidden className="theme-switch-slot" />;
  const dark = mode === "dark";
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Tema oscuro" title={dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro"} className="theme-switch" onClick={() => setThemeMode(dark ? "light" : "dark")}>
      <span className="ts-stars" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="ts-cloud" aria-hidden />
      <span className="ts-thumb" aria-hidden>
        <span className="ts-orb">
          <i className="ts-crater c1" />
          <i className="ts-crater c2" />
          <i className="ts-crater c3" />
        </span>
      </span>
    </button>
  );
}
