import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// tailwind-merge resuelve conflictos (p. ej. "text-muted" + "text-blanco" → gana la última).
// Se registran los colores del diseño para que los reconozca.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: ["canvas", "panel", "card", "raised", "hover", "active", "line", "line-subtle", "line-input", "ink", "fg-2", "fg-faint", "muted", "accent", "accent-fg", "accent-hover", "accent-text", "accent-chart", "nav-active-bg", "nav-active-fg", "danger", "track", "video", "negro", "blanco", "azul-100", "alerta-100", { ink: ["900", "800", "700", "600", "300", "200", "100"] }],
    },
  },
});
export const cn = (...v: ClassValue[]) => twMerge(clsx(v));

/* ---------- Button ---------- */

type ButtonVariant = "primary" | "dark" | "light" | "outline" | "ghost" | "accent" | "danger";
type ButtonSize = "sm" | "md" | "lg";

// Botones de la guía: uno principal por vista; el resto, secundarios o fantasma.
const buttonVariants: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  dark: "btn-secondary",
  light: "btn-secondary",
  outline: "btn-secondary",
  ghost: "btn-ghost",
  accent: "btn-primary",
  danger: "btn-ghost text-danger hover:text-danger",
};
const buttonSizes: Record<ButtonSize, string> = {
  sm: "btn-sm",
  md: "",
  lg: "btn-lg",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn("btn", buttonVariants[variant], buttonSizes[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

/* ---------- Card ---------- */

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("glass-card rounded-lg border border-line p-5 shadow-card", className)} {...props} />;
}

/* ---------- Chip / etiqueta ---------- */

type ChipTone = "neutral" | "azul" | "azulSolid" | "naranja" | "exito" | "alerta" | "invert" | "outlineLight";
// Etiqueta de estado: el color nunca va solo, siempre con texto.
const chipTones: Record<ChipTone, string> = {
  neutral: "bg-stage-lost-bg text-stage-lost-fg",
  azul: "bg-stage-new-bg text-stage-new-fg",
  azulSolid: "bg-accent text-accent-fg",
  naranja: "bg-stage-conv-bg text-stage-conv-fg",
  exito: "bg-stage-won-bg text-stage-won-fg",
  alerta: "bg-tint-red-bg text-tint-red-fg",
  invert: "bg-card text-accent-text",
  // Para usar sobre superficies oscuras.
  outlineLight: "border border-blanco/70 text-blanco",
};

export function Chip({ tone = "neutral", className, children }: { tone?: ChipTone; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex min-h-6 items-center gap-1.5 rounded-sm px-2.5 text-xs font-semibold", chipTones[tone], className)}>
      {children}
    </span>
  );
}

/* ---------- Encabezado de página ---------- */

export function PageHeader({
  eyebrow,
  title,
  action,
  className,
  dark,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  action?: ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <header data-tour="pagina" className={cn("flex items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && <p className={cn("text-[13px]", dark ? "text-ink-300" : "text-muted")}>{eyebrow}</p>}
        <h1 className={cn("titular mt-0.5 text-2xl", dark ? "text-blanco" : "text-ink")}>{title}</h1>
      </div>
      {action}
    </header>
  );
}

/* ---------- Campo de formulario ---------- */

const controlClass =
  "glass-input w-full rounded-md border border-line-input px-3 text-sm text-ink outline-none focus:border-muted focus:ring-1 focus:ring-muted";
const labelClass = "rotulo text-muted";

export function Field({
  label,
  hint,
  className,
  id,
  ...input
}: ComponentProps<"input"> & { label: string; hint?: string }) {
  const inputId = id ?? input.name;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className={labelClass}>
        {label}
      </label>
      <input id={inputId} className={cn(controlClass, "h-11")} {...input} />
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function SelectField({
  label,
  hint,
  className,
  id,
  options,
  placeholder,
  ...select
}: ComponentProps<"select"> & { label: string; hint?: string; options: Record<string, string>; placeholder?: string }) {
  const selectId = id ?? select.name;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={selectId} className={labelClass}>
        {label}
      </label>
      <select id={selectId} className={cn(controlClass, "h-11")} {...select}>
        {placeholder && <option value="">{placeholder}</option>}
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function TextAreaField({ label, className, id, ...area }: ComponentProps<"textarea"> & { label: string }) {
  const areaId = id ?? area.name;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={areaId} className={labelClass}>
        {label}
      </label>
      <textarea id={areaId} className={cn(controlClass, "min-h-24 py-2.5")} {...area} />
    </div>
  );
}

export function CheckboxField({ label, className, id, ...input }: Omit<ComponentProps<"input">, "type"> & { label: ReactNode }) {
  const inputId = id ?? input.name;
  return (
    <label htmlFor={inputId} className={cn("flex items-start gap-3 text-sm text-fg-2", className)}>
      <input id={inputId} type="checkbox" className="mt-0.5 size-5 shrink-0 accent-accent" {...input} />
      <span>{label}</span>
    </label>
  );
}

export function FormSuccess({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="status" className="rounded-md bg-stage-won-bg px-3.5 py-2.5 text-sm font-medium text-stage-won-fg">
      {message}
    </p>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-md bg-tint-red-bg px-3.5 py-2.5 text-sm font-medium text-tint-red-fg">
      {message}
    </p>
  );
}

/* ---------- Corte del sistema gráfico (manual §12) ---------- */

/**
 * Banda inferior con el corte inclinado a 4.65° (sube hacia la derecha) y la grieta.
 * `from` es el color de arriba (lo da el contenedor), `to` el de abajo.
 */
export function Corte({
  to = "negro",
  grieta = "naranja",
  className,
}: {
  to?: "negro" | "azul" | "blanco";
  grieta?: "naranja" | "negro" | "azul";
  className?: string;
}) {
  const fill = { negro: "#09080D", azul: "#191BDF", blanco: "#FBFBFB" }[to];
  const crack = { naranja: "#FE6807", negro: "#09080D", azul: "#191BDF" }[grieta];
  // tan(4.65°) ≈ 0.0813 → en un ancho de 1000 sube 81.3 unidades.
  return (
    // Sin preserveAspectRatio="none": la proporción fija mantiene el ángulo exacto en cualquier ancho.
    <svg viewBox="0 0 1000 120" className={cn("block h-auto w-full", className)} aria-hidden>
      <polygon points="0,101.3 1000,20 1000,120 0,120" fill={fill} />
      <polygon points="0,101.3 1000,20 1000,30 0,111.3" fill={crack} />
    </svg>
  );
}

export function SampleBadge() {
  return (
    <span className="rounded-sm border border-line-input px-2.5 py-0.5 text-[0.6875rem] font-semibold text-muted">Datos de ejemplo</span>
  );
}
