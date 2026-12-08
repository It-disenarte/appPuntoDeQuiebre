import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers } from "next/headers";
import { connection } from "next/server";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { KeyboardAssist } from "@/components/ui/KeyboardAssist";
import { THEME_BOOT } from "@/lib/theme";
import "./globals.css";

// Fuentes de la marca, autoalojadas: Josefin Sans para títulos (siempre en mayúsculas) y Manrope para todo lo demás.
const manrope = localFont({
  variable: "--font-manrope",
  display: "swap",
  src: [
    { path: "../../public/fonts/marca/manrope-300.woff2", weight: "300" },
    { path: "../../public/fonts/marca/manrope-400.woff2", weight: "400" },
    { path: "../../public/fonts/marca/manrope-500.woff2", weight: "500" },
    { path: "../../public/fonts/marca/manrope-600.woff2", weight: "600" },
    { path: "../../public/fonts/marca/manrope-700.woff2", weight: "700" },
  ],
});
const josefin = localFont({
  variable: "--font-josefin",
  display: "swap",
  src: [
    { path: "../../public/fonts/marca/josefin-sans-600.woff2", weight: "600" },
    { path: "../../public/fonts/marca/josefin-sans-700.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: { default: "Creadores de la empresa Punto de Quiebre by Diseñarte México", template: "%s · Creadores Punto de Quiebre" },
  description: "Tu marca personal, de “no sé qué grabar” a publicar con constancia y datos.",
  applicationName: "Creadores Punto de Quiebre",
  appleWebApp: { capable: true, title: "Creadores", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0B0C",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Todas las páginas se renderizan por petición: es necesario para aplicar el nonce de la CSP
  // (src/proxy.ts) a los scripts de Next. La app es autenticada y dinámica de todos modos.
  await connection();
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    // suppressHydrationWarning: el guion del tema puede poner data-theme antes de que React tome la página.
    <html lang="es-MX" className={`${manrope.variable} ${josefin.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Aplica el tema guardado antes de pintar, para que no parpadee en claro. */}
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className="min-h-full">
        {children}
        <ServiceWorkerRegister />
        <KeyboardAssist />
      </body>
    </html>
  );
}
