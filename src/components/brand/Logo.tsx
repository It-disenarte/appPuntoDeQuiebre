// Logo oficial de Punto de Quiebre (archivos de public/marca, tomados del kit de diseño). No se redibuja ni se deforma: solo se escala.
// Se dibujan las dos versiones y el CSS muestra la correcta según el tema: sobre blanco (esfera negra) en claro y sobre negro (esfera blanca) en oscuro.
// Tamaños mínimos del manual: horizontal 140 px de ancho, vertical 72 px, isotipo 24 px.
const FILES = {
  horizontal: { claro: "logo_sobre-blanco", oscuro: "logo_sobre-negro" },
  vertical: { claro: "logo-vertical_sobre-blanco", oscuro: "logo-vertical_sobre-negro" },
  isotipo: { claro: "isotipo_sobre-blanco", oscuro: "isotipo_sobre-negro" },
} as const;

type Props = {
  className?: string;
  title?: string;
  /** Superficie fija (el menú lateral es negro en los dos temas): usa siempre esa versión. */
  fixed?: "claro" | "oscuro";
};

function Brand({ variant, className = "", title = "Punto de Quiebre", fixed }: Props & { variant: keyof typeof FILES }) {
  const f = FILES[variant];
  const show = (tone: "claro" | "oscuro") => (fixed ? (fixed === tone ? "" : "hidden") : tone === "claro" ? "logo-claro" : "logo-oscuro");
  return (
    <>
      {(!fixed || fixed === "claro") && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/marca/${f.claro}.svg`} alt={title} className={`${show("claro")} ${className}`} />
      )}
      {(!fixed || fixed === "oscuro") && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/marca/${f.oscuro}.svg`} alt={title} className={`${show("oscuro")} ${className}`} />
      )}
    </>
  );
}

/** Logo horizontal (el principal), según el tema. */
export function ThemedLogo(props: Props) {
  return <Brand variant="horizontal" {...props} />;
}

/** Logo vertical, para espacios altos. */
export function ThemedLogoVertical(props: Props) {
  return <Brand variant="vertical" {...props} />;
}

/** Solo la esfera: ícono y sello. */
export function ThemedIsotipo(props: Props) {
  return <Brand variant="isotipo" {...props} />;
}
