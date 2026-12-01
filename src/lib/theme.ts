// Tema claro u oscuro: preferencia personal que se recuerda en el navegador. El claro es el predeterminado y el oscuro se
// marca en <html data-theme="dark">. También se recuerda si el menú lateral está contraído.
export type ThemeMode = "dark" | "light";

const THEME_KEY = "pq.theme";
const NAV_KEY = "pq.nav";

/** Se ejecuta antes de pintar la página (ver app/layout.tsx). */
export const THEME_BOOT = `try{var d=document.documentElement;if(localStorage.getItem("${THEME_KEY}")==="dark"){d.dataset.theme="dark";var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#0F1115")}if(localStorage.getItem("${NAV_KEY}")==="collapsed")d.dataset.nav="collapsed"}catch(e){}`;

export const getThemeMode = (): ThemeMode => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function setThemeMode(mode: ThemeMode) {
  if (mode === "dark") document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
  // La barra del navegador acompaña al tema.
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", mode === "dark" ? "#0F1115" : "#FFFFFF");
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // Sin almacenamiento: dura mientras la página esté abierta.
  }
}

export function toggleNav() {
  const d = document.documentElement;
  const collapsed = d.dataset.nav !== "collapsed";
  if (collapsed) d.dataset.nav = "collapsed";
  else delete d.dataset.nav;
  try {
    localStorage.setItem(NAV_KEY, collapsed ? "collapsed" : "open");
  } catch {
    // Igual que el tema.
  }
}
