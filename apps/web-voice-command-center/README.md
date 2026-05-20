# Lab 02 — Voice Command Center (F.R.I.D.A.Y.)

Aplicación web **Next.js 15** con sesión de **voz en tiempo real** mediante **Gemini Live API**. El asistente **F.R.I.D.A.Y.** responde en español con audio bidireccional, transcripción en pantalla y comandos por texto alternativos.

**URL local:** [http://127.0.0.1:3001](http://127.0.0.1:3001)

---

## Qué hace

| Capacidad | Detalle |
|-----------|---------|
| **Voz** | Micrófono PCM 16 kHz → modelo Live → audio de respuesta 24 kHz |
| **Transcripción** | Input/output en panel de conversación (merge anti-fragmentación) |
| **Texto** | Comandos rápidos o campo libre si no usas micrófono |
| **Idioma** | Español vía `systemInstruction` + `speechConfig.languageCode` (Gemini API consumer no admite `languageCodes` en transcripción) |
| **Persona** | F.R.I.D.A.Y. — asistente táctico estilo HUD / Stark |

**Modelo Live por defecto:** `gemini-3.1-flash-live-preview` (`GEMINI_LIVE_MODEL`).

> **Nota:** Flash-Lite es solo para Lab 01. Live requiere un modelo con soporte nativo de audio.

---

## Capturas de pantalla

### Consola principal (idle)

Vista completa: sidebar de sistema, cabecera F.R.I.D.A.Y., orb, panel de transcripción y **Control táctico** (enlace, micrófono, comandos).

![Consola F.R.I.D.A.Y. — idle](../../docs/screenshots/lab02-voice-command-center/console-idle.png)

### Control táctico y zona de conversación

Detalle superior: KPIs (motor, entrada PCM, salida audio), botones de enlace y entrada de texto.

![Controles y transcripción](../../docs/screenshots/lab02-voice-command-center/console-controls.png)

---

## Flujo de uso

```mermaid
sequenceDiagram
  participant U as Usuario
  participant UI as Voice Console
  participant API as /api/voice/token
  participant Live as Gemini Live

  U->>UI: Iniciar sesión
  UI->>API: POST token efímero
  API-->>UI: token o modo directo (dev)
  UI->>Live: WebSocket + config
  Live-->>UI: Audio + transcripción
  U->>UI: Hablar / texto
  UI->>Live: PCM o texto
```

1. Pulsa **Iniciar sesión** (enlace de voz).
2. Permite el micrófono cuando el navegador lo pida.
3. **Activar micrófono** y habla en español.
4. Opcional: comandos rápidos o texto en el panel inferior.

---

## Requisitos

- Node.js 20+
- `GEMINI_API_KEY` (misma que Lab 01)
- Micrófono y altavoces (o auriculares)
- Navegador con WebSocket y `getUserMedia`

```bash
cp .env.example apps/web-voice-command-center/.env.local
```

```env
GEMINI_API_KEY=tu-api-key
GEMINI_LIVE_MODEL=gemini-3.1-flash-live-preview

# Recomendado en desarrollo si falla el token efímero:
VOICE_DEV_DIRECT_API_KEY=true
```

| Variable | Descripción |
|----------|-------------|
| `GEMINI_API_KEY` | Clave de AI Studio |
| `GEMINI_LIVE_MODEL` | Modelo Live (preview) |
| `VOICE_DEV_DIRECT_API_KEY` | `true` = conexión directa con API key en cliente (solo dev local) |

---

## Desarrollo

```bash
# Raíz del monorepo
npx pnpm@9.15.0 dev:voice
# equivalente
npx pnpm@9.15.0 cli dev voice
```

Solo esta app:

```bash
npx pnpm@9.15.0 --filter web-voice-command-center dev
```

Compila `@agentic-labs/voice-core` en `predev`.

---

## API

### `POST /api/voice/token`

Emite un **token efímero** para Live API o, si `VOICE_DEV_DIRECT_API_KEY=true`, devuelve configuración para modo directo con la API key en servidor.

La clave permanente **no debe commitearse** ni exponerse en producción sin el flujo de tokens efímeros.

---

## Estructura del código

```
apps/web-voice-command-center/
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   └── api/voice/token/route.ts
│   ├── components/
│   │   ├── voice-console.tsx    # Enlace, mic, comandos
│   │   ├── transcript-feed.tsx  # Historial
│   │   ├── friday-orb.tsx       # Estado visual
│   │   └── voice-chrome.tsx     # Layout HUD + sidebar
│   └── lib/
│       ├── use-voice-session.ts # WebSocket Live, audio I/O
│       └── transcript-utils.ts  # Merge de burbujas
└── .env.local
```

Config Live, instrucciones F.R.I.D.A.Y. y token: `packages/voice-core`.

---

## Panel táctico (referencia)

| Control | Función |
|---------|---------|
| **Iniciar sesión** | Abre WebSocket Gemini Live |
| **Cerrar enlace** | Desconecta sesión |
| **Micrófono** | Captura PCM 16 kHz (cuando hay enlace) |
| **Comandos rápidos** | Frases predefinidas por texto |
| **Campo de texto** | Alternativa al micrófono |
| **Limpiar** | Vacía transcripción local |

Estados del orb: idle → online (conectado) → listening.

---

## Solución de problemas

| Error / síntoma | Causa habitual | Solución |
|-----------------|----------------|----------|
| `languageCodes parameter is not supported` | Parámetro solo Vertex | Ya corregido en `voice-core` — actualiza y rebuild |
| Enlace cae a 1 s | Sesión anterior / falta `config` | Reinicia dev; `VOICE_DEV_DIRECT_API_KEY=true` en dev |
| Token efímero falla | Cuota o API Studio | Activa modo directo en dev |
| Sin audio | Permisos mic / volumen | Revisa permisos del navegador |
| Habla en inglés | Modelo / prompt | Habla en español; revisa instrucciones en `voice-core` |

---

## Enlaces

- [README principal del monorepo](../../README.md)
- [Lab 01 — Delivery Squad](../web-delivery-squad/README.md)
- [Lab 03 — Repo CLI](../../packages/repo-cli/README.md)
