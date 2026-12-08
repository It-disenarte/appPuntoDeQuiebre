"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { ThemedIsotipo, ThemedLogo } from "@/components/brand/Logo";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { ThemeSwitch } from "@/components/shell/ThemeSwitch";
import { TourProvider } from "@/components/tour/TourProvider";
import { cn } from "@/components/ui";
import { Icon, type IconName } from "@/components/ui/Icon";
import { logoutAction } from "@/lib/auth/actions";
import { toggleNav } from "@/lib/theme";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/hoy", label: "Hoy", icon: "home" },
  { href: "/semana", label: "Semana", icon: "calendar" },
  { href: "/grabar", label: "Grabar", icon: "video" },
  { href: "/progreso", label: "Progreso", icon: "chart" },
  { href: "/mi-marca", label: "Mi marca", icon: "user" },
];

const sideLink = "nav-link flex h-10 items-center gap-2.5 rounded-md px-3 text-[15px] font-medium";
const sideIdle = "text-fg-2 hover:bg-hover hover:text-ink";

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

export function AppShell({
  userName,
  isAdmin,
  notice,
  toursSeen,
  children,
}: {
  userName: string;
  isAdmin: boolean;
  /** Aviso importante (p. ej. pago fallido en periodo de gracia). */
  notice?: { text: string; href: string };
  /** Guías del asistente de inicio que ya vio. */
  toursSeen: string[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  // El estudio de grabación va en oscuro para no afectar la luz de la toma.
  const dark = pathname.startsWith("/grabar");
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div data-theme={dark ? "dark" : undefined} className={cn("min-h-dvh", dark && "bg-canvas text-ink")}>
      {/* Menú lateral en computadora */}
      <aside className="nav-side sidebar-dark glass-layer fixed inset-y-0 left-0 z-30 hidden w-sidebar flex-col border-r px-3 pt-4 pb-3 lg:flex">
        <Link href="/hoy" className="flex flex-col px-1.5" aria-label="Inicio">
          <ThemedLogo fixed="oscuro" className="nav-wide h-auto w-44" />
          <span className="nav-narrow mx-auto">
            <ThemedIsotipo fixed="oscuro" className="h-8 w-auto" />
          </span>
        </Link>
        <p className="nav-label mt-3 px-1.5 text-[11px] font-medium tracking-[0.18em] text-muted uppercase">Creadores</p>
        <nav className="mt-5 flex flex-col gap-1" aria-label="Secciones">
          {NAV.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              data-tour={`nav-${href.slice(1)}`}
              aria-current={isActive(href) ? "page" : undefined}
              title={label}
              className={cn(sideLink, isActive(href) ? "bg-nav-active-bg text-nav-active-fg" : sideIdle)}
            >
              <Icon name={icon} size={19} />
              <span className="nav-label">{label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-1">
          {isAdmin && (
            <Link href="/admin" className={cn(sideLink, sideIdle)} title="Panel de administrador">
              <Icon name="shield" size={19} />
              <span className="nav-label">Administrador</span>
            </Link>
          )}
          <Link href="/cambiar-contrasena" className={cn(sideLink, sideIdle)} title="Cambiar contraseña">
            <Icon name="key" size={19} />
            <span className="nav-label">Contraseña</span>
          </Link>
          <form action={logoutAction}>
            <button type="submit" className={cn(sideLink, sideIdle, "w-full")} title="Cerrar sesión">
              <Icon name="logout" size={19} />
              <span className="nav-label">Cerrar sesión</span>
            </button>
          </form>
          <p className="mt-2 flex items-center gap-2.5 border-t border-line px-1.5 pt-3">
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border border-line-input bg-nav-active-bg text-xs font-bold text-nav-active-fg">
              {initials(userName)}
            </span>
            <span className="nav-label text-sm font-medium">{userName}</span>
          </p>
        </div>
      </aside>

      <div className="nav-body relative isolate overflow-x-clip lg:pl-sidebar">
        <span aria-hidden className="page-circle" />
        {/* Barra superior */}
        <header className="bar-dark-mobile glass-layer pt-safe sticky top-0 z-20 border-b">
          <div className="flex h-topbar items-center gap-2 px-4">
            <button type="button" onClick={toggleNav} aria-label="Contraer o abrir el menú" className="btn btn-icon max-lg:hidden">
              <Icon name="sidebar" />
            </button>
            <Link href="/hoy" aria-label="Inicio" className="flex items-center lg:hidden">
              <ThemedLogo fixed="oscuro" className="h-auto w-36" />
            </Link>
            <div className="ml-auto flex items-center gap-2">
              <ThemeSwitch />
            </div>
          </div>
        </header>
        {notice && (
          <Link href={notice.href} role="alert" className="block bg-stage-conv-bg px-4 py-3 text-center text-sm font-semibold text-stage-conv-fg">
            {notice.text} <span className="underline underline-offset-4">Actualizar pago</span>
          </Link>
        )}
        {!dark && <InstallPrompt />}
        <main className="anim-page mx-auto w-full max-w-xl px-4 pt-5 pb-32 lg:max-w-5xl lg:px-8 lg:pt-6 lg:pb-12">{children}</main>
      </div>

      <Suspense>
        <TourProvider seen={toursSeen} />
      </Suspense>

      {/* Barra inferior en teléfono */}
      <nav aria-label="Secciones" className="sidebar-dark glass-layer pb-safe fixed inset-x-0 bottom-0 z-30 border-t lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5 gap-1 px-2 py-1.5">
          {NAV.map(({ href, label, icon }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  data-tour={`nav-${href.slice(1)}`}
                  aria-current={active ? "page" : undefined}
                  className={cn("tap flex flex-col items-center gap-0.5 rounded-md py-1.5 text-[0.6875rem] font-medium", active ? "bg-nav-active-bg text-nav-active-fg" : "text-muted")}
                >
                  <Icon name={icon} size={22} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
