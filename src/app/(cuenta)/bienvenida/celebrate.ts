// Festejo del compromiso: confeti en un lienzo y una cornetita sintetizada (sin archivos ni librerías).

const COLORES = ["#ff6a08", "#1a1ae6", "#ffffff", "#ffc400", "#101014"];

/** Cornetita "ta-ta-ta-taaa". Debe llamarse dentro de un toque o clic, o el teléfono no deja sonar. */
export function sonarCorneta() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    void ctx.resume();
    const salida = ctx.createGain();
    salida.gain.value = 0.22;
    salida.connect(ctx.destination);
    // [frecuencia (Hz), inicio (s), duración (s)]: Sol, Do, Mi y un Sol largo.
    const notas = [
      [392, 0, 0.13],
      [523.25, 0.15, 0.13],
      [659.25, 0.3, 0.13],
      [783.99, 0.45, 0.7],
    ] as const;
    for (const [freq, inicio, dur] of notas) {
      const t = ctx.currentTime + 0.02 + inicio;
      const filtro = ctx.createBiquadFilter();
      filtro.type = "lowpass";
      filtro.frequency.setValueAtTime(freq * 2, t);
      filtro.frequency.linearRampToValueAtTime(freq * 6, t + 0.05); // el "brillo" que entra al soplar
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(1, t + 0.025);
      env.gain.setValueAtTime(0.8, t + dur - 0.06);
      env.gain.linearRampToValueAtTime(0, t + dur);
      filtro.connect(env).connect(salida);
      for (const desafine of [-6, 6]) {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = freq;
        osc.detune.value = desafine;
        osc.connect(filtro);
        osc.start(t);
        osc.stop(t + dur);
      }
    }
    setTimeout(() => void ctx.close().catch(() => undefined), 1800);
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
