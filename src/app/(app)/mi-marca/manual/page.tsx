import { Icon } from "@/components/ui/Icon";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button, ButtonLink, Card, Chip, FormSuccess, PageHeader } from "@/components/ui";
import { ResetPhase } from "@/components/brujula/ResetPhase";
import { Steps } from "@/components/brujula/Steps";
import { requireCreatorAccess } from "@/lib/auth/gates";
import { formatDate } from "@/lib/billing/labels";
import { generateManualAction } from "@/lib/brujula/actions";
import { labelOf, FORMATS } from "@/lib/brujula/content";
import { visibleMissing } from "@/lib/brujula/missing";
import { getManual, getOverview, latestManualJob, MAX_ADJUSTMENTS } from "@/lib/brujula/service";
import { Poller } from "@/components/metrics/Poller";
import { GeneratingCard } from "@/components/brujula/GeneratingCard";
import { PendingOverlay } from "@/components/ui/LoadingOverlay";
import { MANUAL_SECTIONS, type BrujulaV2, type SectionId } from "@/lib/skills/schemas";
import { VoteForm } from "./VoteForm";

export const metadata: Metadata = { title: "Mi brújula" };

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-xs text-muted">{label}</dt>
    <dd className="text-sm text-ink">{children}</dd>
  </div>
);
const Pills = ({ items, tone = "azul" as const }: { items: string[]; tone?: "azul" | "neutral" }) => (
  <div className="flex flex-wrap gap-2">
    {items.map((x, i) => (
      <Chip key={`${x}-${i}`} tone={tone}>
        {x}
      </Chip>
    ))}
  </div>
);

function SectionBody({ id, m }: { id: SectionId; m: BrujulaV2 }) {
  switch (id) {
    case "nicho":
      return (
        <dl className="flex flex-col gap-3">
          <Row label="Nicho">
            <strong>{m.nicho.principal}</strong> · {m.nicho.enfoque}
          </Row>
          <Row label="Propuesta de valor">{m.propuesta_valor}</Row>
          <Row label="Frase de marca">“{m.frase_de_marca}”</Row>
        </dl>
      );
    case "publico":
      return (
        <dl className="flex flex-col gap-3">
          <Row label="Tu público">{m.publico.descripcion}</Row>
          <Row label="Edad">{m.publico.rango_edad}</Row>
          <Row label="Lo que les duele">
            <ul className="list-disc pl-5">{m.publico.dolores.map((x, i) => <li key={`${x}-${i}`}>{x}</li>)}</ul>
          </Row>
          <Row label="Lo que desean">
            <ul className="list-disc pl-5">{m.publico.deseos.map((x, i) => <li key={`${x}-${i}`}>{x}</li>)}</ul>
          </Row>
        </dl>
      );
    case "pilares":
      return (
        <ol className="flex flex-col gap-3">
          {m.pilares.map((p, i) => (
            <li key={p.nombre} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-nav-active-bg text-sm font-semibold text-nav-active-fg">{i + 1}</span>
              <div>
                <p className="font-semibold">
                  {p.nombre} <Chip>{p.categoria_dominante}</Chip>
                </p>
                <p className="text-sm text-muted">{p.descripcion}</p>
                <p className="mt-1 text-xs text-muted">Ideas: {p.ideas_de_tema.join(" · ")}</p>
              </div>
            </li>
          ))}
        </ol>
      );
    case "tono":
      return (
        <dl className="flex flex-col gap-3">
          <Row label="Tono">
            <Pills items={m.tono.adjetivos} />
            <span className="mt-2 block">{m.tono.descripcion}</span>
          </Row>
          <Row label="Palabras que sí usas">
            <Pills items={m.palabras_si} />
          </Row>
          <Row label="Palabras que evitas">
            <Pills items={m.palabras_no} tone="neutral" />
          </Row>
        </dl>
      );
    default:
      return (
        <dl className="flex flex-col gap-3">
          <Row label="Postura">{m.postura}</Row>
          {m.puente && <Row label="Puente">{m.puente}</Row>}
          <Row label="Visión">
            Hoy: {m.vision.hoy}
            <br />
            Después: {m.vision.despues}
          </Row>
          <Row label="Estilo de grabación">
            {labelOf(FORMATS, m.estilo_grabacion.formato_principal)} · {m.estilo_grabacion.descripcion}
          </Row>
        </dl>
      );
  }
}

export default async function ManualPage({ searchParams }: PageProps<"/mi-marca/manual">) {
  const { user } = await requireCreatorAccess();
  const params = await searchParams;
  const [manual, overview, job] = await Promise.all([getManual(user.id), getOverview(user.id), latestManualJob(user.id)]);
  const recent = Boolean(job?.recent);
  const generating = Boolean(recent && (job!.status === "pendiente" || job!.status === "corriendo"));
  // Un intento fallido solo se avisa si es posterior a la brújula que ya tiene.
  const failed = Boolean(recent && job!.status === "error" && (!manual || job!.createdAt > manual.generatedAt));
  if (generating) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <Poller everyMs={3000} />
        <Steps overview={overview} current="brujula" />
        <PageHeader eyebrow="Mi marca" title="Tu brújula" />
        <GeneratingCard since={job!.createdAt.getTime()} />
      </div>
    );
  }

  if (!manual) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <Steps overview={overview} current="brujula" />
        <PageHeader eyebrow="Mi marca" title="Tu brújula" />
        {params.limite && <p className="rounded-lg bg-stage-conv-bg p-4 text-sm">Ya generaste varias veces seguidas. Intenta de nuevo en una hora.</p>}
        {(params.error || failed) && <p role="alert" className="rounded-lg bg-tint-red-bg p-4 text-sm font-semibold text-danger">No pudimos armar tu brújula con la IA. Tus respuestas están guardadas: intenta de nuevo en un momento y, si sigue pasando, avísanos.</p>}
        {overview.story.ready ? (
          <Card className="flex flex-col gap-3">
            <p className="font-semibold">Todo listo para armar tu brújula</p>
            <p className="text-sm text-muted">Con lo que nos contaste armamos tu nicho, tu público, tus pilares y tu tono. Después los revisas sección por sección.</p>
            <form action={generateManualAction}>
              <PendingOverlay title="Empezando…" hint="Un momento." />
              <Button data-tour="generar-manual" type="submit" size="lg">
                Generar mi brújula
              </Button>
            </form>
          </Card>
        ) : (
          <Card>
            <p className="font-semibold">Primero cuéntanos tu historia</p>
            <p className="mt-1 text-sm text-muted">Tu brújula se arma con tus respuestas y tus elecciones rápidas.</p>
            <ButtonLink href={overview.next?.href ?? "/mi-marca/historia"} className="mt-4" size="sm">
              {overview.next?.text ?? "Ir a mi historia"}
            </ButtonLink>
          </Card>
        )}
      </div>
    );
  }

  const approved = manual.status === "aprobado";
  const missing = visibleMissing(manual.content.datos_faltantes);
  // Después de la brújula toca revisar la voz (ya viene generada) y de ahí seguir con el kit.
  const next = overview.next?.href === "/mi-marca/kit" && overview.hasVoiceProfile ? { href: "/mi-marca/voz", text: "Revisa tu voz" } : overview.next;
  // Va arriba y también al final, para no tener que regresar hasta el inicio.
  const nextStep = approved && next && (
    <div className="flex flex-col gap-2 glass-card rounded-lg border border-line p-4 shadow-card">
      <p className="text-sm font-semibold">Siguiente paso de tu alta</p>
      <ButtonLink href={next.href} size="lg" className="self-start">
        {next.text} →
      </ButtonLink>
    </div>
  );
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <Steps overview={overview} current="brujula" />
      <PageHeader
        eyebrow={`Generada el ${formatDate(manual.generatedAt)}`}
        title="Tu brújula de marca"
        action={
          approved ? (
            <ButtonLink href="/api/manual/pdf" prefetch={false} variant="dark" size="sm">
              <Icon name="download" className="size-4" aria-hidden /> PDF
            </ButtonLink>
          ) : undefined
        }
      />
      <FormSuccess message={approved ? "¡Tu brújula está aprobada! Ya puedes descargarla en PDF." : undefined} />
      {nextStep}
      {manual.mock && (
        <p className="rounded-lg bg-stage-conv-bg p-4 text-sm text-ink">
          <strong>Versión de prueba.</strong> Esta brújula la armó un generador de reglas, no la IA. Úsala para conocer cómo funciona el proceso; el contenido real llega cuando se conecte la IA.
        </p>
      )}
      {!approved && <p className="text-fg-2">Revisa cada sección y califícala. Cuando las {MANUAL_SECTIONS.length} tengan 👍, tu brújula queda lista.</p>}
      <p className="rounded-lg bg-nav-active-bg p-4 text-sm text-ink">{manual.content.mensaje_al_creador}</p>

      {MANUAL_SECTIONS.map((s) => {
        const v = manual.votes[s.id];
        const ok = v?.voto === "si";
        const used = v?.ajustes ?? 0;
        return (
          <Card key={s.id} id={s.id} data-tour="manual-seccion" className="flex flex-col gap-4 scroll-mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">{s.title}</h2>
              {ok ? <Chip tone="exito">Aprobada</Chip> : used > 0 ? <Chip tone="naranja">Ajustada · falta tu calificación</Chip> : <Chip>Por calificar</Chip>}
            </div>
            <SectionBody id={s.id} m={manual.content} />
            {!ok && <VoteForm section={s.id} adjustmentsLeft={MAX_ADJUSTMENTS - used} />}
          </Card>
        );
      })}

      {missing.length > 0 && (
        <Card>
          <h2 className="text-sm font-semibold">Lo que todavía nos falta saber</h2>
          <ul className="mt-2 list-disc pl-5 text-sm text-fg-2">{missing.map((d) => <li key={d}>{d}</li>)}</ul>
        </Card>
      )}

      {nextStep}

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link href="/mi-marca/voz" className="font-semibold text-accent-text underline underline-offset-4">
          Ver mi perfil de voz
        </Link>
        <form action={generateManualAction}>
          <PendingOverlay title="Empezando…" hint="Un momento." />
          <button type="submit" className="tap font-semibold text-muted underline underline-offset-4">
            Rehacer mi brújula
          </button>
        </form>
        <p className="w-full text-xs text-muted">Rehacerla también vuelve a armar tu perfil de voz: se pierden los cambios que le hayas hecho a mano.</p>
      </div>

      <ResetPhase
        phase="brujula"
        name="tu brújula"
        deletes="tu brújula (nicho, público, pilares y tono) y tu calificación de cada sección."
        alsoDeletes="Tu perfil de voz sale de ella, así que también se borra."
        keeps="tu historia, tu kit visual, tu horario, tu semana y tus videos. Después la vuelves a generar con un toque."
      />
    </div>
  );
}
