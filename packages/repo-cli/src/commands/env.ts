import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { resolveLab, webLabs, type LabDefinition } from "../labs.js";
import { findRepoRoot } from "../repo-root.js";
import { checkLabEnv } from "../utils/env-file.js";
import { c, die, heading, ok, warn } from "../utils/terminal.js";

const SQUAD_TEMPLATE = `# Lab 01 — AI Delivery Squad
GEMINI_API_KEY=
# GEMINI_MODEL=gemini-3.1-flash-lite
`;

const VOICE_TEMPLATE = `# Lab 02 — Voice Command Center (Gemini Live)
GEMINI_API_KEY=
GEMINI_LIVE_MODEL=gemini-3.1-flash-live-preview
# Solo desarrollo si falla el token efímero:
VOICE_DEV_DIRECT_API_KEY=true
`;

function templateFor(lab: LabDefinition): string {
  if (lab.id === "squad") return SQUAD_TEMPLATE;
  if (lab.id === "voice") return VOICE_TEMPLATE;
  return "";
}

function readKeyFromEnvFile(filePath: string, key: string): string | undefined {
  if (!existsSync(filePath)) return undefined;
  for (const line of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const m = line.match(new RegExp(`^\\s*${key}\\s*=\\s*(.+)$`));
    if (m) {
      const v = m[1].replace(/^["']|["']$/g, "").trim();
      if (v && !/your-gemini|tu-api/i.test(v)) return v;
    }
  }
  return undefined;
}

function applySharedApiKey(root: string, content: string): string {
  const squadEnv = path.join(root, "apps/web-delivery-squad/.env.local");
  const key = readKeyFromEnvFile(squadEnv, "GEMINI_API_KEY");
  if (key) {
    return content.replace("GEMINI_API_KEY=", `GEMINI_API_KEY=${key}`);
  }
  return content;
}

export function runEnvCheck(labArg?: string): void {
  const root = findRepoRoot();
  const targets = labArg
    ? [resolveLab(labArg) ?? die(`Lab desconocido: ${labArg}`)]
    : webLabs();

  heading("Variables de entorno");
  for (const lab of targets) {
    if (!lab || lab.interface !== "web") continue;
    const env = checkLabEnv(root, lab);
    console.log(`\n  ${c.bold(`Lab ${lab.number}`)} — ${env.path}`);
    if (!env.exists) {
      warn("Archivo no encontrado");
      continue;
    }
    if (env.presentKeys.length) {
      ok(`Configurado: ${env.presentKeys.join(", ")}`);
    }
    if (env.placeholderKeys.length) {
      warn(`Placeholder: ${env.placeholderKeys.join(", ")}`);
    }
    if (env.missingKeys.length) {
      warn(`Falta: ${env.missingKeys.join(", ")}`);
    }
  }
  console.log("");
}

export function runEnvInit(labArg?: string): void {
  if (!labArg) die("Uso: agentic-labs env init <squad|voice>");
  const lab = resolveLab(labArg);
  if (!lab || lab.interface !== "web") {
    die(`Lab desconocido o sin .env: ${labArg}`);
  }

  const root = findRepoRoot();
  const dest = path.join(root, lab.envPath!);
  if (existsSync(dest)) {
    warn(`${lab.envPath} ya existe — no se sobrescribe`);
    runEnvCheck(lab.shortName);
    return;
  }

  let content = applySharedApiKey(root, templateFor(lab));
  writeFileSync(dest, content, "utf8");
  ok(`Creado ${lab.envPath}`);
  if (/GEMINI_API_KEY=\s*$/m.test(content)) {
    warn("Edita el archivo y pega tu GEMINI_API_KEY de AI Studio");
    console.log(c.dim("  https://aistudio.google.com/apikey"));
  } else {
    ok("GEMINI_API_KEY reutilizada desde Lab 01");
  }
  console.log("");
}
