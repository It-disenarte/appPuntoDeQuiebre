// Iconos de la línea de diseño (copiados del kit). Trazo redondeado de 1.7 en cuadrícula de 24; heredan el color del texto.
import type { ReactNode } from "react";

const P: Record<string, ReactNode> = {
  home: <><path d="M3.5 11.5 12 4l8.5 7.5" /><path d="M5.5 10v9.5a.5.5 0 0 0 .5.5h12a.5.5 0 0 0 .5-.5V10" /><path d="M10 20v-5.5h4V20" /></>,
  chat: <path d="M20.5 12a8 8 0 0 1-11.7 7.1L3.5 20.5l1.5-4.7A8 8 0 1 1 20.5 12z" />,
  board: <><rect x="3.5" y="4" width="5" height="16" rx="1.6" /><rect x="10" y="4" width="5" height="10" rx="1.6" /><rect x="16.5" y="4" width="4" height="6" rx="1.6" /></>,
  team: <><path d="M16.5 9.5a5.5 5.5 0 0 1-8.1 4.8L4.5 15.5l1.1-3.6A5.5 5.5 0 1 1 16.5 9.5z" /><path d="M13.5 18a5.5 5.5 0 0 0 6-.2l1.1.5-.9-3.1A5.5 5.5 0 0 0 18.5 8" /></>,
  users: <><circle cx="9" cy="8.5" r="3.2" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9.5" r="2.4" /><path d="M16.2 14.4A5 5 0 0 1 21 19.5" /></>,
  user: <><circle cx="12" cy="8" r="3.6" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
  userPlus: <><circle cx="10" cy="8" r="3.4" /><path d="M3.5 20a6.5 6.5 0 0 1 12 -3" /><path d="M18 14v6M15 17h6" /></>,
  building: <><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="M9 8h2M13 8h2M9 12h2M13 12h2" /><path d="M10 20.5v-3.5h4v3.5" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
  bell: <><path d="M6 9.5a6 6 0 1 1 12 0c0 4.8 1.8 6.2 1.8 6.2H4.2S6 14.3 6 9.5z" /><path d="M10 19a2 2 0 0 0 4 0" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  download: <><path d="M12 4v11" /><path d="m7.5 11 4.5 4.5 4.5-4.5" /><path d="M5 19.5h14" /></>,
  upload: <><path d="M12 15V4" /><path d="m7.5 8 4.5-4.5L16.5 8" /><path d="M5 19.5h14" /></>,
  trash: <><path d="M4.5 7h15" /><path d="M9.5 7V4.5h5V7" /><path d="m6.5 7 .8 12.5h9.4L17.5 7" /></>,
  pencil: <><path d="m14.5 5.5 4 4" /><path d="M4 20l1-4.2L16.3 4.5a2.1 2.1 0 0 1 3 3L8 18.8z" /></>,
  folder: <path d="M3.5 7.5a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />,
  shield: <><path d="M12 3.5 5 6v5.5c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6z" /><path d="m9 12 2.2 2.2L15.5 10" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></>,
  book: <><path d="M5 4.5h10.5A2.5 2.5 0 0 1 18 7v12.5H7.5A2.5 2.5 0 0 1 5 17z" /><path d="M5 17a2.5 2.5 0 0 1 2.5-2.5H18" /></>,
  key: <><circle cx="8" cy="15.5" r="3.5" /><path d="m10.5 13 8-8M15.5 8l2.5 2.5" /></>,
  logout: <><path d="M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10" /><path d="m15 8 4 4-4 4M19 12H9.5" /></>,
  phone: <><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M11 18h2" /></>,
  zap: <path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" />,
  layers: <><path d="m12 4 8.5 4.5L12 13 3.5 8.5z" /><path d="m3.5 12.5 8.5 4.5 8.5-4.5" /></>,
  grid: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.8" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" /></>,
  funnel: <path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" />,
  doc: <><path d="M7 3.5h7.5L19 8v12.5H7z" /><path d="M14 3.5V8h5M10 13h6M10 16.5h6" /></>,
  star: <path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7z" />,
  cloud: <><path d="M7 18.5a4.5 4.5 0 0 1-.7-8.9A5.5 5.5 0 0 1 17 8.7a4 4 0 0 1 .5 7.8" /><path d="M12 12v7M9.2 16.5 12 19.3l2.8-2.8" /></>,
  chart: <><path d="M4 20V5" /><path d="M4 20h16" /><path d="M8 16v-4M12.5 16V8M17 16v-6" /></>,
  help: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.5a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1 .9-1 1.6M12 16.6v.1" /></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14-4.5L4 9" /><path d="M4 4.5V9h4.5" /><path d="M4 13a8 8 0 0 0 14 4.5L20 15" /><path d="M20 19.5V15h-4.5" /></>,
  more: <><circle cx="6" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="18" cy="12" r="1.3" /></>,
  send: <><path d="M20.5 3.5 10 14" /><path d="M20.5 3.5 14 20.5l-4-6.5-6.5-4z" /></>,
  tag: <><path d="M3.5 12.2V5.5a2 2 0 0 1 2-2h6.7a2 2 0 0 1 1.4.6l7 7a2 2 0 0 1 0 2.8l-6.7 6.7a2 2 0 0 1-2.8 0l-7-7a2 2 0 0 1-.6-1.4z" /><circle cx="8.5" cy="8.5" r="1.2" /></>,
  sidebar: <><rect x="3.5" y="5" width="17" height="14" rx="3" /><path d="M9.5 5v14" /></>,
  play: <path d="M8.5 5.5v13l10.5-6.5z" />,
  transfer: <><path d="M4 8h14M14.5 4.5 18 8l-3.5 3.5" /><path d="M20 16H6M9.5 12.5 6 16l3.5 3.5" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  inbox: <><path d="M4 13.5 6.5 5.5h11L20 13.5" /><path d="M4 13.5V18a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 18v-4.5h-4.5a3.5 3.5 0 0 1-7 0z" /></>,
  // Añadidos para esta app, con el mismo estilo.
  calendar: <><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>,
  video: <><rect x="3.5" y="6.5" width="12" height="11" rx="2.5" /><path d="m15.5 10.5 5-3v9l-5-3" /></>,
};

export type IconName = keyof typeof P;

export function Icon({ name, size = 18, strokeWidth = 1.7, className }: { name: IconName; size?: number; strokeWidth?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`shrink-0 ${className ?? ""}`}>
      {P[name]}
    </svg>
  );
}
