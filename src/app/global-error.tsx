"use client";

// Último recurso: falla el diseño raíz. Define su propio documento y estilos en línea (los estilos globales no cargan aquí).
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="es-MX">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#F4F4F2", color: "#121212" }}>
        <div role="alert" style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 32, textAlign: "center" }}>
          <h1 style={{ fontSize: 28, margin: 0, textTransform: "uppercase", letterSpacing: "0.04em" }}>Estamos teniendo algunos problemas</h1>
          <p style={{ maxWidth: 420, margin: 0, color: "#3A3A40" }}>Algo no salió como esperábamos, pero tu información está a salvo. Intenta de nuevo en un momento.</p>
          <button type="button" onClick={() => retry()} style={{ backgroundImage: "linear-gradient(90deg, #134E6F, #6B2160)", color: "#fff", border: 0, borderRadius: 12, padding: "12px 24px", fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
            Intentar de nuevo
          </button>
          {error.digest && <p style={{ fontSize: 12, color: "#6B6B72", margin: 0 }}>Código para soporte: {error.digest}</p>}
        </div>
      </body>
    </html>
  );
}
