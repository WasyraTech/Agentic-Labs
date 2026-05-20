import { spawnSync } from "node:child_process";
import { resolveLab } from "../labs.js";
import { findRepoRoot } from "../repo-root.js";
import { c, die, heading, ok } from "../utils/terminal.js";

const PNPM = process.platform === "win32" ? "npx.cmd" : "npx";
const PNPM_ARGS = ["pnpm@9.15.0"];

function runFilterBuild(root: string, filter: string): void {
  console.log(c.dim(`  → ${filter}`));
  const r = spawnSync(PNPM, [...PNPM_ARGS, "--filter", filter, "build"], {
    cwd: root,
    stdio: "inherit",
  });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

export function runBuild(target?: string): void {
  const root = findRepoRoot();
  const key = (target ?? "all").toLowerCase();

  if (key === "all") {
    heading("Build completo (turbo)");
    const r = spawnSync(PNPM, [...PNPM_ARGS, "build"], { cwd: root, stdio: "inherit" });
    if (r.status !== 0) process.exit(r.status ?? 1);
    ok("Build terminado");
    return;
  }

  const lab = resolveLab(key);
  if (!lab) {
    die(`Destino desconocido: ${target}. Usa: all | squad | voice | cli`);
  }

  heading(`Build Lab ${lab.number} — ${lab.name}`);

  if (lab.id === "cli") {
    runFilterBuild(root, "@agentic-labs/repo-cli");
  } else if (lab.interface === "web") {
    if (lab.coreFilter) runFilterBuild(root, lab.coreFilter);
    if (lab.filter) runFilterBuild(root, lab.filter);
  }

  ok("Build terminado");
}
