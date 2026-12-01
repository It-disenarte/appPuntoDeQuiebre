"use client";

import { Icon } from "@/components/ui/Icon";
import { useCallback, useState, type PointerEvent } from "react";
import { Button, FormError } from "@/components/ui";
import { HEX, normHex } from "@/lib/kit/contrast";
import { hexToHsv, hsvToHex, type Hsv } from "@/lib/kit/hsv";
import { ColorBoard } from "./ColorBoard";

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };

const toHex = (r: number, g: number, b: number) => normHex(`#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`);

/**
 * Un color muy específico: elegido en el tablero, escrito, con cuentagotas de pantalla (computadora) o
 * tocándolo sobre una foto (logo, empaque…). La foto no se sube: se lee en el propio aparato.
 */
export function CustomColor({ full, onAdd }: { full: boolean; onAdd: (hex: string) => void }) {
  const [value, setText] = useState("#1A1AE6");
  // El tablero guarda su propia posición: con grises, el HEX solo no recuerda en qué color estaba la barra.
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv("#1A1AE6"));
  /** Un color escrito o tomado con el cuentagotas también mueve el tablero. */
  const setValue = (next: string) => {
    setText(next);
    if (HEX.test(next)) setHsv(hexToHsv(next));
  };
  const [photo, setPhoto] = useState<ImageBitmap | null>(null);
  const [error, setError] = useState<string>();
  const valid = HEX.test(value);
  const Dropper = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;

  const draw = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (!canvas || !photo) return;
      const scale = Math.min(1, 900 / photo.width);
      canvas.width = Math.round(photo.width * scale);
      canvas.height = Math.round(photo.height * scale);
      canvas.getContext("2d", { willReadFrequently: true })?.drawImage(photo, 0, 0, canvas.width, canvas.height);
    },
    [photo],
  );

  async function openPhoto(file: File | undefined) {
    if (!file) return;
    setError(undefined);
    try {
      setPhoto(await createImageBitmap(file));
    } catch {
      setError("No pude abrir esa imagen. Prueba con una foto JPG o PNG.");
    }
  }

  function pickFromPhoto(e: PointerEvent<HTMLCanvasElement>) {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) * canvas.width) / rect.width);
    const y = Math.floor(((e.clientY - rect.top) * canvas.height) / rect.height);
    const px = canvas.getContext("2d")?.getImageData(Math.max(0, Math.min(canvas.width - 1, x)), Math.max(0, Math.min(canvas.height - 1, y)), 1, 1).data;
    if (px) setValue(toHex(px[0]!, px[1]!, px[2]!));
  }

  async function pickFromScreen() {
    if (!Dropper) return;
    try {
      setValue(normHex((await new Dropper().open()).sRGBHex));
    } catch {
      // La persona canceló.
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg bg-hover p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Icon name="pipette" className="size-4" aria-hidden /> ¿Un color muy específico?
      </p>

      <ColorBoard
        value={hsv}
        onChange={(next) => {
          setHsv(next);
          setText(hsvToHex(next));
        }}
      />

      <div className="flex items-center gap-3">
        <span aria-hidden className="size-12 shrink-0 rounded-lg border border-line-input" style={{ background: valid ? value : "transparent" }} />
        <input
          aria-label="Código del color"
          value={value}
          onChange={(e) => setValue(e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`)}
          // Enter agrega el color en lugar de enviar todo el formulario.
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), valid && !full && onAdd(normHex(value)))}
          maxLength={7}
          spellCheck={false}
          className="h-12 min-w-0 flex-1 rounded-md border border-line-input bg-card px-4 font-mono text-base uppercase outline-none focus:border-muted focus:ring-1 focus:ring-muted"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {Dropper && (
          <Button type="button" variant="outline" size="sm" onClick={() => void pickFromScreen()}>
            Cuentagotas en pantalla
          </Button>
        )}
        <label className="tap inline-flex h-9 cursor-pointer items-center rounded-md border border-line-input bg-card px-4 text-sm font-semibold">
          Cuentagotas en una foto
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => (void openPhoto(e.target.files?.[0]), (e.target.value = ""))} />
        </label>
      </div>
      <FormError message={error} />

      {photo && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted">Toca la foto justo en el color que quieres.</p>
          <canvas ref={draw} onPointerDown={pickFromPhoto} className="max-h-80 max-w-full cursor-crosshair self-center rounded-lg border border-line-input" />
          <button type="button" onClick={() => setPhoto(null)} className="tap self-start text-sm font-semibold text-muted underline underline-offset-4">
            Quitar la foto
          </button>
        </div>
      )}

      <Button type="button" variant="dark" disabled={!valid || full} onClick={() => onAdd(normHex(value))} className="self-start">
        <span className="mr-2 inline-block size-4 rounded-full border border-blanco" style={{ background: valid ? value : "transparent" }} aria-hidden />
        Agregar este color
      </Button>
      {full && <p className="text-xs text-muted">Ya tienes el máximo de colores. Quita uno para agregar otro.</p>}
    </div>
  );
}
