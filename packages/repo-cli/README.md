# Lab 03 — Repo CLI (`@agentic-labs/repo-cli`)

Herramienta de **línea de comandos** para operar el monorepo Agentic Labs. No tiene interfaz web ni puerto HTTP: el “producto” es el binario `agentic-labs` ejecutado en PowerShell, CMD o la terminal de Cursor.

---

## ¿Por qué existe este lab?

Los Labs 01 y 02 demuestran **experiencias de usuario con IA** (texto y voz). El Lab 03 demuestra el patrón **developer experience**: unificar arranque, comprobación de entorno y documentación operativa en un solo comando.

```
Lab 01 / 02  →  apps web (usuario final / demo)
Lab 03       →  CLI (desarrollador / operador del repo)
```

---

## Capturas (salida en terminal)

La CLI no tiene pestañas gráficas; la documentación incluye capturas del texto renderizado:

| Vista | Archivo |
|-------|---------|
| `agentic-labs help` | [cli-help.png](../../docs/screenshots/lab03-repo-cli/cli-help.png) |
| `agentic-labs status` | [cli-status.png](../../docs/screenshots/lab03-repo-cli/cli-status.png) |

Texto plano de referencia: `docs/screenshots/lab03-repo-cli/cli-help.txt` y `cli-status.txt`.

---

## Instalación y uso

Desde la **raíz del monorepo** (recomendado):

```bash
npx pnpm@9.15.0 cli help
npx pnpm@9.15.0 cli status
```

Tras compilar el paquete:

```bash
npx pnpm@9.15.0 --filter @agentic-labs/repo-cli build
npx pnpm@9.15.0 --filter @agentic-labs/repo-cli exec node dist/cli.js status
```

El script raíz `pnpm cli <comando>` compila y ejecuta automáticamente.

---

## Comandos

| Comando | Descripción |
|---------|-------------|
| `help` | Ayuda completa |
| `labs` | Tabla de los 3 laboratorios |
| `status` | Raíz del repo, puertos :3000/:3001, estado `.env`, mirror Windows |
| `doctor` | Node ≥20, pnpm, `GEMINI_API_KEY` enmascarada, `node_modules` |
| `env check [lab]` | Valida `apps/.../.env.local` |
| `env init <lab>` | Crea plantilla; reutiliza key del Lab 01 si existe |
| `dev <squad\|voice>` | Arranca Next.js del lab (en Windows usa `scripts/dev.ps1`) |
| `open <lab>` | Abre `http://127.0.0.1:3000` o `:3001` en el navegador |
| `build [all\|squad\|voice\|cli]` | Ejecuta builds con filtros pnpm |
| `sync` | Explica sincronización OneDrive → `C:\dev\Agentic-Labs` |

### Alias de laboratorios

| Alias | Lab |
|-------|-----|
| `squad`, `delivery`, `01` | AI Delivery Squad |
| `voice`, `friday`, `02` | Voice Command Center |
| `cli`, `03`, `repo` | Este CLI |

---

## Ejemplos de flujo diario

```bash
# 1. Comprobar que todo está listo
npx pnpm@9.15.0 cli doctor

# 2. Crear .env del Lab 02 copiando mentalidad del 01
npx pnpm@9.15.0 cli env init voice

# 3. Arrancar voz (terminal queda ocupada)
npx pnpm@9.15.0 cli dev voice

# 4. En otra terminal: abrir navegador
npx pnpm@9.15.0 cli open voice
```

---

## Equivalencias con scripts npm

| CLI | Script npm raíz |
|-----|-----------------|
| `cli dev squad` | `pnpm dev` |
| `cli dev voice` | `pnpm dev:voice` |
| `cli build all` | `pnpm build` |

---

## Windows y OneDrive

`dev squad` y `dev voice` invocan `scripts/dev.ps1`, que:

1. Copia el repo a `C:\dev\Agentic-Labs` (excluye `node_modules`, `.next`)
2. Copia `.env.local` del lab correspondiente
3. Ejecuta `pnpm install`, build del core y `next dev`

```bash
npx pnpm@9.15.0 cli sync
```

---

## Estructura del paquete

```
packages/repo-cli/
├── src/
│   ├── cli.ts              # Router de comandos
│   ├── labs.ts             # Definición de los 3 labs
│   ├── repo-root.ts        # Detecta raíz agentic-labs
│   ├── commands/           # help, status, dev, env, …
│   └── utils/              # puertos, .env, colores terminal
├── dist/cli.js             # Salida compilada (binario)
└── package.json            # bin: agentic-labs
```

Sin dependencias de runtime — solo Node.js y APIs estándar.

---

## Desarrollo del CLI

```bash
npx pnpm@9.15.0 --filter @agentic-labs/repo-cli build
node packages/repo-cli/dist/cli.js help
```

---

## Enlaces

- [README principal del monorepo](../../README.md)
- [Lab 01](../../apps/web-delivery-squad/README.md)
- [Lab 02](../../apps/web-voice-command-center/README.md)
