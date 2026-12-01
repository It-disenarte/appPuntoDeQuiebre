import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ButtonLink, Card, PageHeader } from "@/components/ui";
import { Steps } from "@/components/brujula/Steps";
import { requireCreatorAccess } from "@/lib/auth/gates";
import { getOverview } from "@/lib/brujula/service";
import { lookFromChoices } from "@/lib/kit/look";
import { manualPalettes, manualTitleStyles } from "@/lib/kit/mock";
import { stageUrl } from "@/lib/kit/stage";
import type { FontOption, PaletteOption, TitleOption } from "@/lib/kit/schemas";
import { MANUAL_FONT_LISTS, getHook, getKit, isOldTitleRound, kitStage, MAX_REFRESH, ROUND_TITLES } from "@/lib/kit/service";
import type { ElementOption } from "@/lib/kit/element-shapes";
import { ElementsForm, RoundForm, StartRound } from "./RoundForm";

export const metadata: Metadata = { title: "Kit visual" };

const INTRO: Record<number, string> = {
  1: "Mira tu portada de reel con dos paletas. Elige la que más se parezca a ti.",
  2: "Ahora afinamos la que elegiste: cuatro variantes que cambian solo el fondo o el acento.",
  3: "Tu frase escrita con cuatro pares de letras: una para titular y otra para leer.",
  4: "Así se vería tu título sobre un reel, con tus colores. Puedes elegir 1 o 2 estilos.",
  5: "Detalles dibujados para tu marca, según tu personalidad. Te sugerimos el color según tu paleta, pero puedes elegir el que quieras. Elige hasta 2, o ninguno.",
};

export default async function RondaPage({ params }: PageProps<"/mi-marca/kit/ronda/[n]">) {
  const n = Number((await params).n);
  if (!Number.isInteger(n) || n < 1 || n > 5) notFound();
  const { user } = await requireCreatorAccess();
  const [kit, overview, hook] = await Promise.all([getKit(user.id), getOverview(user.id), getHook(user.id)]);

  // No se puede saltar a una ronda cuyas anteriores no están elegidas.
  const stage = kitStage(kit);
  if (stage === "colores" || (typeof stage === "number" && n > stage)) redirect(stageUrl(stage));

  const chosen = (k: 1 | 2 | 3 | 4) => (kit.state[`r${k}` as "r1"]?.chosen ?? []) as unknown[];
  const look = lookFromChoices({
    palette: (chosen(2)[0] ?? chosen(1)[0]) as PaletteOption | undefined,
    fonts: chosen(3)[0] as FontOption | undefined,
    title: chosen(4)[0] as TitleOption | undefined,
    elementos: kit.state.elementos,
  });
  const saved = n <= 4 ? kit.state[`r${n}` as "r1"] : undefined;
  // Las rondas de títulos de antes se vuelven a armar con los estilos nuevos.
  const round = isOldTitleRound(n, saved) ? undefined : saved;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <Steps overview={overview} current="kit" />
      <PageHeader eyebrow={`Ronda ${n} de 5`} title={ROUND_TITLES[n]!} />
      <p className="text-fg-2">{INTRO[n]}</p>
      {kit.mock && <p className="rounded-lg bg-stage-conv-bg p-3 text-xs text-ink">Versión de prueba: opciones generadas con reglas, no con IA.</p>}

      {n <= 2 && (
        <div className="flex flex-col gap-4 glass-card rounded-lg border border-line p-5 shadow-card">
          <p className="text-xl font-semibold leading-snug text-ink">¿Ya tienes definidos los colores de tu marca personal?</p>
          <ButtonLink href="/mi-marca/kit/colores" size="lg" className="h-16! w-full text-xl!">
            Da clic aquí →
          </ButtonLink>
        </div>
      )}

      <Card className="flex flex-col gap-4">
        {n === 5 ? (
          (kit.state.r5?.tandas.length ?? 0) > 0 ? <ElementsForm look={look} initial={kit.state.elementos ?? []} tandas={kit.state.r5!.tandas as ElementOption[][]} saved={kit.state.elementos !== undefined} /> : <StartRound n={5} />
        ) : !round || round.tandas.length === 0 ? (
          <StartRound n={n} />
        ) : (
          <RoundForm
            n={n as 1 | 2 | 3 | 4}
            tandas={round.tandas as (PaletteOption | FontOption | TitleOption)[][]}
            look={look}
            hook={hook}
            refreshes={round.refreshes}
            maxRefresh={MAX_REFRESH}
            manual={{ presets: manualPalettes().map((p) => ({ id: p.id, nombre: p.nombre })), styles: manualTitleStyles().map((s) => ({ id: s.id, nombre: s.nombre })), titleFonts: MANUAL_FONT_LISTS.titulos as string[], textFonts: MANUAL_FONT_LISTS.texto }}
          />
        )}
      </Card>
      <Link href="/mi-marca/kit" className="self-start text-sm font-semibold text-accent-text underline underline-offset-4">
        Ver todas las rondas
      </Link>
    </div>
  );
}
