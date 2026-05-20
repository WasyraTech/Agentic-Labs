# Setup — Agentic Labs

## Arquitectura de fronts

Cada laboratorio expone su propia interfaz:

| Lab | Tipo | Carpeta | Cómo arrancar |
|-----|------|---------|---------------|
| 01 Delivery Squad | Web | `apps/web-delivery-squad` | `pnpm dev` → :3000 |
| 02 Voice Center | Web | `apps/web-voice-command-center` | `pnpm dev:voice` → :3001 |
| 03 Repo CLI | CLI | `packages/repo-cli` | `pnpm dev:cli` |

No hay un portal único que mezcle los tres labs en una sola app.

Documentación con capturas:

- [README principal](../README.md)
- [Lab 01](../apps/web-delivery-squad/README.md)
- [Lab 02](../apps/web-voice-command-center/README.md)
- [Lab 03](../packages/repo-cli/README.md)

## 1. Requisitos

- **Node.js** 20 o superior
- **pnpm** 9+ (`npm install -g pnpm` o `corepack enable`)
- **Gemini API key** solo para Lab 01 ([AI Studio](https://aistudio.google.com/apikey))

## 2. Instalación

Desde la raíz del monorepo:

```bash
pnpm install
```

## 3. Variables de entorno (Lab 01)

```bash
cp .env.example apps/web-delivery-squad/.env.local
```

```
GEMINI_API_KEY=tu-api-key
```

La key solo se usa en el servidor (`/api/analyze` del Lab 01).

## 4. Desarrollo

**Lab 01 — Delivery Squad (5 agentes):**

```bash
npx pnpm@9.15.0 dev
```

→ [http://127.0.0.1:3000](http://127.0.0.1:3000)

**Lab 02 — Voice Command Center (Gemini Live):**

```bash
cp .env.example apps/web-voice-command-center/.env.local
npx pnpm@9.15.0 dev:voice
```

→ [http://127.0.0.1:3001](http://127.0.0.1:3001)

1. **Iniciar sesión** — obtiene token efímero y abre WebSocket Live API.
2. **Hablar** — micrófono PCM 16 kHz; respuestas de audio 24 kHz + transcripción.
3. Comandos rápidos o texto como alternativa al micrófono.

**Lab 03 — Repo CLI:**

```bash
npx pnpm@9.15.0 cli help
npx pnpm@9.15.0 cli status      # puertos, .env, mirror Windows
npx pnpm@9.15.0 cli doctor      # Node, pnpm, API keys (enmascaradas)
npx pnpm@9.15.0 cli env init squad
npx pnpm@9.15.0 cli dev squad   # equivalente a pnpm dev
npx pnpm@9.15.0 cli dev voice   # equivalente a pnpm dev:voice
```

| Comando CLI | Descripción |
|-------------|-------------|
| `labs` | Tabla de los 3 labs |
| `status` | Estado de puertos y variables |
| `doctor` | Comprueba entorno y claves |
| `env check [lab]` | Revisa `.env.local` |
| `env init <lab>` | Crea plantilla `.env.local` |
| `dev <squad\|voice>` | Arranca servidor de desarrollo |
| `open <squad\|voice>` | Abre URL en el navegador |
| `build [all\|squad\|voice\|cli]` | Compila paquetes |
| `sync` | Info mirror OneDrive → `C:\dev` |

En Windows con el proyecto en **OneDrive**, `dev` / `dev:voice` copian a `C:\dev\Agentic-Labs` antes de arrancar Next.js.

## 5. Estructura del monorepo

```
agentic-labs/
  apps/
    web-delivery-squad/         # Lab 01 — front web propio
    web-voice-command-center/   # Lab 02 — front web propio
  packages/
    agents-core/                # Agentes Gemini (Lab 01)
    voice-core/                 # Gemini Live + token efímero (Lab 02)
    repo-cli/                   # Lab 03 — interfaz terminal
  docs/
```

## 6. Comandos útiles

| Comando | Descripción |
|---------|-------------|
| `pnpm dev` | Lab 01 en :3000 |
| `pnpm dev:voice` | Lab 02 en :3001 |
| `pnpm cli <cmd>` | Lab 03 — Repo CLI (`help`, `status`, `dev`, …) |
| `pnpm screenshots` | Regenera capturas en `docs/screenshots/` |
| `pnpm build` | Build de todos los paquetes |
| `pnpm --filter web-delivery-squad dev` | Solo Lab 01 (sin script OneDrive) |
