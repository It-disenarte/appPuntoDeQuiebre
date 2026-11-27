// Edición a mano del perfil de voz: los campos del formulario y cómo se vuelven a juntar con el perfil guardado.
// Las listas se escriben una por renglón; las muletillas como "palabra: cuándo la usas".
import { z } from "zod";
import type { PerfilVozV1 } from "@/lib/skills/schemas";

export const VOICE_TEXT_FIELDS = [
  ["energia", "Energía"],
  ["ritmo", "Ritmo"],
  ["como_aconseja", "Cómo aconsejas"],
  ["humor", "Humor"],
] as const;

export const VOICE_LIST_FIELDS = [
  ["estructura_tipica", "Cómo armas una idea"],
  ["palabras_frecuentes", "Palabras que más usas"],
  ["frases_firma", "Frases firma"],
  ["recursos", "Recursos que usas"],
  ["evitar", "Evitamos en tus guiones"],
  ["reglas_para_guiones", "Reglas para tus guiones"],
] as const;

// Topes holgados: el texto que ya armó la IA siempre debe poder guardarse sin cambios.
const text = z.string().trim().max(1000, "Uno de los textos es demasiado largo.");
const list = z
  .string()
  .max(8000, "Una de las listas es demasiado larga.")
  .transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean))
  .pipe(z.array(z.string().max(600, "Un renglón es demasiado largo.")).max(40, "Máximo 40 renglones por lista."));

export const voiceEditSchema = z.object({
  formalidad: z.coerce.number().int().min(1, "Elige la formalidad.").max(5),
  energia: text,
  ritmo: text,
  como_aconseja: text,
  humor: text,
  estructura_tipica: list,
  palabras_frecuentes: list,
  frases_firma: list,
  recursos: list,
  evitar: list,
  reglas_para_guiones: list,
  muletillas: list,
});
export type VoiceEdit = z.infer<typeof voiceEditSchema>;

export const muletillasToText = (m: PerfilVozV1["muletillas"]) => m.map((x) => (x.uso ? `${x.texto}: ${x.uso}` : x.texto)).join("\n");

/** Aplica lo editado sobre el perfil guardado. Lo que no está en el formulario (ejemplo, preferencias aprendidas…) se conserva. */
export function applyVoiceEdit(current: PerfilVozV1, edit: VoiceEdit): PerfilVozV1 {
  const muletillas = edit.muletillas.map((line) => {
    const cut = line.indexOf(":");
    const texto = (cut === -1 ? line : line.slice(0, cut)).trim();
    const uso = cut === -1 ? "" : line.slice(cut + 1).trim();
    return { ...current.muletillas.find((m) => m.texto === texto), texto, uso };
  });
  return { ...current, ...edit, muletillas: muletillas.filter((m) => m.texto) };
}
