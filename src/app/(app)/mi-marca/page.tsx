import { Icon } from "@/components/ui/Icon";
import { ResetToursButton } from "@/components/tour/ResetToursButton";
import type { Metadata } from "next";
import Link from "next/link";
import { Button, buttonClass, ButtonLink, Card, Chip } from "@/components/ui";
import { getCommunity, hasCommunity } from "@/lib/community";
import { portalAction } from "@/lib/account/actions";
import { logoutAction } from "@/lib/auth/actions";
import { requireCreatorAccess } from "@/lib/auth/gates";
import { subscriptionSummary } from "@/lib/billing/labels";
import { getManual, getOverview } from "@/lib/brujula/service";
import { PushToggle } from "@/components/notify/PushToggle";
import { endPauseAction, startPauseAction, toggleNotificationsAction } from "@/lib/notify/actions";
import { getSettings, isPaused } from "@/lib/notify/service";
import { env } from "@/lib/env";
import { PLANS } from "@/lib/plans";

export const metadata: Metadata = { title: "Mi marca" };

// Perfil optimizado y comunidad llegan en fases posteriores (3-4 y 10).
const SOON = [
  { title: "Perfil optimizado", sub: "Biografías y calificación de foto · Fase 4" },
  { title: "Comunidad", sub: "Sesión en vivo, Discord y WhatsApp · Fase 10" },
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export default async function MiMarcaPage() {
  const { user, access } = await requireCreatorAccess();
  const sub = access.subscription;
  const [overview, manual, community] = await Promise.all([getOverview(user.id), getManual(user.id), getCommunity()]);
  const m = manual?.content;
  const settings = await getSettings(user.id);
  const paused = isPaused(settings?.pauseUntil);
  const notificationsOn = settings?.notificationsEnabled ?? true;
  const vapid = env().VAPID_PUBLIC_KEY ?? null;
  const rows = [
    { href: "/mi-marca/historia", title: "Tu historia", sub: overview.story.ready ? "Completa · toca para editar" : `${overview.story.done} de ${overview.story.total} preguntas`, done: overview.story.ready },
    { href: "/mi-marca/manual", title: "Mi brújula", sub: overview.manualApproved ? "Aprobada" : overview.hasManual ? `${overview.sectionsApproved} de 5 secciones aprobadas` : "Se arma con tu historia", done: overview.manualApproved },
    { href: "/mi-marca/voz", title: "Perfil de voz", sub: overview.hasVoiceProfile ? (overview.manualMock ? "Versión de prueba" : "Listo · puedes editarlo") : "Se genera con tu historia", done: overview.manualApproved && overview.hasVoiceProfile },
    { href: "/mi-marca/kit", title: "Kit visual", sub: overview.kitApproved ? "Aprobado · toca para ver o rehacer" : "Colores, letras y estilo de títulos", done: overview.kitApproved },
    { href: "/mi-marca/horario", title: "Horario de grabación", sub: overview.scheduleAccepted ? "Aceptado · toca para editar" : overview.hasSchedule ? "Falta confirmar tu propuesta" : "Pocas preguntas", done: overview.scheduleAccepted },
  ];
  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center gap-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-nav-active-bg text-xl font-semibold text-nav-active-fg" aria-hidden>
          {initials(user.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display truncate text-3xl">{user.name}</h1>
          <p className="truncate text-sm text-muted">{user.email}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <section data-tour="plan" className="glass-card rounded-lg border border-line p-5 shadow-card">
            <p className="font-semibold">{sub ? `Plan ${PLANS[sub.plan].name}` : "Cuenta de administrador"}</p>
            <p className="mt-1 text-sm text-muted">{sub ? subscriptionSummary(access.state, sub, access.graceEndsAt) : "Vista previa sin suscripción."}</p>
            {sub && (
              <div className="mt-4 flex flex-wrap gap-2">
                <form action={portalAction}>
                  <Button type="submit" variant="accent" size="sm">
                    {sub.plan === "basico" ? "Cambiar a Pro o gestionar pago" : "Gestionar pago"}
                  </Button>
                </form>
                <ButtonLink href="/mi-marca/factura" variant="ghost" size="sm" className="text-ink hover:bg-hover">
                  Solicitar factura
                </ButtonLink>
              </div>
            )}
          </section>

          <Card data-tour="brujula">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted">Brújula de marca</p>
              {!m && <Chip>Pendiente</Chip>}
            </div>
            {m ? (
              <>
                <p className="mt-2 text-sm font-semibold">{m.nicho.principal}</p>
                <p className="mt-1 text-sm text-muted">“{m.frase_de_marca}”</p>
                <p className="mt-3 text-sm">Pilares: {m.pilares.map((p) => p.nombre).join(" · ")}</p>
                <Link href="/mi-marca/manual" className="mt-3 inline-block text-sm font-semibold text-accent-text underline underline-offset-4">
                  {overview.manualApproved ? "Ver mi brújula" : "Revisar mi brújula"}
                </Link>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm text-muted">Se arma con tu historia: nicho, público, pilares y tono.</p>
                <ButtonLink href={overview.next?.href ?? "/mi-marca/historia"} size="sm" className="mt-3">
                  {overview.next?.text ?? "Empezar mi historia"}
                </ButtonLink>
              </>
            )}
          </Card>
          {hasCommunity(community) && (
            <Card className="flex flex-col gap-2">
              <p className="font-semibold">Comunidad</p>
              <p className="text-sm text-muted">Conoce a otros creadores, resuelve dudas y participa en las sesiones.</p>
              {community.live && <p className="text-xs text-muted">Sesión en vivo{community.liveNote ? `: ${community.liveNote}` : ""}</p>}
              <div className="flex flex-wrap gap-2">
                {community.live && (
                  <a href={community.live} target="_blank" rel="noopener noreferrer" className={buttonClass("outline", "sm")}>
                    Sesión en vivo
                  </a>
                )}
                {community.discord && (
                  <a href={community.discord} target="_blank" rel="noopener noreferrer" className={buttonClass("outline", "sm")}>
                    Discord
                  </a>
                )}
                {community.whatsapp && (
                  <a href={community.whatsapp} target="_blank" rel="noopener noreferrer" className={buttonClass("outline", "sm")}>
                    WhatsApp
                  </a>
                )}
              </div>
            </Card>
          )}
          <Card className="flex flex-col gap-2">
            <p className="font-semibold">Tendencias</p>
            <p className="text-sm text-muted">Ideas listas para grabar con lo que está de moda, con fecha límite.</p>
            <ButtonLink data-tour="atajos" href="/tendencias" size="sm" variant="outline" className="self-start">
              Ver tendencias
            </ButtonLink>
          </Card>
          <Card className="flex flex-col gap-2">
            <p className="font-semibold">Directos</p>
            <p className="text-sm text-muted">Temas, guías y momentos para clip si haces (o quieres hacer) transmisiones en vivo.</p>
            <ButtonLink href="/directos" size="sm" variant="outline" className="self-start">
              Ver mis directos
            </ButtonLink>
          </Card>
          <Card className="flex flex-col gap-2">
            <p className="font-semibold">Mi Instagram</p>
            <p className="text-sm text-muted">Conecta tu cuenta con el acceso oficial de Instagram (solo lectura) para ver tu progreso sin capturas.</p>
            <ButtonLink href="/mi-marca/instagram" size="sm" variant="outline" className="self-start">
              Conectar o ver mi Instagram
            </ButtonLink>
          </Card>
          <Card className="flex flex-col gap-2">
            <p className="font-semibold">Perfil de Instagram</p>
            <p className="text-sm text-muted">Nombre, biografía, destacadas con portadas y calificación de tu foto, listos para copiar.</p>
            <ButtonLink href="/mi-marca/perfil" size="sm" variant="outline" className="self-start">
              Optimizar mi perfil
            </ButtonLink>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
        <Card data-tour="avisos" className="flex flex-col gap-3">
          <p className="font-semibold">Avisos</p>
          <p className="text-sm text-muted">Te recordamos tus sesiones de grabación, tus publicaciones y tus métricas del mes.</p>
          {notificationsOn ? <PushToggle publicKey={vapid} /> : <p className="text-sm text-muted">Tienes los avisos apagados.</p>}
          <form action={toggleNotificationsAction}>
            <input type="hidden" name="enabled" value={notificationsOn ? "0" : "1"} />
            <button type="submit" className="tap text-sm font-semibold text-muted underline underline-offset-4">
              {notificationsOn ? "Apagar todos los avisos" : "Volver a encender los avisos"}
            </button>
          </form>
        </Card>
        <Card className="flex flex-col gap-3">
          <p className="font-semibold">Modo pausa</p>
          {paused ? (
            <>
              <p className="text-sm text-fg-2">Tu racha está congelada y no te mandamos avisos hasta el <strong>{settings!.pauseUntil}</strong>.</p>
              <form action={endPauseAction}>
                <Button type="submit" size="sm">
                  Volver ahora
                </Button>
              </form>
            </>
          ) : (
            <>
              <p className="text-sm text-muted">¿Semana difícil? Congela tu racha hasta una semana, sin culpas.</p>
              <form action={startPauseAction} className="flex flex-wrap items-end gap-2">
                <label className="flex flex-col gap-1 text-sm font-semibold">
                  Por cuántos días
                  <select name="dias" defaultValue="3" className="h-11 rounded-md border border-line-input bg-card px-3 font-normal">
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "día" : "días"}
                      </option>
                    ))}
                  </select>
                </label>
                <Button type="submit" variant="outline" size="sm">
                  Pausar
                </Button>
              </form>
            </>
          )}
        </Card>
        <Card data-tour="lista" className="p-0">
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.title}>
                <Link href={r.href} className="flex items-center gap-3 px-5 py-4 hover:bg-hover">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{r.title}</p>
                    <p className="truncate text-xs text-muted">{r.sub}</p>
                  </div>
                  {r.done && <Chip tone="exito">Listo</Chip>}
                  <Icon name="chevronRight" className="size-4 text-fg-faint" aria-hidden />
                </Link>
              </li>
            ))}
            {SOON.map((r) => (
              <li key={r.title} className="flex items-center gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-muted">{r.title}</p>
                  <p className="truncate text-xs text-muted">{r.sub}</p>
                </div>
                <Chip>Pronto</Chip>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="flex flex-col gap-2">
          <p className="font-semibold">Guía de la app</p>
          <p className="text-sm text-muted">Te vuelvo a mostrar, paso a paso, qué hace cada sección.</p>
          <ResetToursButton />
        </Card>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-3 lg:hidden">
        {user.role === "admin" && (
          <ButtonLink href="/admin" variant="outline">
            Panel de administrador
          </ButtonLink>
        )}
        <Link href="/cambiar-contrasena" className="inline-flex h-11 items-center px-2 text-sm font-semibold text-fg-2 underline underline-offset-4">
          Cambiar contraseña
        </Link>
        <form action={logoutAction}>
          <Button variant="ghost" type="submit">
            <Icon name="logout" className="size-4" aria-hidden /> Cerrar sesión
          </Button>
        </form>
      </div>
    </div>
  );
}
