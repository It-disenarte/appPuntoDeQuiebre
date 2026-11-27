import { describe, expect, it } from "vitest";
import { visibleMissing } from "@/lib/brujula/missing";

describe("lo que todavía nos falta saber", () => {
  it("esconde los renglones con términos internos y deja las preguntas para la persona", () => {
    const preguntas = [
      "¿En qué plataforma haces lives y cada cuánto?",
      "¿Qué es 'Mentiras de marca personal' y cuándo planeas lanzarlo?",
      "Edad y ciudades de tu audiencia (se toman de tus estadísticas)",
      "¿Tu cuenta @mi_marca_bonita es la principal?",
    ];
    const internos = ["Kit visual (1B) pendiente: no se recibió, por lo que no hay referencia de colores ni tipografías", "Auditoría en modo sin_contenido: cuando tengas publicaciones, revisar qué temas ya te funcionan", "Falta kit_visual", "  "];
    expect(visibleMissing([...preguntas, ...internos])).toEqual(preguntas);
  });
});
