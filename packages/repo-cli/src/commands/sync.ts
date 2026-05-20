import { existsSync } from "node:fs";
import { findRepoRoot } from "../repo-root.js";
import { c, heading, ok, warn } from "../utils/terminal.js";

const WINDOWS_DEV_MIRROR = "C:\\dev\\Agentic-Labs";

export function runSync(): void {
  const root = findRepoRoot();
  heading("Sincronización de desarrollo");

  if (process.platform !== "win32") {
    ok("En macOS/Linux no hay mirror: `dev` arranca Next.js en la raíz del repo");
    console.log(c.dim(`  Raíz: ${root}\n`));
    return;
  }

  const onOneDrive = /OneDrive/i.test(root);
  console.log(`  Origen (edición):  ${root}`);
  console.log(`  Mirror (Next.js):  ${WINDOWS_DEV_MIRROR}`);

  if (!onOneDrive) {
    ok("Proyecto fuera de OneDrive — no hace falta mirror");
    console.log(c.dim("  Usa: agentic-labs dev squad | voice\n"));
    return;
  }

  warn("OneDrive puede bloquear `.next` — `dev` copia el repo a C:\\dev");
  if (existsSync(WINDOWS_DEV_MIRROR)) {
    ok("Mirror existente (se actualiza en cada `dev`)");
  } else {
    warn("Mirror aún no creado — se generará al ejecutar `agentic-labs dev squad`");
  }

  console.log(c.dim(`
  Flujo:
    1. Editas en OneDrive
    2. agentic-labs dev <lab> → robocopy a C:\\dev\\Agentic-Labs
    3. Next.js en el mirror; .env.local se copia automáticamente
`));
}
