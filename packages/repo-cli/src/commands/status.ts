import { existsSync } from "node:fs";
import path from "node:path";
import { webLabs } from "../labs.js";
import { findRepoRoot } from "../repo-root.js";
import { checkLabEnv } from "../utils/env-file.js";
import { isPortListening } from "../utils/ports.js";
import { c, heading, ok, warn } from "../utils/terminal.js";

const WINDOWS_DEV_MIRROR = "C:\\dev\\Agentic-Labs";

export async function runStatus(): Promise<void> {
  const root = findRepoRoot();
  heading(`Raíz del monorepo`);
  console.log(`  ${root}`);

  if (process.platform === "win32") {
    heading("Windows / OneDrive");
    const onOneDrive = /OneDrive/i.test(root);
    if (onOneDrive) {
      warn(`Proyecto en OneDrive. \`dev\` usa mirror: ${WINDOWS_DEV_MIRROR}`);
      if (existsSync(WINDOWS_DEV_MIRROR)) {
        ok(`Mirror presente en ${WINDOWS_DEV_MIRROR}`);
      } else {
        warn("Mirror aún no creado (se genera al primer `dev squad|voice`)");
      }
    } else {
      ok("Ruta fuera de OneDrive — dev directo en esta carpeta");
    }
  }

  heading("Labs web");
  for (const lab of webLabs()) {
    const listening = lab.port ? await isPortListening(lab.port) : false;
    const env = checkLabEnv(root, lab);
    const portLabel = listening
      ? c.green(`: ${lab.port} ACTIVO`)
      : c.dim(`: ${lab.port} libre`);
    console.log(`\n  ${c.bold(`Lab ${lab.number}`)} — ${lab.name}`);
    console.log(`  URL     ${lab.url}  ${portLabel}`);
    console.log(`  App     ${lab.appDir}`);

    if (env.exists) {
      if (env.missingKeys.length === 0 && env.placeholderKeys.length === 0) {
        ok(`.env.local OK (${env.presentKeys.join(", ")})`);
      } else if (env.placeholderKeys.length) {
        warn(
          `.env.local con valores placeholder: ${env.placeholderKeys.join(", ")}`,
        );
      } else {
        warn(`.env.local falta: ${env.missingKeys.join(", ")}`);
      }
    } else {
      warn(`Sin ${env.path} — ejecuta: agentic-labs env init ${lab.shortName}`);
    }
  }

  heading("Lab 03 — CLI");
  ok("Repo CLI operativo (este comando)");
  console.log(c.dim("\n  Arrancar: agentic-labs dev squad | agentic-labs dev voice\n"));
}
