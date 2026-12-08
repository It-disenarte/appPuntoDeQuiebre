"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui";
import { Icon, type IconName } from "@/components/ui/Icon";

const SECTIONS: { label: string; href: string; icon: IconName }[] = [
  { label: "Resumen", href: "/admin", icon: "home" },
  { label: "Clientes", href: "/admin/clientes", icon: "users" },
  { label: "Suscripciones", href: "/admin/suscripciones", icon: "refresh" },
  { label: "Códigos", href: "/admin/codigos", icon: "tag" },
  { label: "Facturas", href: "/admin/facturas", icon: "doc" },
  { label: "Métricas", href: "/admin/metricas", icon: "chart" },
  { label: "Alertas", href: "/admin/alertas", icon: "bell" },
  { label: "Errores", href: "/admin/errores", icon: "help" },
  { label: "Límites y costos", href: "/admin/limites", icon: "funnel" },
  { label: "Modelos de IA", href: "/admin/modelos", icon: "layers" },
  { label: "Ajustes", href: "/admin/ajustes", icon: "gear" },
];

export function AdminNav({ errors, horizontal = false }: { errors: { open: number; repeating: number }; horizontal?: boolean }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <nav aria-label="Secciones de administración" className={horizontal ? "flex gap-1 overflow-x-auto" : "flex flex-col gap-1"}>
      {SECTIONS.map((s) => (
        <Link
          key={s.href}
          href={s.href}
          aria-current={isActive(s.href) ? "page" : undefined}
          className={cn("flex h-10 shrink-0 items-center gap-2.5 rounded-md px-3 text-[15px] font-medium", !horizontal && "nav-link", isActive(s.href) ? "bg-nav-active-bg text-nav-active-fg" : "text-fg-2 hover:bg-hover hover:text-ink")}
        >
          {!horizontal && <Icon name={s.icon} size={19} />}
          {s.label}
          {s.href === "/admin/errores" && errors.open > 0 && (
            <span className={cn("ml-auto rounded-sm px-1.5 text-[0.6875rem] font-semibold", errors.repeating > 0 ? "bg-tint-red-bg text-tint-red-fg" : "bg-stage-conv-bg text-stage-conv-fg")} aria-label={`${errors.open} errores sin atender`}>
              {errors.open}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
