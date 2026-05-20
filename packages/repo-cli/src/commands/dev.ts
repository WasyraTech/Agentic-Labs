import { spawn } from "node:child_process";
import path from "node:path";
import { resolveLab } from "../labs.js";
import { findRepoRoot } from "../repo-root.js";
import { c, die, heading } from "../utils/terminal.js";

const PNPM = process.platform === "win32" ? "npx.cmd" : "npx";
const PNPM_ARGS = ["pnpm@9.15.0"];

export function runDev(labArg?: string): void {
  if (!labArg) die("Uso: agentic-labs dev <squad|voice>");
  const lab = resolveLab(labArg);
  if (!lab?.devLab || !lab.filter) {
    die(`Solo labs web: squad | voice (recibido: ${labArg})`);
  }

  const root = findRepoRoot();
  heading(`Arrancando Lab ${lab.number} — ${lab.name}`);
  console.log(c.dim(`  Ctrl+C para detener\n`));

  if (process.platform === "win32") {
    const script = path.join(root, "scripts", "dev.ps1");
    const child = spawn(
      "powershell",
      [
        "-NoProfile",
        "-ExecutionPolicy",
        "Bypass",
        "-File",
        script,
        "-Lab",
        lab.devLab,
      ],
      { cwd: root, stdio: "inherit", shell: false },
    );
    child.on("exit", (code) => process.exit(code ?? 0));
    return;
  }

  const steps: Array<{ args: string[]; label: string }> = [];
  if (lab.coreFilter) {
    steps.push({
      label: `build ${lab.coreFilter}`,
      args: [...PNPM_ARGS, "--filter", lab.coreFilter, "build"],
    });
  }
  steps.push({
    label: `dev ${lab.filter}`,
    args: [...PNPM_ARGS, "--filter", lab.filter, "dev"],
  });

  let index = 0;
  function runNext(): void {
    if (index >= steps.length) return;
    const step = steps[index++];
    const child = spawn(PNPM, step.args, { cwd: root, stdio: "inherit" });
    child.on("exit", (code) => {
      if (code !== 0) process.exit(code ?? 1);
      if (index < steps.length) runNext();
    });
  }
  runNext();
}
