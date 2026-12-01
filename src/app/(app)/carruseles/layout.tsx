import type { ReactNode } from "react";
import { KIT_EXTRA_FONTS_CSS, KIT_FONTS_CSS } from "@/lib/kit/fonts";

// Las tipografías del kit se sirven desde nuestro servidor (no desde Google) para que la vista previa y los PNG salgan iguales.
export default function CarruselesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <link rel="stylesheet" href={KIT_FONTS_CSS} precedence="default" />
      {/* Las que se bajaron de Google Fonts a pedido (por un manual de identidad), servidas por la propia app. */}
      <link rel="stylesheet" href={KIT_EXTRA_FONTS_CSS} precedence="default" />
      {children}
    </>
  );
}
