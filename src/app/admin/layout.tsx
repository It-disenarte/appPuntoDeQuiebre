import Link from "next/link";
import { ThemedLogo } from "@/components/brand/Logo";
import { ThemeSwitch } from "@/components/shell/ThemeSwitch";
import { Icon } from "@/components/ui/Icon";
import { logoutAction } from "@/lib/auth/actions";
import { requireAdmin } from "@/lib/auth/dal";
import { errorSummary } from "@/lib/errors";
import { AdminNav } from "./AdminNav";

const sideLink = "flex h-10 w-full items-center gap-2.5 rounded-md px-3 text-[15px] font-medium text-fg-2 hover:bg-hover hover:text-ink";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();
  const errors = await errorSummary().catch(() => ({ open: 0, repeating: 0 }));
  return (
    <div className="min-h-dvh">
      {/* Menú lateral en computadora */}
      <aside className="sidebar-dark glass-layer fixed inset-y-0 left-0 z-30 hidden w-sidebar flex-col border-r px-3 pt-4 pb-3 lg:flex">
        <div className="px-1.5">
          <ThemedLogo fixed="oscuro" className="h-auto w-44" />
        </div>
        <p className="mt-4 px-3 text-[11px] font-medium tracking-[0.18em] text-muted uppercase">Administrador</p>
        <div className="mt-1 min-h-0 flex-1 overflow-y-auto">
          <AdminNav errors={errors} />
        </div>
        <div className="flex flex-col gap-1 border-t border-line pt-2">
          <Link href="/hoy" className={sideLink}>
            <Icon name="user" size={19} /> Ver como creador
          </Link>
          <form action={logoutAction}>
            <button type="submit" className={sideLink}>
              <Icon name="logout" size={19} /> Cerrar sesión
            </button>
          </form>
          <p className="truncate px-3 pt-1 text-xs text-muted">{admin.email}</p>
        </div>
      </aside>

      <div className="relative isolate overflow-x-clip lg:pl-sidebar">
        <span aria-hidden className="page-circle" />
        <header className="bar-dark-mobile glass-layer pt-safe sticky top-0 z-20 border-b">
          <div className="flex h-topbar items-center gap-2 px-4">
            <ThemedLogo fixed="oscuro" className="h-auto w-36 lg:hidden" />
            <p className="rotulo text-muted lg:hidden">Admin</p>
            <div className="ml-auto flex items-center gap-2">
              <ThemeSwitch />
              <Link href="/hoy" className="btn btn-ghost btn-sm lg:hidden">
                Creador
              </Link>
              <form action={logoutAction} className="lg:hidden">
                <button type="submit" className="btn btn-icon" aria-label="Cerrar sesión">
                  <Icon name="logout" />
                </button>
              </form>
            </div>
          </div>
          {/* En celular, las secciones se recorren de lado. */}
          <div className="px-3 pb-2 lg:hidden">
            <AdminNav errors={errors} horizontal />
          </div>
        </header>
        <main className="admin-main anim-page mx-auto w-full max-w-6xl p-5 select-text">{children}</main>
      </div>
    </div>
  );
}
