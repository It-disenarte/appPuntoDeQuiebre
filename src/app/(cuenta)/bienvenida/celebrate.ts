// Festejo del compromiso: confeti en un lienzo y un sonido sintetizado (sin archivos ni librerías).

// Los colores de la guía de diseño (la paleta de la marca); el lienzo no puede leer las clases.
const COLORES = ["#1E9BD7", "#D85DB2", "#A43593", "#134E6F", "#6B2160"];

/** "Nivel superado": campanitas que suben y un acorde. Debe llamarse dentro de un toque o clic, o el teléfono no deja sonar. */
export function sonarNivelSuperado() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    void ctx.resume();
    const salida = ctx.createGain();
    salida.gain.value = 0.8;
    salida.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
    const t = ctx.currentTime + 0.03;
    const campana = (freq: number, inicio: number, dur: number, volumen: number, onda: OscillatorType = "triangle") => {
      const osc = ctx.createOscillator();
      osc.type = onda;
      osc.frequency.value = freq;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t + inicio);
      env.gain.linearRampToValueAtTime(volumen, t + inicio + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, t + inicio + dur);
      osc.connect(env).connect(salida);
      osc.start(t + inicio);
      osc.stop(t + inicio + dur + 0.02);
    };
    // Do, Mi, Sol, Do, Mi, Sol: la escalerita.
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => {
      campana(f, i * 0.08, 0.5, 0.35);
      campana(f * 2, i * 0.08, 0.25, 0.1, "sine"); // brillo
    });
    [1046.5, 1318.5, 1568].forEach((f) => campana(f, 0.55, 1.1, 0.18)); // acorde final
    setTimeout(() => void ctx.close().catch(() => undefined), 2000);
  } catch {
    // Sin sonido no se detiene nada.
  }
}

/** Lluvia de confeti sobre toda la pantalla. Se quita sola. No aparece si la persona pidió menos movimiento. */
export function lanzarConfeti(duracionMs = 3000) {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const lienzo = document.createElement("canvas");
  const c = lienzo.getContext("2d");
  if (!c) return;
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  lienzo.width = ancho * escala;
  lienzo.height = alto * escala;
  lienzo.setAttribute("aria-hidden", "true");
  lienzo.dataset.confeti = "";
  Object.assign(lienzo.style, { position: "fixed", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "100" });
  c.scale(escala, escala);
  document.body.appendChild(lienzo);

  // Dos cañones, uno en cada esquina de abajo.
  const piezas = Array.from({ length: 160 }, (_, i) => {
    const izq = i % 2 === 0;
    return {
      x: izq ? 0 : ancho,
      y: alto * 0.85,
      vx: (izq ? 1 : -1) * (1 + Math.random() * (ancho / 60)),
      vy: -(8 + Math.random() * (alto / 55)),
      giro: Math.random() * Math.PI,
      vGiro: (Math.random() - 0.5) * 0.35,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      color: COLORES[i % COLORES.length]!,
    };
  });

  const inicio = performance.now();
  let previo = inicio;
  const cuadro = (ahora: number) => {
    const paso = Math.min((ahora - previo) / 16.7, 3);
    previo = ahora;
    c.clearRect(0, 0, ancho, alto);
    c.globalAlpha = Math.max(0, Math.min(1, (duracionMs - (ahora - inicio)) / 600));
    for (const p of piezas) {
      p.vy += 0.35 * paso;
      p.vx *= 0.985 ** paso;
      p.vy *= 0.99 ** paso;
      p.x += p.vx * paso;
      p.y += p.vy * paso;
      p.giro += p.vGiro * paso;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.giro);
      c.fillStyle = p.color;
      c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.giro * 2)) + 1);
      c.restore();
    }
    if (ahora - inicio < duracionMs) requestAnimationFrame(cuadro);
    else lienzo.remove();
  };
  requestAnimationFrame(cuadro);
}
