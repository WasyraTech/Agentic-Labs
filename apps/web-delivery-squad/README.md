# Lab 01 — AI Delivery Squad

Aplicación web **Next.js 15** que ejecuta un **squad de cinco agentes Gemini** sobre un brief de producto. Convierte una descripción de feature en artefactos de discovery listos para comité: user story, QA, arquitectura, riesgo y analítica.

**URL local:** [http://127.0.0.1:3000](http://127.0.0.1:3000)

---

## Qué hace

1. El usuario describe una feature (plataforma y dominio opcionales).
2. La UI muestra un **pipeline visual** de los 5 agentes mientras procesan.
3. El backend llama a `runSquadAnalysis` (`@agentic-labs/agents-core`).
4. Los resultados aparecen en **cinco pestañas** con exportación a Markdown.

| Agente | Rol | Salida principal |
|--------|-----|------------------|
| **Product** | Product Owner | User story, criterios de aceptación, alcance |
| **QA** | Calidad | Escenarios, rutas críticas, regresión |
| **Architecture** | Arquitectura | Componentes, integraciones, NFR |
| **Risk** | Riesgo / compliance | Riesgos, mitigaciones, dependencias |
| **Analytics** | Datos | Eventos, KPIs, métricas de éxito |

**Modelo:** `gemini-3.1-flash-lite` (configurable con `GEMINI_MODEL`).

---

## Capturas de pantalla

### Workspace — antes del análisis

Formulario de entrada (columna izquierda) y panel vacío de artefactos (derecha). Incluye demo precargable y atajo **Ctrl+Enter**.

![Workspace vacío](../../docs/screenshots/lab01-delivery-squad/workspace-empty.png)

### Workspace — con resultados del squad

Pipeline completado y métricas de duración. Las pestañas muestran el paquete completo.

![Workspace con resultados](../../docs/screenshots/lab01-delivery-squad/workspace-results.png)

### Pestañas de agentes

Cada pestaña corresponde a un agente del squad. Las capturas usan datos de demostración (biometría / fintech).

| Pestaña | Captura |
|---------|---------|
| **Product** | ![Product](../../docs/screenshots/lab01-delivery-squad/tab-product.png) |
| **QA** | ![QA](../../docs/screenshots/lab01-delivery-squad/tab-qa.png) |
| **Architecture** | ![Architecture](../../docs/screenshots/lab01-delivery-squad/tab-architecture.png) |
| **Risk** | ![Risk](../../docs/screenshots/lab01-delivery-squad/tab-risk.png) |
| **Analytics** | ![Analytics](../../docs/screenshots/lab01-delivery-squad/tab-analytics.png) |

---

## Requisitos

- Node.js 20+
- `GEMINI_API_KEY` en `apps/web-delivery-squad/.env.local`

```bash
# Desde la raíz del monorepo
cp .env.example apps/web-delivery-squad/.env.local
```

```env
GEMINI_API_KEY=tu-api-key
# Opcional:
# GEMINI_MODEL=gemini-3.1-flash-lite
```

---

## Desarrollo

```bash
# Raíz del monorepo
npx pnpm@9.15.0 dev
# equivalente
npx pnpm@9.15.0 cli dev squad
```

Solo esta app (sin script OneDrive):

```bash
npx pnpm@9.15.0 --filter web-delivery-squad dev
```

El `predev` compila `@agentic-labs/agents-core` automáticamente.

---

## API

### `POST /api/analyze`

Ejecuta el squad completo (puede tardar **1–3 minutos**).

**Body (JSON):**

```json
{
  "featureDescription": "Activación de tarjeta con biometría en app mobile",
  "platform": "React Native (iOS + Android)",
  "domain": "Fintech / tarjetas"
}
```

**Respuesta:** objeto `SquadResult` con `product`, `qa`, `architecture`, `risk`, `analytics`, `steps`, `totalDurationMs`, `model`.

La API key **solo se usa en servidor** — nunca se expone al cliente.

---

## Estructura del código

```
apps/web-delivery-squad/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Orquestación del squad en cliente
│   │   └── api/analyze/route.ts  # Endpoint del squad
│   ├── components/delivery/
│   │   ├── feature-form.tsx      # Formulario de entrada
│   │   ├── agent-pipeline.tsx    # Barra de progreso 5 agentes
│   │   ├── results-panel.tsx     # Pestañas Product / QA / …
│   │   └── export-toolbar.tsx    # Copiar / exportar Markdown
│   └── types/squad.ts
└── .env.local                    # GEMINI_API_KEY (no commitear)
```

Lógica de agentes y esquemas Zod: `packages/agents-core`.

---

## UX y persistencia

- **Session storage** (`agentic-labs-lab01-session-v2`): conserva formulario y último resultado en la pestaña.
- **Demo**: botón que carga un caso fintech de ejemplo.
- **Exportación**: copia al portapapeles y descarga Markdown del paquete completo.
- **Diseño**: tema corporativo “Atelier” con Veta UI.

---

## Solución de problemas

| Síntoma | Acción |
|---------|--------|
| Timeout tras ~3 min | El squad es pesado; reintenta con un brief más corto |
| `GEMINI_API_KEY` missing | `cli env init squad` o crea `.env.local` manualmente |
| Next.js lento en OneDrive | Usa `pnpm dev` (mirror a `C:\dev\Agentic-Labs`) |

Más detalle: [docs/setup.md](../../docs/setup.md) · [docs/troubleshooting-windows.md](../../docs/troubleshooting-windows.md)

---

## Enlaces

- [README principal del monorepo](../../README.md)
- [Lab 02 — Voice Command Center](../web-voice-command-center/README.md)
- [Lab 03 — Repo CLI](../../packages/repo-cli/README.md)
