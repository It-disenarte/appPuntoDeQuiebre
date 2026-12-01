import type { Metadata } from "next";
import Link from "next/link";
import { AuthFrame } from "@/components/shell/AuthFrame";
import { requireUser, homeFor } from "@/lib/auth/dal";
import { ChangePasswordForm } from "./ChangePasswordForm";

export const metadata: Metadata = { title: "Cambiar contraseña" };

export default async function CambiarContrasenaPage() {
  const user = await requireUser({ allowPasswordChange: true });
  return (
    <AuthFrame
      title={user.mustChangePassword ? "Crea tu contraseña" : "Cambiar contraseña"}
      subtitle={user.mustChangePassword ? "Entraste con una contraseña temporal. Crea una nueva para continuar." : "Al cambiarla se cerrará tu sesión en los demás dispositivos."}
    >
      <ChangePasswordForm />
      {!user.mustChangePassword && (
        <Link href={homeFor(user)} className="btn btn-ghost mt-3 w-full">
          Cancelar
        </Link>
      )}
    </AuthFrame>
  );
}
