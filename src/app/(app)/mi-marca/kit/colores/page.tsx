import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { Steps } from "@/components/brujula/Steps";
import { requireCreatorAccess } from "@/lib/auth/gates";
import { getOverview } from "@/lib/brujula/service";
import { getKit } from "@/lib/kit/service";
import { ColorsForm } from "./ColorsForm";

export const metadata: Metadata = { title: "Tus colores" };

export default async function ColoresPage() {
  const { user } = await requireCreatorAccess();
  const [kit, overview] = await Promise.all([getKit(user.id), getOverview(user.id)]);
  const started = Boolean(kit.state.r1);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <Steps overview={overview} current="kit" />
      <PageHeader eyebrow="Antes de empezar" title="Tus colores" />
      <p className="text-fg-2">Si ya tienes colores de marca o algunos que te encantan, partimos de ahí para armar tus paletas.</p>
      {started && <p className="rounded-lg bg-stage-conv-bg p-3 text-sm text-ink">Al cambiar tus colores se vuelven a armar las rondas 1 y 2 (las paletas). Tus letras, títulos y elementos se conservan, salvo que subas un manual con tipografías o elementos: entonces esas rondas se rehacen con lo de tu manual.</p>}
      <ColorsForm />
      <Link href="/mi-marca/kit" className="self-start text-sm font-semibold text-accent-text underline underline-offset-4">
        Ver todas las rondas
      </Link>
    </div>
  );
}
