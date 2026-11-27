// "Lo que todavía nos falta saber" lo escribe la IA y a veces cuela términos internos (p. ej. "Kit visual (1B) pendiente"
// o "modo sin_contenido"). Esos renglones no le dicen nada a la persona: no se muestran.
const INTERNAL = /\b1B\b|\bskills?\b|\bJSON\b|kit visual\b.*\bpendiente|(?<![@\w.])[a-z]+_[a-z_]+/i;

export const visibleMissing = (items: string[]) => items.filter((i) => i.trim() && !INTERNAL.test(i));
