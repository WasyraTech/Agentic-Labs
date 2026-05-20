import { execSync } from "node:child_process";
import { resolveLab } from "../labs.js";
import { die, ok } from "../utils/terminal.js";

export function runOpen(labArg?: string): void {
  if (!labArg) die("Uso: agentic-labs open <squad|voice>");
  const lab = resolveLab(labArg);
  if (!lab?.url) die(`Lab sin URL web: ${labArg}`);

  const url = lab.url;
  try {
    if (process.platform === "win32") {
      execSync(`start "" "${url}"`, { shell: "cmd.exe" });
    } else if (process.platform === "darwin") {
      execSync(`open "${url}"`);
    } else {
      execSync(`xdg-open "${url}"`);
    }
    ok(`Abierto ${url}`);
  } catch {
    console.log(url);
    die("No se pudo abrir el navegador — copia la URL anterior");
  }
}
