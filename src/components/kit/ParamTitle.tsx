import type { CSSProperties, ReactNode } from "react";
import { contrastRatio, inkOn } from "@/lib/kit/contrast";
import { fontStack } from "@/lib/kit/fonts";
import type { Colores } from "@/lib/kit/schemas";
import type { TitleParam } from "@/lib/kit/title-params";

/**
 * Un título dibujado con las piezas que armó la IA (letra, trazo, sombra, subrayado, caja y textura), solo con los colores de
 * su paleta. Sirve para estilos que una biblioteca fija no tiene: «a lápiz», «neón», «tiza»…
 */

/** Filtros SVG de «lápiz» y «tiza»: bordes temblorosos y un grano que deja huecos como el grafito sobre papel. */
function Filters() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        <filter id="pq-lapiz" x="-6%" y="-12%" width="112%" height="124%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="8" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.3" result="speck" />
          <feComposite in="rough" in2="speck" operator="in" />
        </filter>
        <filter id="pq-tiza" x="-6%" y="-12%" width="112%" height="124%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="5" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="11" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.1" result="speck" />
          <feComposite in="rough" in2="speck" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

const UNDERLINES: Record<string, string[]> = {
  recto: ["M0 4 L100 4"],
  ondulado: ["M0 4 Q4 0 8 4 T16 4 T24 4 T32 4 T40 4 T48 4 T56 4 T64 4 T72 4 T80 4 T88 4 T96 4 T104 4"],
  doble: ["M0 2.5 L100 2.5", "M0 6 L100 6"],
  lapiz: ["M1 4.6 C20 2.6 40 5.6 62 3.6 S92 4.6 99 3", "M3 6.4 C25 5 48 6.8 70 5.6 S90 6.6 98 5.4"],
  garabato: ["M0 5 C5 -1 9 9 14 3 S22 8 27 2 S36 9 41 3 S50 8 55 2 S64 9 69 3 S78 8 83 2 S92 9 100 4"],
};

export function ParamTitle({ param: p, text, colors, titleFont, ink, size }: { param: TitleParam; text: string; colors: Colores; titleFont: string; ink: string; size: number }) {
  const c = colors;
  const overPhoto = ink === "#FFFFFF" && c.texto !== "#FFFFFF";
  const page = overPhoto ? "#000000" : c.fondo;
  const k = size / 22; // las medidas están pensadas para letra de 22 px
  const detail = c[p.detalle];
  const filled = p.caja === "solida" || p.caja === "banda" || p.caja === "etiqueta" || p.caja === "globo";
  const boxBg = filled ? detail : p.caja === "translucida" ? `color-mix(in srgb, ${detail} 22%, transparent)` : p.caja === "papel" ? c.fondo : "transparent";
  // Letra sobre una caja de color: primero las de su paleta; blanco o negro solo si ninguna se lee.
  const onBox = (bg: string) => [c.fondo, c.texto].find((x) => contrastRatio(x, bg) >= 4.5) ?? inkOn(bg);
  const wanted = c[p.color];
  const background = filled ? detail : p.caja === "papel" ? c.fondo : page;
  const text0 = filled ? onBox(detail) : contrastRatio(wanted, background) >= 3 ? wanted : ink;
  const seen = (color: string) => (contrastRatio(color, background) >= 2.2 ? color : text0);
  const accent = seen(detail);

  const texture = p.textura === "lapiz" ? "url(#pq-lapiz)" : p.textura === "tiza" ? "url(#pq-tiza)" : undefined;
  const pencilUsed = p.textura === "lapiz" || p.subrayado === "lapiz" || p.caja === "lapiz" || p.contorno === "lapiz" || p.sombra === "lapiz";
  const hollow = p.hueco || p.contorno === "grueso";
  const strokeW = p.contorno === "grueso" ? 2.4 * k : p.contorno === "lapiz" ? 0.9 * k : p.contorno === "fino" || p.hueco ? 1.2 * k : 0;

  const shadow =
    p.sombra === "suave" ? "0 2px 8px rgba(0,0,0,0.35)"
    : p.sombra === "dura" ? `${3 * k}px ${3 * k}px 0 ${accent}`
    : p.sombra === "doble" ? `${3 * k}px ${3 * k}px 0 ${accent}, ${6 * k}px ${6 * k}px 0 ${seen(c.principal)}`
    : p.sombra === "lapiz" ? `${1 * k}px ${1 * k}px 0 rgba(0,0,0,0.28), ${-0.6 * k}px ${0.8 * k}px 0 rgba(0,0,0,0.18)`
    : p.sombra === "brillo" ? `0 0 ${4 * k}px ${accent}, 0 0 ${12 * k}px ${accent}, 0 0 ${24 * k}px ${accent}`
    : overPhoto ? "0 2px 10px rgba(0,0,0,0.6)" : "none";

  const text1: CSSProperties = {
    // La letra del propio estilo (p. ej. manuscrita para «a lápiz»); si no trae una, la de su kit.
    fontFamily: fontStack(p.fuente ?? titleFont),
    fontSize: size,
    lineHeight: 1.12,
    fontWeight: p.peso,
    textTransform: p.mayusculas ? "uppercase" : "none",
    letterSpacing: `${p.tracking}em`,
    color: hollow ? "transparent" : text0,
    WebkitTextStroke: strokeW ? `${strokeW}px ${seen(c[p.color] === c.fondo ? c.principal : c[p.color])}` : undefined,
    textShadow: shadow,
    filter: texture,
    // Una palabra larga nunca se parte a la mitad.
    overflowWrap: "normal",
    wordBreak: "normal",
  };

  const box: CSSProperties = {
    position: "relative",
    display: "inline-block",
    maxWidth: "100%",
    textAlign: "center",
    transform: p.inclinacion ? `rotate(${p.inclinacion}deg)` : undefined,
    background: boxBg,
    padding: p.caja === "ninguna" ? "0 0 0.3em" : p.caja === "banda" ? "0.4em 12%" : "0.4em 0.6em",
    borderRadius: p.caja === "etiqueta" ? 14 * k : p.caja === "banda" || p.caja === "ninguna" || p.caja === "lapiz" ? 0 : p.caja === "globo" ? 22 * k : 8 * k,
    border: p.caja === "papel" ? `1px solid color-mix(in srgb, ${text0} 22%, transparent)` : undefined,
    boxShadow: p.caja === "papel" ? "0 2px 6px rgba(0,0,0,0.18)" : undefined,
    ...(p.caja === "banda" ? { width: "124%", marginLeft: "-12%", marginRight: "-12%" } : {}),
  };

  const underline: ReactNode =
    p.subrayado !== "ninguno" && p.subrayado !== "marcador" ? (
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden style={{ position: "absolute", left: "0.4em", right: "0.4em", bottom: "-0.05em", width: "calc(100% - 0.8em)", height: "0.34em", overflow: "visible", filter: p.subrayado === "lapiz" ? "url(#pq-lapiz)" : undefined }}>
        {UNDERLINES[p.subrayado]!.map((d) => (
          <path key={d} d={d} fill="none" stroke={accent} strokeWidth={2.2 * k} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={p.subrayado === "lapiz" ? 0.85 : 1} />
        ))}
      </svg>
    ) : null;

  const sketchBox: ReactNode =
    p.caja === "lapiz" ? (
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden style={{ position: "absolute", inset: "-0.1em", width: "calc(100% + 0.2em)", height: "calc(100% + 0.2em)", overflow: "visible", filter: "url(#pq-lapiz)" }}>
        <path d="M2 4 L97 2 L98 96 L3 98 Z" fill="none" stroke={text0} strokeWidth={1.7 * k} strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity={0.8} />
        <path d="M1 2 L99 4 L97 98 L4 96 Z" fill="none" stroke={text0} strokeWidth={1.1 * k} strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity={0.55} />
      </svg>
    ) : null;

  const tail: ReactNode =
    p.caja === "globo" ? <span style={{ position: "absolute", left: "20%", bottom: -11 * k, width: 0, height: 0, borderLeft: `${6 * k}px solid transparent`, borderRight: `${14 * k}px solid transparent`, borderTop: `${14 * k}px solid ${detail}` }} /> : null;

  const inner = p.subrayado === "marcador" ? <mark style={{ background: `linear-gradient(transparent 55%, color-mix(in srgb, ${accent} 70%, transparent) 55%)`, color: "inherit", padding: "0 0.1em" }}>{text}</mark> : text;

  return (
    <div style={{ width: "100%", textAlign: "center" }}>
      {(texture || pencilUsed) && <Filters />}
      <div style={box}>
        {sketchBox}
        <span style={{ ...text1, display: "block", position: "relative" }}>{inner}</span>
        {underline}
        {tail}
      </div>
    </div>
  );
}
