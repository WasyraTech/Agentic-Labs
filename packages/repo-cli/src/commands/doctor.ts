import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { webLabs } from "../labs.js";
import { findRepoRoot } from "../repo-root.js";
import { checkLabEnv, maskSecret } from "../utils/env-file.js";
import { c, fail, heading, ok, warn } from "../utils/terminal.js";

function getEnvValue(
  root: string,
  relPath: string,
  key: string,
): string | undefined {
  const full = path.join(root, relPath);
  if (!existsSync(full)) return undefined;
  for (const line of readFileSync(full, "utf8").split(/\r?\n/)) {
    const m = line.match(new RegExp(`^\\s*${key}\\s*=\\s*(.+)$`));
    if (m) return m[1].replace(/^["']|["']$/g, "").trim();
  }
  return undefined;
}

export function runDoctor(): void {
  const root = findRepoRoot();
  let issues = 0;

  heading("Entorno");
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  if (nodeMajor >= 20) {
    ok(`Node ${process.versions.node}`);
  } else {
    fail(`Node ${process.versions.node} — se requiere 20+`);
    issues++;
  }

  try {
    const pnpmVer = execSync("pnpm --version", { encoding: "utf8" }).trim();
    ok(`pnpm ${pnpmVer}`);
  } catch {
    warn("pnpm no en PATH — usa: npx pnpm@9.15.0 <cmd>");
  }

  heading("Gemini API (labs web)");
  for (const lab of webLabs()) {
    const env = checkLabEnv(root, lab);
    const label = `Lab ${lab.number} ${lab.shortName}`;
    if (!env.exists) {
      warn(`${label}: sin .env.local`);
      issues++;
      continue;
    }
    if (env.missingKeys.length || env.placeholderKeys.length) {
      warn(`${label}: GEMINI_API_KEY no configurada`);
      issues++;
      continue;
    }
    const raw = getEnvValue(root, env.path, "GEMINI_API_KEY");
    ok(`${label}: GEMINI_API_KEY ${maskSecret(raw ?? "")}`);
    const model = getEnvValue(root, env.path, "GEMINI_LIVE_MODEL");
    if (lab.id === "voice" && model) {
      console.log(c.dim(`         GEMINI_LIVE_MODEL=${model}`));
    }
  }

  heading("node_modules");
  if (existsSync(path.join(root, "node_modules"))) {
    ok("Dependencias instaladas (node_modules en raíz)");
  } else {
    warn("Ejecuta desde la raíz: npx pnpm@9.15.0 install");
    issues++;
  }

  console.log("");
  if (issues === 0) {
    ok("Doctor: todo listo para desarrollo");
  } else {
    console.log(
      c.yellow(`  ${issues} aviso(s). Corrige con: agentic-labs env init <lab>\n`),
    );
    process.exitCode = 1;
  }
}
