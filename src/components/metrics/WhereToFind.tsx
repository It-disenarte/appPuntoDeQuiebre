import { Icon } from "@/components/ui/Icon";

const STEPS = [
  { icon: "phone", title: "Abre tu perfil en Instagram", text: "Toca tu foto de perfil. Si ves “Panel profesional”, tócalo. (Tu cuenta debe ser profesional o de creador de contenido.)" },
  { icon: "chart", title: "Entra a las estadísticas", text: "En el panel profesional toca “Ver todo” junto a Estadísticas (o “Insights”). Arriba elige el periodo: el mes que vas a reportar o “Últimos 30 días”." },
  { icon: "camera", title: "Captura la pantalla de resumen", text: "Debe verse el total de vistas y el porcentaje de seguidores contra gente que no te sigue." },
  { icon: "heart", title: "Captura las interacciones", text: "Entra a “Interacciones”: me gusta, comentarios, guardados y compartidos." },
  { icon: "users", title: "Captura tus seguidores", text: "Entra a “Seguidores”: cuántos tienes, cuántos ganaste y cuántos dejaron de seguirte. Si tienes 100 o más, también edades y ciudades." },
  { icon: "images", title: "Captura tu contenido top", text: "En “Contenido que compartiste” deja a la vista tus mejores publicaciones por vistas." },
] as const;

/** Guía paso a paso de dónde buscar las métricas en Instagram. */
export function WhereToFind() {
  return (
    <ol className="flex flex-col gap-3">
      {STEPS.map((s, i) => (
        <li key={s.title} className="flex gap-3 rounded-lg bg-hover p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-nav-active-bg text-nav-active-fg" aria-hidden>
            <Icon name={s.icon} size={19} />
          </span>
          <div>
            <p className="font-semibold">
              {i + 1}. {s.title}
            </p>
            <p className="text-sm text-muted">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
