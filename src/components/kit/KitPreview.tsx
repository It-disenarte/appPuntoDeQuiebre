import type { CSSProperties, ReactNode } from "react";
import { contrastRatio, inkOn } from "@/lib/kit/contrast";
import type { DesignId } from "@/lib/kit/designs";
import type { TitleParam } from "@/lib/kit/title-params";
import { ParamTitle } from "./ParamTitle";
import { fontStack } from "@/lib/kit/fonts";
import type { Colores, ElementForma } from "@/lib/kit/schemas";

export type TitleLook = {
  mayusculas: boolean;
  caja: "ninguna" | "solida" | "translucida" | "banda";
  alineacion: "centro" | "izquierda";
  resaltado: "ninguno" | "marcador" | "palabra_grande" | "linea";
  diseno?: DesignId;
  /** Estilo armado con piezas (lápiz, neón…): tiene prioridad sobre `diseno`. */
  param?: TitleParam;
};

export type Look = {
  colores: Colores;
  titulos: string;
  texto: string;
  title: TitleLook;
  elementos: { id: string; color: string; forma?: ElementForma }[];
};

export const DEFAULT_TITLE: TitleLook = { mayusculas: false, caja: "ninguna", alineacion: "centro", resaltado: "marcador" };

/* ───────────── Elementos gráficos (biblioteca fija) ───────────── */

export function ElementGlyph({ id, color, size = 40, forma }: { id: string; color: string; size?: number; forma?: ElementForma }) {
  const line = { width: size, height: size, viewBox: "0 0 40 40", fill: "none", stroke: color, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  const solid = { ...line, fill: color, stroke: "none" };
  // Dibujado por la IA para esta marca: trazos ya validados.
  if (forma) {
    return (
      <svg {...(forma.relleno ? solid : line)}>
        {forma.trazos.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
    );
  }
  switch (id) {
    /* ── Tanda 1 ── */
    case "rayos":
      return (
        <svg {...line}>
          <path d="M20 4v7M20 29v7M4 20h7M29 20h7M9 9l5 5M26 26l5 5M31 9l-5 5M14 26l-5 5" />
        </svg>
      );
    case "corazon":
      return (
        <svg {...line}>
          <path d="M20 34S5 25 5 14.500A8.500 8.500 0 0 1 20 10a8.500 8.500 0 0 1 15 4.500C35 25 20 34 20 34z" />
        </svg>
      );
    case "rayo":
      return (
        <svg {...solid}>
          <path d="M23 3 9 23h10l-2 14 14-20H21z" />
        </svg>
      );
    case "puntos":
      return (
        <svg {...solid}>
          {[8, 20, 32].flatMap((x) => [8, 20, 32].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.600" />))}
        </svg>
      );
    case "corchetes":
      return (
        <svg {...line}>
          <path d="M13 7H7v26h6M27 7h6v26h-6" />
        </svg>
      );
    case "zigzag":
      return (
        <svg {...line}>
          <path d="M4 26l6-12 6 12 6-12 6 12 6-12" />
        </svg>
      );
    case "espiral":
      return (
        <svg {...line}>
          <path d="M20 20a3 3 0 0 1 6 0 6 6 0 0 1-12 0 9 9 0 0 1 18 0 12 12 0 0 1-24 0" />
        </svg>
      );
    case "asterisco":
      return (
        <svg {...line}>
          <path d="M20 5v30M7 12.500l26 15M7 27.500l26-15" />
        </svg>
      );
    /* ── Tanda 2 ── */
    case "comillas":
      return (
        <svg {...solid}>
          <path d="M6 22c0-7 3-11 9-13l1.500 3c-3.500 1.500-4.500 3.500-4.500 6h4v10H6zM22 22c0-7 3-11 9-13l1.500 3c-3.500 1.500-4.500 3.500-4.500 6h4v10H22z" />
        </svg>
      );
    case "check":
      return (
        <svg {...line}>
          <circle cx="20" cy="20" r="15" />
          <path d="M12 20.500l5.500 5.500L28 14" />
        </svg>
      );
    case "luna":
      return (
        <svg {...solid}>
          <path d="M27 5A15 15 0 1 0 35 27 12 12 0 0 1 27 5z" />
        </svg>
      );
    case "flecha_curva":
      return (
        <svg {...line}>
          <path d="M6 29c2-14 14-20 26-16M24 7l9 6-6 8" />
        </svg>
      );
    case "rombo":
      return (
        <svg {...solid}>
          <path d="M20 3l15 17-15 17L5 20z" />
        </svg>
      );
    case "burbuja":
      return (
        <svg {...line}>
          <path d="M6 7h28a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H18l-8 7v-7H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
        </svg>
      );
    case "corona":
      return (
        <svg {...line}>
          <path d="M5 29 8 12l8 8 4-11 4 11 8-8 3 17zM5 34h30" />
        </svg>
      );
    case "visor":
      return (
        <svg {...line}>
          <path d="M5 13V7h6M29 7h6v6M35 27v6h-6M11 33H5v-6" />
          <circle cx="20" cy="20" r="3" />
        </svg>
      );
    /* ── Los de antes (solo para kits ya guardados) ── */
    case "onda":
      return (
        <svg {...line}>
          <path d="M3 20c4-8 7-8 11 0s7 8 11 0 7-8 11 0" />
        </svg>
      );
    case "destello":
      return (
        <svg {...solid}>
          <path d="M20 2c1.500 9 4 12 18 18-14 6-16.500 9-18 18-1.500-9-4-12-18-18 14-6 16.500-9 18-18z" />
        </svg>
      );
    case "linea":
      return (
        <svg {...line}>
          <path d="M4 20h32" />
        </svg>
      );
    case "circulo":
      return (
        <svg {...line}>
          <circle cx="20" cy="20" r="15" />
        </svg>
      );
    case "etiqueta_serie":
      return (
        <svg {...line}>
          <rect x="3" y="11" width="34" height="18" rx="9" />
          <path d="M15 20h10" />
        </svg>
      );
    case "flecha":
      return (
        <svg {...line}>
          <path d="M5 20h28M24 10l10 10-10 10" />
        </svg>
      );
    case "subrayado":
      return (
        <svg {...line}>
          <path d="M3 24c5-6 8-6 12 0s8 6 12 0 6-4 10-2" />
        </svg>
      );
    default:
      return (
        <svg {...solid}>
          <path d="m20 3 5 11 12 1.500-9 8 2.500 12L20 30l-10.500 5.500L12 23.500l-9-8L15 14z" />
        </svg>
      );
  }
}

/* ───────────── Título con el estilo elegido ───────────── */

/** Letra sobre una caja de color: primero las de su paleta; blanco o negro solo si ninguna se lee. */
const onColor = (bg: string, c: Colores) => [c.fondo, c.texto].find((x) => contrastRatio(x, bg) >= 4.5) ?? inkOn(bg);

/** Los estilos de la biblioteca (ronda 4), pintados solo con los colores de su paleta. */
function Designed({ design, text, look, ink, size }: { design: DesignId; text: string; look: Look; ink: string; size: number }) {
  const c = look.colores;
  const words = text.trim().split(/\s+/);
  const last = words[words.length - 1] ?? "";
  const head = words.slice(0, -1).join(" ");
  const overPhoto = ink === "#FFFFFF" && c.texto !== "#FFFFFF";
  const page = overPhoto ? "#000000" : c.fondo;
  /** Su color si se ve sobre el fondo; si no, el de las letras. */
  const seen = (color: string) => (contrastRatio(color, page) >= 2.5 ? color : ink);
  const shadow = overPhoto ? "0 2px 10px rgba(0,0,0,0.6)" : "none";
  const base: CSSProperties = { fontFamily: fontStack(look.titulos), fontSize: size, lineHeight: 1.1, fontWeight: 700, textAlign: "center", color: ink, textShadow: shadow };
  const k = size / 22; // las medidas están pensadas para letra de 22 px

  switch (design) {
    case "marcador":
      return (
        <div style={base}>
          {head} <mark style={{ background: `linear-gradient(transparent 12%, ${c.acento} 12%, ${c.acento} 92%, transparent 92%)`, color: onColor(c.acento, c), padding: "0 0.2em", textShadow: "none" }}>{last}</mark>
        </div>
      );
    case "etiquetas":
      return (
        <div style={{ ...base, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 5 * k, textTransform: "uppercase", textShadow: "none" }}>
          {words.map((w, i) => {
            const bg = i % 2 ? c.acento : c.principal;
            return (
              <span key={`${w}-${i}`} style={{ background: bg, color: onColor(bg, c), padding: "0.08em 0.3em", borderRadius: 3, transform: `rotate(${i % 2 ? 3 : -3}deg)`, boxShadow: "0 2px 4px rgba(0,0,0,.2)" }}>
                {w}
              </span>
            );
          })}
        </div>
      );
    case "contorno":
      return (
        <div style={{ ...base, textTransform: "uppercase", fontSize: size * 1.15, textShadow: "none" }}>
          <span style={{ color: "transparent", WebkitTextStroke: `${1.4 * k}px ${seen(c.principal)}` }}>{head}</span> <span style={{ display: "block", color: seen(c.principal) }}>{last}</span>
        </div>
      );
    case "retro":
      return (
        <div style={{ ...base, textAlign: "left", background: c.fondo, color: c.texto, textShadow: "none", border: `${2.5 * k}px solid ${c.texto}`, boxShadow: `${7 * k}px ${7 * k}px 0 ${c.principal}`, borderRadius: 4, padding: "0.35em 0.55em" }}>
          {head} <span style={{ color: contrastRatio(c.principal, c.fondo) >= 2.5 ? c.principal : c.texto }}>{last}</span>
        </div>
      );
    case "gigante":
      return (
        <div style={{ ...base, textAlign: "left", textTransform: "uppercase", width: "100%" }}>
          <span style={{ display: "block", fontSize: size * 0.7 }}>{head}</span>
          <span style={{ display: "block", fontSize: size * Math.min(1.9, 6.4 / Math.max(4, last.length)), lineHeight: 0.95, color: seen(c.principal), whiteSpace: "nowrap" }}>{last}</span>
          <span style={{ display: "block", width: "45%", height: 6 * k, background: c.acento, marginTop: 6 * k }} />
        </div>
      );
    case "cinta":
      return (
        <div style={{ ...base, width: "124%", marginLeft: "-12%", marginRight: "-12%", textTransform: "uppercase", textShadow: "none", background: c.principal, color: onColor(c.principal, c), padding: "0.45em 12%", transform: "rotate(-6deg)", borderTop: `${4 * k}px solid ${c.acento}`, borderBottom: `${4 * k}px solid ${c.acento}` }}>
          {text}
        </div>
      );
    case "marco":
      return (
        <div style={{ ...base, textTransform: "uppercase", letterSpacing: "0.14em", fontSize: size * 0.82, border: `1px solid ${seen(c.principal)}`, outline: `1px solid ${seen(c.principal)}`, outlineOffset: 4 * k, padding: "0.9em 0.5em", margin: 5 * k }}>
          {text}
          <span style={{ display: "block", width: 10 * k, height: 10 * k, background: c.acento, transform: "rotate(45deg)", margin: `${10 * k}px auto 0` }} />
        </div>
      );
    case "degradado":
      return (
        <div style={{ ...base, fontSize: size * 1.3, textShadow: "none", backgroundImage: `linear-gradient(135deg, ${seen(c.principal)} 20%, ${seen(c.acento)} 90%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
          {text}
        </div>
      );
    case "barra":
      return (
        <div style={{ ...base, textAlign: "left", width: "100%", borderLeft: `${8 * k}px solid ${seen(c.principal)}`, paddingLeft: "0.5em" }}>
          <span style={{ display: "block", width: 28 * k, height: 4 * k, background: c.acento, marginBottom: 8 * k }} />
          {text}
        </div>
      );
    case "burbuja":
      return (
        <div style={{ ...base, position: "relative", background: c.principal, color: onColor(c.principal, c), textShadow: "none", borderRadius: 24 * k, padding: "0.7em 0.9em" }}>
          {text}
          <span style={{ position: "absolute", left: "20%", bottom: -11 * k, width: 0, height: 0, borderLeft: `${6 * k}px solid transparent`, borderRight: `${14 * k}px solid transparent`, borderTop: `${14 * k}px solid ${c.principal}` }} />
        </div>
      );
    case "ola":
      return (
        <div style={{ ...base, textDecorationLine: "underline", textDecorationStyle: "wavy", textDecorationColor: c.acento, textDecorationThickness: 2.5 * k, textUnderlineOffset: 7 * k, lineHeight: 1.45 }}>
          {text}
        </div>
      );
    default:
      return (
        <div style={{ ...base, fontSize: size * 1.2, textTransform: "uppercase", textShadow: `${3 * k}px ${3 * k}px 0 ${c.acento}, ${6 * k}px ${6 * k}px 0 ${c.principal}`, color: overPhoto ? "#FFFFFF" : c.texto }}>
          {text}
        </div>
      );
  }
}

function Title({ text, look, ink, accent, size }: { text: string; look: Look; ink: string; accent: string; size: number }) {
  const t = look.title;
  if (t.param) return <ParamTitle param={t.param} text={text} colors={look.colores} titleFont={look.titulos} ink={ink} size={size} />;
  if (t.diseno) return <Designed design={t.diseno} text={text} look={look} ink={ink} size={size} />;
  const words = text.trim().split(/\s+/);
  const last = words.pop() ?? "";
  const head = words.join(" ");
  const upper = t.mayusculas ? "uppercase" : "none";

  const highlighted: ReactNode =
    t.resaltado === "marcador" ? (
      <mark style={{ background: accent, color: inkOn(accent), padding: "0 0.18em", borderRadius: 4 }}>{last}</mark>
    ) : t.resaltado === "palabra_grande" ? (
      <span style={{ color: accent, fontSize: "1.45em", lineHeight: 1 }}>{last}</span>
    ) : (
      last
    );

  // "Translúcida" es un tinte de SU color (antes era negro y sobre fondo claro se veía gris).
  const boxBg = t.caja === "solida" ? look.colores.principal : t.caja === "translucida" ? (ink === "#FFFFFF" ? "rgba(0,0,0,0.5)" : `color-mix(in srgb, ${look.colores.principal} 20%, transparent)`) : t.caja === "banda" ? look.colores.principal : "transparent";
  const color = t.caja === "solida" || t.caja === "banda" ? onColor(look.colores.principal, look.colores) : ink;
  const style: CSSProperties = {
    fontFamily: fontStack(look.titulos),
    fontSize: size,
    lineHeight: 1.08,
    fontWeight: 700,
    textTransform: upper,
    textAlign: t.alineacion === "centro" ? "center" : "left",
    color,
    background: boxBg,
    padding: t.caja === "ninguna" ? 0 : "0.35em 0.5em",
    borderRadius: t.caja === "banda" ? 0 : t.caja === "ninguna" ? 0 : 10,
    textShadow: t.caja === "ninguna" && ink === "#FFFFFF" ? "0 2px 10px rgba(0,0,0,0.55)" : "none",
    width: t.caja === "banda" ? "100%" : undefined,
  };
  return (
    <div style={style}>
      {head} {highlighted}
      {t.resaltado === "linea" && <div style={{ height: Math.max(3, size / 9), width: "38%", background: accent, marginTop: 8, marginLeft: t.alineacion === "centro" ? "auto" : 0, marginRight: t.alineacion === "centro" ? "auto" : 0, borderRadius: 3 }} />}
    </div>
  );
}

const frame: CSSProperties = { position: "relative", overflow: "hidden", borderRadius: 14, boxShadow: "0 1px 6px rgba(0,0,0,.12)", width: "100%" };

/** Entre más larga la frase, más chica la letra, para que quepa en la portada. */
const fitSize = (text: string) => (text.length <= 14 ? 22 : text.length <= 24 ? 18 : text.length <= 40 ? 14 : 12);

/* ───────────── Portada de reel (9:16) ───────────── */

export function ReelCover({ look, text, photo, label }: { look: Look; text: string; photo?: string | null; label?: string }) {
  const c = look.colores;
  const overPhoto = Boolean(photo);
  const ink = overPhoto ? "#FFFFFF" : c.texto;
  return (
    <figure aria-label={label ?? "Portada de reel"} className="mx-auto my-0 w-full max-w-48">
      <div style={{ ...frame, aspectRatio: "9 / 16", background: overPhoto ? "#000" : c.fondo }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }} />
        ) : (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "34%", background: c.principal, clipPath: "polygon(0 22%, 100% 0, 100% 100%, 0 100%)" }} />
        )}
        {overPhoto && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,.05), rgba(0,0,0,.55))" }} />}
        {/* El título se centra en el espacio libre, arriba de la franja y los subtítulos. */}
        <div style={{ position: "absolute", left: "8%", right: "8%", top: "13%", bottom: "35%", display: "flex", alignItems: "center", justifyContent: look.title.alineacion === "centro" ? "center" : "flex-start" }}>
          <Title text={text} look={look} ink={ink} accent={c.acento} size={fitSize(text)} />
        </div>
        <div style={{ position: "absolute", right: "8%", top: "8%", display: "flex", gap: 6 }}>
          {look.elementos.map((e) => (
            <ElementGlyph key={e.id} id={e.id} color={e.color} forma={e.forma} size={26} />
          ))}
        </div>
        <div style={{ position: "absolute", left: "8%", right: "8%", bottom: "9%", fontFamily: fontStack(look.texto), fontWeight: 700, fontSize: 11, color: overPhoto ? "#FFFFFF" : inkOn(c.principal), textAlign: look.title.alineacion === "centro" ? "center" : "left" }}>
          subtítulos de ejemplo
          <mark style={{ background: "transparent", color: c.acento }}> aquí</mark>
        </div>
      </div>
    </figure>
  );
}

/* ───────────── Portada de carrusel (4:5) ───────────── */

export type CarouselStyle = { estilo: "solida" | "foto_con_bloque"; fondo: string; tituloColor: string; bloque: string };

export function CarouselCover({ look, text, photo, style, label }: { look: Look; text: string; photo?: string | null; style: CarouselStyle; label?: string }) {
  const c = look.colores;
  const withPhoto = style.estilo === "foto_con_bloque" && photo;
  const titleLook: Look = { ...look, title: { ...look.title, caja: "ninguna", diseno: undefined, param: undefined } };
  return (
    <figure aria-label={label ?? "Portada de carrusel"} className="m-0">
      <div style={{ ...frame, aspectRatio: "4 / 5", background: style.fondo }}>
        {withPhoto && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo!} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        )}
        {withPhoto ? (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "7% 8%", background: style.bloque }}>
            <Title text={text} look={titleLook} ink={style.tituloColor === "#FFFFFF" || style.tituloColor === inkOn(style.bloque) ? style.tituloColor : inkOn(style.bloque)} accent={c.acento} size={17} />
          </div>
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "10%" }}>
            <Title text={text} look={titleLook} ink={style.tituloColor} accent={c.acento} size={24} />
          </div>
        )}
        <div style={{ position: "absolute", right: "7%", top: "6%", display: "flex", gap: 6 }}>
          {look.elementos.map((e) => (
            <ElementGlyph key={e.id} id={e.id} color={e.color} forma={e.forma} size={24} />
          ))}
        </div>
        <div style={{ position: "absolute", left: "8%", top: "6%", width: 28, height: 6, borderRadius: 3, background: c.acento }} />
      </div>
    </figure>
  );
}

/* ───────────── Muestras pequeñas ───────────── */

export function Swatches({ colores }: { colores: Colores }) {
  return (
    <div className="flex gap-1.5" aria-label="Colores">
      {(["principal", "acento", "fondo", "texto"] as const).map((k) => (
        <span key={k} title={`${k} ${colores[k]}`} className="size-7 rounded-md ring-1 ring-line-input" style={{ background: colores[k] }} />
      ))}
    </div>
  );
}
