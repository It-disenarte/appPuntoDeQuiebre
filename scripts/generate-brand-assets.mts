/**
 * Genera los íconos de la PWA (PNG), el de la pestaña y el de Apple a partir del avatar oficial
 * (public/marca/avatar_grafito.svg, del kit de diseño de la marca). No se redibuja el logo.
 *
 * Uso: npm run brand:assets
 */
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = join(import.meta.dirname, "..");
const avatar = join(root, "public", "marca", "avatar_grafito.svg");
const iconDir = join(root, "public", "icons");
mkdirSync(iconDir, { recursive: true });

const svg = readFileSync(avatar);
// El avatar ocupa cerca del 62 % del lienzo: cabe en la zona segura (80 %) de los íconos adaptables.
const jobs: Array<[number, string]> = [
  [192, join(iconDir, "icon-192.png")],
  [512, join(iconDir, "icon-512.png")],
  [192, join(iconDir, "maskable-192.png")],
  [512, join(iconDir, "maskable-512.png")],
  [180, join(root, "src", "app", "apple-icon.png")],
];
await Promise.all(jobs.map(([px, out]) => sharp(svg, { density: 300 }).resize(px, px).png().toFile(out)));
copyFileSync(avatar, join(root, "src", "app", "icon.svg"));

console.log(`Generados ${jobs.length} PNG y el favicon vectorial.`);
