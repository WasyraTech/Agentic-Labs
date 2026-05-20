# Agentic Labs

Suite de **tres laboratorios MVP** para demostrar patrones de productos con IA generativa (Google Gemini). Cada lab expone su **propia interfaz** — no hay un portal único ni rutas compartidas entre experiencias.

| Lab | Nombre | Interfaz | Ubicación | URL / acceso |
|-----|--------|----------|-----------|----------------|
| **01** | AI Delivery Squad | Web (Next.js) | `apps/web-delivery-squad` | [http://127.0.0.1:3000](http://127.0.0.1:3000) |
| **02** | Voice Command Center | Web (Next.js + Gemini Live) | `apps/web-voice-command-center` | [http://127.0.0.1:3001](http://127.0.0.1:3001) |
| **03** | Repo CLI | Terminal (Node.js) | `packages/repo-cli` | `pnpm cli help` |

---

## Vista general

```mermaid
flowchart LR
  subgraph web [Apps web]
    L1[Lab 01 Delivery Squad]
    L2[Lab 02 F.R.I.D.A.Y.]
  end
  subgraph core [Paquetes compartidos]
    AC[agents-core]
    VC[voice-core]
  end
  subgraph cli [Lab 03]
    CLI[repo-cli]
  end
  L1 --> AC
  L2 --> VC
  CLI --> L1
  CLI --> L2
  GEMINI[(Gemini API)]
  AC --> GEMINI
  VC --> GEMINI
```

- **Lab 01** — Cinco agentes especializados (Product, QA, Architecture, Risk, Analytics) analizan un brief y devuelven artefactos exportables.
- **Lab 02** — Asistente de voz **F.R.I.D.A.Y.** con Gemini Live API (audio bidireccional, transcripción, español).
- **Lab 03** — Herramienta CLI para arrancar labs, revisar entorno, gestionar `.env` y compilar el monorepo.

Documentación detallada por app:

- [Lab 01 — AI Delivery Squad](./apps/web-delivery-squad/README.md)
- [Lab 02 — Voice Command Center](./apps/web-voice-command-center/README.md)
- [Lab 03 — Repo CLI](./packages/repo-cli/README.md)
- [Setup y troubleshooting](./docs/setup.md)

---

## Requisitos

| Requisito | Detalle |
|-----------|---------|
| **Node.js** | 20 o superior (22+ recomendado) |
| **pnpm** | 9+ — el repo fija `pnpm@9.15.0` en `packageManager` |
| **GEMINI_API_KEY** | [Google AI Studio](https://aistudio.google.com/apikey) — Labs 01 y 02 |
| **Micrófono** | Solo Lab 02 (opcional: también admite comandos por texto) |

Si `pnpm install` falla por versión de Node:

```bash
npx pnpm@9.15.0 install
```

---

## Instalación

```bash
git clone <tu-repo>
cd Agentic-Labs
npx pnpm@9.15.0 install
```

Variables de entorno (copiar plantilla y editar):

```bash
# Lab 01
cp .env.example apps/web-delivery-squad/.env.local

# Lab 02 (puede reutilizar la misma API key)
cp .env.example apps/web-voice-command-center/.env.local
```

Contenido mínimo en cada `.env.local`:

```env
GEMINI_API_KEY=tu-api-key
```

Lab 02 adicional (recomendado):

```env
GEMINI_LIVE_MODEL=gemini-3.1-flash-live-preview
VOICE_DEV_DIRECT_API_KEY=true
```

---

## Inicio rápido

### Lab 01 — Delivery Squad (`:3000`)

```bash
npx pnpm@9.15.0 dev
# o
npx pnpm@9.15.0 cli dev squad
```

Abre [http://127.0.0.1:3000](http://127.0.0.1:3000) cuando veas **`✓ Ready`**.

![Lab 01 — workspace con resultados del squad](./docs/screenshots/lab01-delivery-squad/workspace-results.png)

### Lab 02 — Voice Command Center (`:3001`)

```bash
npx pnpm@9.15.0 dev:voice
# o
npx pnpm@9.15.0 cli dev voice
```

Abre [http://127.0.0.1:3001](http://127.0.0.1:3001) → **Iniciar sesión** → permitir micrófono.

![Lab 02 — consola F.R.I.D.A.Y.](./docs/screenshots/lab02-voice-command-center/console-idle.png)

### Lab 03 — Repo CLI (terminal)

```bash
npx pnpm@9.15.0 cli help
npx pnpm@9.15.0 cli status
npx pnpm@9.15.0 cli doctor
```

![Lab 03 — salida de agentic-labs status](./docs/screenshots/lab03-repo-cli/cli-status.png)

> El Lab 03 **no es una app web**: es un programa de línea de comandos. Ver [packages/repo-cli/README.md](./packages/repo-cli/README.md).

---

## Lab 01 — Pestañas de resultados

Tras ejecutar un análisis, el panel **Artefactos generados** ofrece cinco pestañas (una por agente):

| Pestaña | Agente | Contenido típico |
|---------|--------|------------------|
| Product | Product Owner | User story, criterios de aceptación, alcance |
| QA | Quality | Escenarios de prueba, rutas críticas |
| Architecture | Arquitectura | Componentes, integraciones, NFR |
| Risk | Riesgo / compliance | Riesgos, mitigaciones, checklist |
| Analytics | Datos | Eventos de tracking, KPIs |

Capturas incluidas en el repositorio:

| Vista | Archivo |
|-------|---------|
| Workspace vacío | [workspace-empty.png](./docs/screenshots/lab01-delivery-squad/workspace-empty.png) |
| Con resultados | [workspace-results.png](./docs/screenshots/lab01-delivery-squad/workspace-results.png) |
| Pestaña Product | [tab-product.png](./docs/screenshots/lab01-delivery-squad/tab-product.png) |
| Pestaña QA | [tab-qa.png](./docs/screenshots/lab01-delivery-squad/tab-qa.png) |
| Pestaña Architecture | [tab-architecture.png](./docs/screenshots/lab01-delivery-squad/tab-architecture.png) |
| Pestaña Risk | [tab-risk.png](./docs/screenshots/lab01-delivery-squad/tab-risk.png) |
| Pestaña Analytics | [tab-analytics.png](./docs/screenshots/lab01-delivery-squad/tab-analytics.png) |

---

## Lab 02 — Panel táctico

| Zona | Función |
|------|---------|
| **Enlace de voz** | Conecta WebSocket Gemini Live (token efímero o API key directa en dev) |
| **Transcripción** | Historial usuario / F.R.I.D.A.Y. (merge de fragmentos) |
| **Comandos rápidos** | Frases predefinidas por texto |
| **Orb** | Estado visual (idle / online / listening) |

Capturas: [console-idle.png](./docs/screenshots/lab02-voice-command-center/console-idle.png) · [console-controls.png](./docs/screenshots/lab02-voice-command-center/console-controls.png)

---

## Lab 03 — Comandos CLI

| Comando | Descripción |
|---------|-------------|
| `cli help` | Ayuda |
| `cli labs` | Tabla de laboratorios |
| `cli status` | Puertos, `.env`, mirror Windows |
| `cli doctor` | Node, pnpm, API keys (enmascaradas) |
| `cli env check [lab]` | Revisa `.env.local` |
| `cli env init <lab>` | Crea plantilla `.env.local` |
| `cli dev <squad\|voice>` | Arranca servidor de desarrollo |
| `cli open <lab>` | Abre URL en el navegador |
| `cli build [all\|squad\|voice\|cli]` | Compila paquetes |
| `cli sync` | Info sincronización OneDrive → `C:\dev` |

Alias: `squad` · `delivery` · `01` · `voice` · `friday` · `02` · `cli` · `03`

---

## Estructura del monorepo

```
agentic-labs/
├── apps/
│   ├── web-delivery-squad/       # Lab 01 — UI corporativa “Atelier”
│   └── web-voice-command-center/ # Lab 02 — UI HUD F.R.I.D.A.Y.
├── packages/
│   ├── agents-core/              # 5 agentes Gemini (Lab 01)
│   ├── voice-core/               # Live API + token (Lab 02)
│   └── repo-cli/                 # Lab 03 — CLI
├── scripts/
│   ├── dev.ps1                   # Dev en Windows (mirror OneDrive)
│   └── capture-screenshots.mjs   # Regenerar capturas de docs
├── docs/
│   ├── setup.md
│   └── screenshots/              # Capturas para README
└── package.json
```

---

## Modelos Gemini

| Lab | Uso | Modelo por defecto |
|-----|-----|-------------------|
| 01 | Texto estructurado (5 agentes) | `gemini-3.1-flash-lite` (`GEMINI_MODEL`) |
| 02 | Voz en tiempo real | `gemini-3.1-flash-live-preview` (`GEMINI_LIVE_MODEL`) |

---

## Desarrollo en Windows (OneDrive)

Si el proyecto está en **OneDrive** (`Escritorio`, etc.), `pnpm dev` y `pnpm dev:voice` (o `cli dev`) copian el código a `C:\dev\Agentic-Labs` antes de arrancar Next.js, evitando bloqueos en `.next` y `node_modules`.

```bash
npx pnpm@9.15.0 cli sync   # explica el flujo mirror
```

Editas en OneDrive; al reiniciar `dev` se re-sincroniza.

---

## Scripts npm (raíz)

| Script | Acción |
|--------|--------|
| `pnpm dev` | Lab 01 en `:3000` |
| `pnpm dev:voice` | Lab 02 en `:3001` |
| `pnpm cli <cmd>` | Lab 03 — Repo CLI |
| `pnpm build` | Build turbo de todo el monorepo |
| `pnpm screenshots` | Regenera capturas en `docs/screenshots/` (requiere labs en marcha) |

---

## UI y diseño

Componentes [Veta UI](https://www.npmjs.com/search?q=%40vetaui) (`@vetaui/*`):

- Lab 01 — estética corporativa oscura (“Atelier”)
- Lab 02 — HUD táctico (Orbitron / Rajdhani, cian / dorado)

---

## Regenerar capturas de pantalla

Con Lab 01 y Lab 02 en ejecución (`:3000` y `:3001`):

```bash
npx pnpm@9.15.0 screenshots
```

Requiere `playwright` (devDependency) y Chromium (`npx playwright install chromium` la primera vez).

---

## Licencia y contribución

Proyecto privado MVP (`private: true`). Para ampliar un lab, trabaja en su carpeta `apps/` o `packages/` y consulta el README específico.
