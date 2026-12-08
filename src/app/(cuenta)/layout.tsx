import { Icon } from "@/components/ui/Icon";
import { ThemedLogo } from "@/components/brand/Logo";
import { ThemeSwitch } from "@/components/shell/ThemeSwitch";
import { logoutAction } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/dal";

/** Marco de las pantallas previas a la app: suscripción y compromiso. */
export default async function CuentaLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  return (
    <div className="min-h-dvh">
      <header className="glass-layer pt-safe sticky top-0 z-20 border-b">
        <div className="mx-auto flex h-topbar max-w-5xl items-center justify-between gap-4 px-4">
          <ThemedLogo className="h-auto w-36" />
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden truncate text-muted sm:inline">{user.name}</span>
            <ThemeSwitch />
            <form action={logoutAction}>
              <button type="submit" className="btn btn-ghost">
                <Icon name="logout" size={16} /> Salir
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="anim-page mx-auto w-full max-w-5xl px-4 py-6 lg:px-8 lg:py-10">{children}</main>
    </div>
  );
}
