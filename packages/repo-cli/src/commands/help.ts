import { c } from "../utils/terminal.js";

export function printHelp(): void {
  console.log(`
${c.bold("Agentic Labs — Repo CLI (Lab 03)")}
${c.dim("Interfaz en terminal · cada lab web tiene su propia app")}

${c.bold("Uso:")}
  agentic-labs help                 Esta ayuda
  agentic-labs labs                 Lista laboratorios
  agentic-labs status               Estado: puertos, .env, sync Windows
  agentic-labs doctor               Node, pnpm, claves (enmascaradas)

  agentic-labs env check [lab]      Revisa .env.local (squad | voice)
  agentic-labs env init <lab>       Crea .env.local desde plantilla

  agentic-labs dev <lab>            Arranca Lab 01 o 02 (bloquea terminal)
  agentic-labs open <lab>           Abre http://127.0.0.1 en el navegador

  agentic-labs build [all|squad|voice|cli]
  agentic-labs sync                 Info sincronización OneDrive → C:\\dev

${c.bold("Labs (alias):")}
  squad   · delivery · 01   →  :3000  apps/web-delivery-squad
  voice   · friday · 02     →  :3001  apps/web-voice-command-center
  cli     · 03              →  packages/repo-cli (este comando)

${c.dim("Ejemplos:")}
  agentic-labs status
  agentic-labs env init voice
  agentic-labs dev squad
  agentic-labs open voice
`.trim());
}
