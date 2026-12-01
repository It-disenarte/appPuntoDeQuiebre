"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { hsvToHex, type Hsv } from "@/lib/kit/hsv";

const clamp = (n: number, max = 1) => Math.max(0, Math.min(max, n));
const HUES = "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)";
const thumb = "[&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-blanco [&::-webkit-slider-thumb]:bg-transparent [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_#0006] [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-blanco [&::-moz-range-thumb]:bg-transparent";

/** Tablero para elegir un color exacto: el cuadro da claridad e intensidad; la barra, el color. */
export function ColorBoard({ value, onChange }: { value: Hsv; onChange: (next: Hsv) => void }) {
  const hex = hsvToHex(value);

  function move(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    onChange({ h: value.h, s: clamp((e.clientX - r.left) / r.width), v: 1 - clamp((e.clientY - r.top) / r.height) });
  }

  function keys(e: KeyboardEvent) {
    const step: Record<string, [number, number]> = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] };
    const d = step[e.key];
    if (!d) return;
    e.preventDefault();
    onChange({ h: value.h, s: clamp(value.s + d[0]), v: clamp(value.v + d[1]) });
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        role="slider"
        tabIndex={0}
        aria-label="Tablero de color: claridad e intensidad"
        aria-valuenow={Math.round(value.s * 100)}
        aria-valuetext={hex}
        data-tablero=""
        onKeyDown={keys}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
        // touch-none: arrastrar dentro del cuadro no desplaza la pantalla.
        className="relative h-52 w-full cursor-crosshair touch-none select-none rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), hsl(${value.h} 100% 50%)` }}
      >
        <span aria-hidden className="pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-blanco shadow-[0_0_0_1px_#0006]" style={{ left: `${value.s * 100}%`, top: `${(1 - value.v) * 100}%`, background: hex }} />
      </div>
      <input
        type="range"
        min={0}
        max={359}
        value={Math.round(value.h) % 360}
        onChange={(e) => onChange({ ...value, h: Number(e.target.value) })}
        aria-label="Barra de color"
        className={`h-7 w-full cursor-pointer appearance-none rounded-full ${thumb}`}
        style={{ background: HUES }}
      />
    </div>
  );
}
