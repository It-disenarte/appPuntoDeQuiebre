import { describe, expect, it } from "vitest";
import { applyVoiceEdit, muletillasToText, voiceEditSchema, VOICE_LIST_FIELDS } from "@/lib/brujula/voice-edit";
import { perfilVozV1Output } from "@/lib/skills/schemas";

const profile = perfilVozV1Output.parse({
  skill_version: "v1",
  formalidad: 2,
  energia: "alta",
  ritmo: "rápido",
  estructura_tipica: ["gancho", "ejemplo"],
  palabras_frecuentes: ["bonito"],
  muletillas: [
    { texto: "o sea", uso: "para aclarar", extra: 1 },
    { texto: "va", uso: "" },
  ],
  frases_firma: ["Hazlo bonito"],
  como_aconseja: "con ejemplos",
  humor: "travieso",
  recursos: ["historias"],
  evitar: ["tecnicismos"],
  ejemplo: { generico: "a", en_su_voz: "b" },
  reglas_para_guiones: ["frases cortas"],
  preferencias_aprendidas: [{ cambia: "x", por: "y", motivo: "z" }],
});

const asForm = () => ({
  formalidad: String(profile.formalidad),
  energia: profile.energia,
  ritmo: profile.ritmo,
  como_aconseja: profile.como_aconseja,
  humor: profile.humor,
  ...Object.fromEntries(VOICE_LIST_FIELDS.map(([k]) => [k, profile[k].join("\n")])),
  muletillas: muletillasToText(profile.muletillas),
});

describe("editar el perfil de voz", () => {
  it("guardar sin cambiar nada deja el perfil igual", () => {
    expect(applyVoiceEdit(profile, voiceEditSchema.parse(asForm()))).toEqual(profile);
  });
  it("aplica los cambios, ignora renglones vacíos y conserva lo que no se edita", () => {
    const edit = voiceEditSchema.parse({ ...asForm(), formalidad: "4", frases_firma: "  Hazlo bonito \n\n Crea diario ", muletillas: "o sea: al cerrar\nfíjate" });
    const r = applyVoiceEdit(profile, edit);
    expect(r.formalidad).toBe(4);
    expect(r.frases_firma).toEqual(["Hazlo bonito", "Crea diario"]);
    expect(r.muletillas).toEqual([
      { texto: "o sea", uso: "al cerrar", extra: 1 },
      { texto: "fíjate", uso: "" },
    ]);
    expect(r.preferencias_aprendidas).toEqual(profile.preferencias_aprendidas);
    expect(r.ejemplo).toEqual(profile.ejemplo);
    expect(perfilVozV1Output.safeParse(r).success).toBe(true);
  });
  it("rechaza listas o textos desmedidos", () => {
    expect(voiceEditSchema.safeParse({ ...asForm(), recursos: Array(41).fill("a").join("\n") }).success).toBe(false);
    expect(voiceEditSchema.safeParse({ ...asForm(), humor: "a".repeat(1001) }).success).toBe(false);
    expect(voiceEditSchema.safeParse({ ...asForm(), formalidad: "9" }).success).toBe(false);
  });
});
