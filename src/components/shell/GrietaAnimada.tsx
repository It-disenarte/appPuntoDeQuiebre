"use client";

import { useEffect, useId, useRef } from "react";

// Fondo animado de la pantalla de acceso: la GRIETA del logo de Punto de Quiebre se forma poco a poco desde la esquina superior derecha hasta abajo,
// con pausas, como una fractura que avanza por una superficie; cuando está completa se sella en reversa, la superficie vuelve a quedar lisa y empieza de nuevo.
// La forma es la del logo oficial, tal cual (mismos vértices, bordes rectos y el mismo degradado azul → rosa → frambuesa). Lo que se anima es cómo aparece:
//   · avanza a tirones, con pausas, y se sella por el mismo camino en reversa;
//   · la punta se afina hasta cerrarse.
// Plana, como en el logo: sin contorno, sin sombra y sin rayas alrededor. La grieta principal y su rama son UN SOLO objeto del mismo color.
// Decorativo: aria-hidden y sin eventos. Con «reducir movimiento» queda la grieta completa, quieta.

type V = [number, number];

// Los dos bordes de cada forma del logo (coordenadas del logo): un borde de arriba a abajo y el otro de vuelta.
const EDGE_A: V[] = [[140.0, -29.5], [145.9, -7.4], [146.2, 10.4], [140.8, 25.8], [140.7, 45.3], [131.7, 56.9], [128.2, 77.2], [117.7, 83.8], [104.5, 90.2], [95.6, 103.0], [85.1, 113.0], [70.7, 121.0], [64.5, 136.8], [49.0, 138.7], [30.0, 137.2], [12.8, 139.5], [-6.8, 141.1]];
const EDGE_B: V[] = [[-3.4, 143.7], [16.6, 142.7], [32.2, 141.2], [50.4, 143.6], [71.1, 141.2], [78.2, 125.4], [90.9, 120.0], [103.2, 109.6], [111.1, 99.0], [122.4, 95.3], [137.3, 86.1], [141.4, 66.4], [150.7, 56.6], [151.4, 38.0], [157.2, 27.0], [157.4, -0.5], [149.2, -31.6]];
const BRANCH_A: V[] = [[116.8, 88.6], [121.1, 103.8], [134.0, 111.5], [137.2, 123.5], [139.6, 140.7], [149.9, 150.8]];
const BRANCH_B: V[] = [[150.6, 150.1], [141.4, 139.9], [140.1, 123.0], [137.0, 108.8], [125.0, 100.7], [122.2, 86.8]];

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const f2 = (n: number) => Math.round(n * 100) / 100;
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// Cada vértice del eje con sus dos bordes y cuánto del recorrido (0 a 1) lleva recorrido.
type Row = { a: V; b: V; m: V; s: number };
function rows(A: V[], B: V[]): Row[] {
  const out = A.map((a, i): Row => { const b = B[B.length - 1 - i]!; return { a, b, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s: 0 }; });
  let acc = 0; const seg = out.map((r, i) => (i ? Math.hypot(r.m[0] - out[i - 1]!.m[0], r.m[1] - out[i - 1]!.m[1]) : 0)); const total = seg.reduce((x, y) => x + y, 0);
  out.forEach((r, i) => { acc += seg[i]!; r.s = acc / total; });
  return out;
}
const MAIN = rows(EDGE_A, EDGE_B);
const BRANCH = rows(BRANCH_A, BRANCH_B);
// La rama nace en la grieta principal: en cuánto de su recorrido (0 a 1) está su origen.
const BRANCH_FROM = (() => { let best = 0, bd = Infinity; MAIN.forEach((r) => { const d = Math.hypot(r.m[0] - BRANCH[0]!.m[0], r.m[1] - BRANCH[0]!.m[1]); if (d < bd) { bd = d; best = r.s; } }); return best; })();

// Dónde va la punta (sobre el eje) cuando se ha recorrido `s`.
function axisAt(rs: Row[], s: number): V {
  s = clamp01(s);
  for (let i = 1; i < rs.length; i++) if (s <= rs[i]!.s) return lerp(rs[i - 1]!.m, rs[i]!.m, (s - rs[i - 1]!.s) / ((rs[i]!.s - rs[i - 1]!.s) || 1));
  return rs[rs.length - 1]!.m;
}

// La forma hasta el avance `p`: los vértices del logo, sin tocar, salvo la punta, que se afina: cada vértice se abre desde el eje a lo largo de `tip`.
function shape(rs: Row[], p: number, tip: number): string {
  if (p <= 0) return "";
  const pe = p * (1 + tip); // al completarse (p = 1) hasta el último vértice queda abierto
  const reach = Math.min(1, pe);
  const L: V[] = [], R: V[] = [];
  for (const r of rs) {
    if (r.s > reach) break;
    const k = Math.pow(clamp01((pe - r.s) / tip), 0.8);
    L.push([r.m[0] + (r.a[0] - r.m[0]) * k, r.m[1] + (r.a[1] - r.m[1]) * k]);
    R.push([r.m[0] + (r.b[0] - r.m[0]) * k, r.m[1] + (r.b[1] - r.m[1]) * k]);
  }
  if (!L.length) return "";
  const end = axisAt(rs, reach);
  let d = `M${f2(L[0]![0])} ${f2(L[0]![1])}`;
  for (let i = 1; i < L.length; i++) d += `L${f2(L[i]![0])} ${f2(L[i]![1])}`;
  d += `L${f2(end[0])} ${f2(end[1])}`;
  for (let i = R.length - 1; i >= 0; i--) d += `L${f2(R[i]![0])} ${f2(R[i]![1])}`;
  return d + "Z";
}

// Avance de la grieta principal (0 a 1) según el tiempo de formación (0 a 1): avanza a tirones, se detiene un momento y sigue, como un material que cede.
const STEPS: [number, number][] = [[0, 0], [0.1, 0.1], [0.15, 0.1], [0.3, 0.3], [0.36, 0.3], [0.5, 0.5], [0.57, 0.5], [0.72, 0.78], [0.78, 0.78], [0.9, 0.93], [0.94, 0.93], [1, 1]];
const ease = (x: number) => 1 - Math.pow(1 - x, 2.2);
function mainAt(u: number) {
  for (let i = 1; i < STEPS.length; i++) {
    const [u1, p1] = STEPS[i]!, [u0, p0] = STEPS[i - 1]!;
    if (u <= u1) return p0 + (p1 - p0) * (p1 === p0 ? 0 : ease(clamp01((u - u0) / (u1 - u0))));
  }
  return 1;
}
// La rama sigue a la principal: empieza cuando ésta pasa por su origen y se abre en una tirada propia.
const BRANCH_U = (() => { for (let u = 0; u <= 1; u += 0.002) if (mainAt(u) >= BRANCH_FROM) return u; return 0.5; })();
const branchAt = (u: number) => ease(clamp01((u - BRANCH_U) / 0.3));

// Tiempos, en segundos: pausa inicial, formación, grieta completa, sellado (más rápido que la formación) y pausa con la superficie lisa.
const T = { idle: 1.2, form: 7.5, hold: 3, seal: 5, rest: 2 };
const LOOP = T.idle + T.form + T.hold + T.seal + T.rest;

function frame(t: number) {
  const s = t % LOOP;
  let u = 0;
  if (s >= T.idle && s < T.idle + T.form) u = (s - T.idle) / T.form;
  else if (s >= T.idle + T.form && s < T.idle + T.form + T.hold) u = 1;
  else if (s >= T.idle + T.form + T.hold && s < T.idle + T.form + T.hold + T.seal) u = 1 - (s - T.idle - T.form - T.hold) / T.seal; // en reversa, por el mismo camino
  return { main: mainAt(u), branch: branchAt(u) };
}

export function GrietaAnimada() {
  const id = useId().replace(/:/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const main = useRef<SVGPathElement>(null), branch = useRef<SVGPathElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // En pantallas anchas la grieta cabe entera a lo alto; en las altas (celular) llena la pantalla y se recorta por la izquierda.
    const fit = () => svg.current?.setAttribute("preserveAspectRatio", window.innerWidth / window.innerHeight >= 0.9 ? "xMaxYMid meet" : "xMaxYMid slice");
    fit();
    window.addEventListener("resize", fit);
    const put = (r: React.RefObject<SVGPathElement | null>, d: string) => { if (r.current) r.current.setAttribute("d", d); };
    const draw = (m: number, b: number) => {
      put(main, shape(MAIN, m, 0.075));
      put(branch, shape(BRANCH, b, 0.16));
    };
    if (reduce) { draw(1, 1); return () => window.removeEventListener("resize", fit); }
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => { const f = frame((now - start) / 1000); draw(f.main, f.branch); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", fit); };
  }, []);

  return (
    <svg ref={svg} aria-hidden viewBox="-4 -22 152 168" preserveAspectRatio="xMaxYMid meet" className="pointer-events-none fixed inset-0 -z-10 h-full w-full">
      <defs>
        {/* El degradado de la grieta del logo, tal cual: azul arriba, rosa en medio, frambuesa abajo. */}
        <linearGradient id={`g${id}`} gradientUnits="userSpaceOnUse" x1="194" y1="20" x2="28" y2="178">
          <stop offset="0" stopColor="#1E9BD7" /><stop offset=".5" stopColor="#D85DB2" /><stop offset="1" stopColor="#A43593" />
        </linearGradient>
      </defs>
      {/* La grieta: principal y rama, planas, con el degradado del logo */}
      <g>
        <path ref={main} fill={`url(#g${id})`} />
        <path ref={branch} fill={`url(#g${id})`} />
      </g>
    </svg>
  );
}
