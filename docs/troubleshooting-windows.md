# Troubleshooting — Windows / OneDrive

## Síntoma: `next dev` se queda en `✓ Starting...` y nunca muestra `Ready`

El navegador no carga o el botón "Analizando…" no termina porque **el servidor no llegó a arrancar**.

### Causa

El proyecto está en **OneDrive** (`Escritorio` sincronizado). Next.js bloquea o tarda muchísimo al leer miles de archivos en esa ruta.

### Solución (ya integrada)

Desde la raíz del repo en OneDrive:

```bash
npx pnpm@9.15.0 dev
```

Eso ejecuta `scripts/dev.ps1`, que:

1. Sincroniza el código a **`C:\dev\Agentic-Labs`** (sin `node_modules` / `.next`)
2. Copia tu `.env.local`
3. Instala dependencias, compila `agents-core` y arranca Next.js

Debes ver:

```text
✓ Ready in Xs
```

Luego abre [http://127.0.0.1:3000](http://127.0.0.1:3000).

Puedes seguir editando en Cursor en la carpeta de OneDrive; al volver a ejecutar `dev` se re-sincroniza.

### Si aparece «¿Desea terminar el trabajo por lotes (S/N)?»

Es un mensaje de **cmd.exe** al pulsar `Ctrl+C`. Responde **S** o cierra la terminal. Usa el nuevo `pnpm dev` (PowerShell) para evitar `cross-env` en batch.

### Comprobar que el servidor ya responde

Abre en el navegador: [http://127.0.0.1:3000](http://127.0.0.1:3000)

Si la página carga, el Lab 01 está listo. La llamada a Gemini suele tardar **2–10 segundos** (no minutos).

### Si solo falla el análisis (página carga, botón se queda cargando)

- Revisa que `GEMINI_API_KEY` en `apps/web-delivery-squad/.env.local` tenga valor (sin espacios).
- Reinicia `pnpm dev` después de guardar `.env.local`.
