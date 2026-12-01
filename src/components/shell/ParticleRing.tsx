/* eslint-disable @typescript-eslint/no-explicit-any -- copiado del kit de diseño; WebGPU aún no tiene tipos aquí. */
"use client";

import { useEffect, useRef } from "react";

// Fondo animado de la pantalla de inicio: una nube de partículas de colores que gira en un anillo inclinado detrás de la tarjeta.
// Mueve el cursor (o el dedo) para cambiar la velocidad y la inclinación; mantener presionado (fuera de campos y botones) la aprieta.
// Se dibuja con WebGPU (Chrome, Edge y navegadores recientes) y, si no hay, con Canvas 2D (menos partículas). Sin dependencias externas.
// Decorativo: aria-hidden y sin eventos propios. Respeta «reducir movimiento» (gira muy despacio y no reacciona al cursor).

const WGSL = /* wgsl */ `
struct Globals { time: f32, intensity: f32, resolution: vec2f, tilt: f32, spread: f32, light: f32, pad: f32 }
struct Params { size: f32, width: f32, opacity: f32, seed: f32 }
@group(0) @binding(0) var<uniform> globals: Globals;
@group(0) @binding(1) var<uniform> params: Params;

fn palette(t: f32) -> vec3f {
  let phase = vec3f(0.08, 0.42, 0.76);
  return 0.5 + 0.5 * cos(6.283185 * (t + phase));
}
fn hash11(value: f32) -> f32 { return fract(sin(value * 12.9898) * 43758.5453); }
fn centeredRandom(id: f32, offset: f32) -> f32 {
  return (hash11(id + offset) + hash11(id + offset + 19.19) + hash11(id + offset + 41.73) - 1.5) / 1.5;
}

struct VertexOut {
  @builtin(position) position: vec4f,
  @location(0) local: vec2f,
  @location(1) colour: vec3f,
  @location(2) alpha: f32,
}

@vertex
fn vs_main(@builtin(vertex_index) vertexIndex: u32, @builtin(instance_index) instanceIndex: u32) -> VertexOut {
  let corners = array<vec2f, 6>(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0), vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0));
  let id = f32(instanceIndex) + params.seed;
  let seed = hash11(id + 1.0);
  let speed = 0.24 + hash11(id + 2.0) * 0.18;
  let phase = seed * 6.283185 + globals.time * speed;
  let radialOffset = centeredRandom(id, 3.0);
  let axialOffset = centeredRandom(id, 7.0);
  let tiltOffset = centeredRandom(id, 11.0);
  let rotationOffset = centeredRandom(id, 15.0);
  let aspect = globals.resolution.x / globals.resolution.y;
  // En pantallas angostas el anillo se reduce para que no se salga de los lados.
  let fit = min(1.0, aspect * 1.15);
  let radius = (0.72 + radialOffset * 0.16 * params.width * globals.spread) * fit;
  let axial = axialOffset * 0.2 * params.width * globals.spread * fit;
  let angle = phase + centeredRandom(id, 17.0) * 0.04;
  let tilt = globals.tilt + tiltOffset * 0.18;
  let cylinder = vec3f(cos(angle) * radius, sin(angle) * radius, axial);
  let tilted = vec3f(cylinder.x, cylinder.y * cos(tilt) + cylinder.z * sin(tilt), -cylinder.y * sin(tilt) + cylinder.z * cos(tilt));
  let rotation = -0.24 + rotationOffset * 0.16;
  let rotated = vec2f(tilted.x * cos(rotation) - tilted.y * sin(rotation), tilted.x * sin(rotation) + tilted.y * cos(rotation));
  let near = clamp(0.5 + tilted.z * 0.68, 0.0, 1.0);
  let perspective = 1.0 / (1.0 - tilted.z * 0.48);
  let center = vec2f(0.0, 0.0);
  let particleCenter = vec2f(rotated.x / aspect, rotated.y) * perspective + center;
  let depthScale = mix(0.65, 1.9, near);
  let viewportScale = clamp(min(globals.resolution.x, globals.resolution.y) / 700.0, 0.8, 2.75);
  let size = (0.6 + hash11(id + 5.0) * 0.8) * params.size * depthScale * viewportScale;
  let corner = corners[vertexIndex];
  let pixelSize = vec2f(2.0 / globals.resolution.x, 2.0 / globals.resolution.y);

  var out: VertexOut;
  out.position = vec4f(particleCenter + corner * pixelSize * size, 0.0, 1.0);
  out.local = corner;
  out.colour = palette(phase / 6.283185 + seed * 0.08 + globals.time * 0.012);
  out.alpha = params.opacity * mix(0.38, 1.0, near) * globals.intensity;
  return out;
}

@fragment
fn fs_main(@location(0) local: vec2f, @location(1) colour: vec3f, @location(2) alpha: f32) -> @location(0) vec4f {
  let distance = length(local);
  if (distance > 1.0) { discard; }
  let point = 1.0 - smoothstep(0.35, 1.0, distance);
  let redDominance = smoothstep(0.05, 0.55, colour.r - max(colour.g, colour.b));
  let l = globals.light;
  // Oscuro: se suma luz (brillante). Claro: se mezcla con el fondo y los colores son más profundos para que se vean sobre blanco.
  let brightness = mix(1.16 + redDominance * 0.52, 0.74, l);
  let base = colour * brightness + vec3f(redDominance * 0.12, 0.0, 0.0) * (1.0 - l);
  let a = alpha * mix(1.0, 1.9, l);
  return vec4f(base * point * a, point * a);
}
`;

const fract = (x: number) => x - Math.floor(x);
const hash = (v: number) => fract(Math.sin(v * 12.9898) * 43758.5453);
const centered = (id: number, o: number) => (hash(id + o) + hash(id + o + 19.19) + hash(id + o + 41.73) - 1.5) / 1.5;
const palette = (t: number): [number, number, number] => [0, 1, 2].map((i) => 0.5 + 0.5 * Math.cos(6.283185 * (t + [0.08, 0.42, 0.76][i]!))) as [number, number, number];

export function ParticleRing() {
  const gpuCanvas = useRef<HTMLCanvasElement>(null);
  const flatCanvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 700;
    let stop = false;
    let raf = 0;
    const cleanups: (() => void)[] = [];

    // Estado animado: se acerca suavemente al objetivo (como un resorte amortiguado).
    const st = { speed: reduce ? 0.3 : 1, tilt: 0.88, spread: 1, speedTo: reduce ? 0.3 : 1, tiltTo: 0.88, spreadTo: 1 };
    const isLight = () => document.documentElement.dataset.theme !== "dark";

    if (!reduce) {
      const move = (e: PointerEvent) => { st.speedTo = 0.35 + (e.clientX / window.innerWidth) * 1.65; st.tiltTo = 0.35 + (e.clientY / window.innerHeight) * 1.05; };
      const down = (e: PointerEvent) => { if ((e.target as HTMLElement | null)?.closest?.("input,button,a,select,textarea,label")) return; st.spreadTo = 0.18; };
      const up = () => { st.spreadTo = 1; };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerdown", down);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
      cleanups.push(() => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); });
    }
    const ease = (dt: number) => {
      const k = 1 - Math.exp(-dt * 4), ks = 1 - Math.exp(-dt * 9);
      st.speed += (st.speedTo - st.speed) * k; st.tilt += (st.tiltTo - st.tilt) * k; st.spread += (st.spreadTo - st.spread) * ks;
    };
    const fit = (c: HTMLCanvasElement) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(c.clientWidth * dpr)), h = Math.max(1, Math.round(c.clientHeight * dpr));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      return [w, h] as const;
    };
    const show = (c: HTMLCanvasElement) => { c.style.opacity = "1"; };

    // ---------- WebGPU ----------
    async function startGpu(c: HTMLCanvasElement) {
      const gpu = (navigator as any).gpu;
      if (!gpu) return false;
      const adapter = await gpu.requestAdapter();
      const device = await adapter?.requestDevice();
      const ctx = device && c.getContext("webgpu");
      if (!device || !ctx) return false;
      if (stop) { try { device.destroy(); } catch { /* ya liberado */ } return true; } // la pantalla se cerró mientras se preparaba
      const format = gpu.getPreferredCanvasFormat();
      ctx.configure({ device, format, alphaMode: "premultiplied" });
      const shader = device.createShaderModule({ code: WGSL });
      const bgl = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: 3, buffer: { type: "uniform" } }, { binding: 1, visibility: 3, buffer: { type: "uniform" } }] });
      const layout = device.createPipelineLayout({ bindGroupLayouts: [bgl] });
      const blendOf = (dst: string) => ({ color: { srcFactor: "one", dstFactor: dst, operation: "add" }, alpha: { srcFactor: "one", dstFactor: dst, operation: "add" } });
      const pipeline = (dst: string) => device.createRenderPipeline({
        layout, vertex: { module: shader, entryPoint: "vs_main" }, fragment: { module: shader, entryPoint: "fs_main", targets: [{ format, blend: blendOf(dst) }] }, primitive: { topology: "triangle-list" },
      });
      const additive = pipeline("one");                 // tema oscuro: suma de luz
      const over = pipeline("one-minus-src-alpha");     // tema claro: mezcla normal
      const usage = 0x40 | 0x8; // UNIFORM | COPY_DST
      const globalsBuf = device.createBuffer({ size: 32, usage });
      const mkParams = (v: number[]) => { const b = device.createBuffer({ size: 16, usage }); device.queue.writeBuffer(b, 0, new Float32Array(v)); return b; };
      const dust = { n: small ? 1100 : 2500, buf: mkParams([1.3, 1.5, 0.12, 20000]) };
      const core = { n: small ? 3800 : 9000, buf: mkParams([1, 1, 1, 0]) };
      const group = (p: { buf: unknown }) => device.createBindGroup({ layout: bgl, entries: [{ binding: 0, resource: { buffer: globalsBuf } }, { binding: 1, resource: { buffer: p.buf } }] });
      const groups = [dust, core].map((p) => ({ p, g: group(p) }));
      device.lost.then(() => { if (!stop) { c.style.display = "none"; startFlat(flatCanvas.current!); } });

      let last = performance.now(), elapsed = 0, age = 0;
      const tick = (now: number) => {
        if (stop) return;
        const dt = Math.min(now - last, 40) / 1000; last = now; age += dt; ease(dt);
        elapsed += dt * st.speed;
        const [w, h] = fit(c);
        const intensity = 0.75 + 0.25 * Math.min(1, age / 1.8);
        device.queue.writeBuffer(globalsBuf, 0, new Float32Array([elapsed, intensity, w, h, st.tilt, st.spread, isLight() ? 1 : 0, 0]));
        const enc = device.createCommandEncoder();
        const pass = enc.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(), clearValue: { r: 0, g: 0, b: 0, a: 0 }, loadOp: "clear", storeOp: "store" }] });
        pass.setPipeline(isLight() ? over : additive);
        for (const { p, g } of groups) { pass.setBindGroup(0, g); pass.draw(6, p.n); }
        pass.end();
        device.queue.submit([enc.finish()]);
        if (age < 0.2) show(c);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      cleanups.push(() => { cancelAnimationFrame(raf); try { device.destroy(); } catch { /* ya liberado */ } });
      return true;
    }

    // ---------- Canvas 2D (respaldo) ----------
    function startFlat(c: HTMLCanvasElement) {
      c.style.display = "block";
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const N = small ? 900 : 2200;
      let last = performance.now(), elapsed = 0, age = 0;
      const tick = (now: number) => {
        if (stop) return;
        const dt = Math.min(now - last, 40) / 1000; last = now; age += dt; ease(dt);
        elapsed += dt * st.speed;
        const [w, h] = fit(c);
        const light = isLight();
        const aspect = w / h, fitK = Math.min(1, aspect * 1.15), vs = Math.min(2.75, Math.max(0.8, Math.min(w, h) / 700));
        const intensity = 0.75 + 0.25 * Math.min(1, age / 1.8);
        ctx.clearRect(0, 0, w, h);
        ctx.globalCompositeOperation = light ? "source-over" : "lighter";
        for (let i = 0; i < N; i++) {
          const id = i * 4.1 + 1;
          const seed = hash(id + 1), speed = 0.24 + hash(id + 2) * 0.18, phase = seed * 6.283185 + elapsed * speed;
          const radius = (0.72 + centered(id, 3) * 0.16 * 1.25 * st.spread) * fitK, axial = centered(id, 7) * 0.2 * 1.25 * st.spread * fitK;
          const angle = phase + centered(id, 17) * 0.04, tilt = st.tilt + centered(id, 11) * 0.18;
          const cx = Math.cos(angle) * radius, cy = Math.sin(angle) * radius;
          const ty = cy * Math.cos(tilt) + axial * Math.sin(tilt), tz = -cy * Math.sin(tilt) + axial * Math.cos(tilt);
          const rot = -0.24 + centered(id, 15) * 0.16;
          const rx = cx * Math.cos(rot) - ty * Math.sin(rot), ry = cx * Math.sin(rot) + ty * Math.cos(rot);
          const near = Math.min(1, Math.max(0, 0.5 + tz * 0.68)), persp = 1 / (1 - tz * 0.48);
          const x = ((rx / aspect) * persp * 0.5 + 0.5) * w, y = (1 - (ry * persp * 0.5 + 0.5)) * h;
          const size = (0.6 + hash(id + 5) * 0.8) * (0.65 + 1.25 * near) * vs * 1.15;
          const [r, g, b] = palette(phase / 6.283185 + seed * 0.08 + elapsed * 0.012).map((v) => Math.round(255 * Math.min(1, v * (light ? 0.78 : 1.16)))) as [number, number, number];
          ctx.fillStyle = `rgba(${r},${g},${b},${((light ? 0.7 : 0.55) * (0.38 + 0.62 * near) * intensity).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(x, y, size, 0, 6.2832); ctx.fill();
        }
        if (age < 0.2) show(c);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      cleanups.push(() => cancelAnimationFrame(raf));
    }

    startGpu(gpuCanvas.current!)
      .then((ok) => { if (!ok && !stop) { gpuCanvas.current!.style.display = "none"; startFlat(flatCanvas.current!); } })
      .catch(() => { if (!stop) { gpuCanvas.current!.style.display = "none"; startFlat(flatCanvas.current!); } });

    return () => { stop = true; cancelAnimationFrame(raf); cleanups.forEach((f) => f()); };
  }, []);

  const cls = "pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-0 transition-opacity duration-1000";
  return (
    <>
      <canvas ref={gpuCanvas} aria-hidden className={cls} />
      <canvas ref={flatCanvas} aria-hidden className={cls} style={{ display: "none" }} />
    </>
  );
}
