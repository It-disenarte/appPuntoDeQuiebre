import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers } from "next/headers";
import { connection } from "next/server";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { KeyboardAssist } from "@/components/ui/KeyboardAssist";
import { THEME_BOOT } from "@/lib/theme";
import "./globals.css";

// Inter autoalojada (en equipos Apple se usa la letra del sistema).
const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  src: [
    { path: "../../public/fonts/inter/inter-latin-400-normal.woff2", weight: "400" },
    { path: "../../public/fonts/inter/inter-latin-500-normal.woff2", weight: "500" },
    { path: "../../public/fonts/inter/inter-latin-600-normal.woff2", weight: "600" },
    { path: "../../public/fonts/inter/inter-latin-700-normal.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: { default: "Punto de Quiebre", template: "%s · Punto de Quiebre" },
  description: "Tu marca personal, de “no sé qué grabar” a publicar con constancia y datos.",
  applicationName: "Punto de Quiebre",
  appleWebApp: { capable: true, title: "Punto de Quiebre", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Todas las páginas se renderizan por petición: es necesario para aplicar el nonce de la CSP
  // (src/proxy.ts) a los scripts de Next. La app es autenticada y dinámica de todos modos.
  await connection();
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    // suppressHydrationWarning: el guion del tema puede poner data-theme antes de que React tome la página.
    <html lang="es-MX" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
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
