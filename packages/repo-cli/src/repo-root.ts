import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MONOREPO_NAME = "agentic-labs";

export function findRepoRoot(startDir = process.cwd()): string {
  let dir = path.resolve(startDir);
  const root = path.parse(dir).root;

  while (true) {
    const pkgPath = path.join(dir, "package.json");
    if (existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
          name?: string;
        };
        if (pkg.name === MONOREPO_NAME) return dir;
      } catch {
        /* ignore invalid package.json */
      }
    }
    if (dir === root) break;
    dir = path.dirname(dir);
  }

  const fromPackage = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
  );
  if (existsSync(path.join(fromPackage, "package.json"))) {
    const pkg = JSON.parse(
      readFileSync(path.join(fromPackage, "package.json"), "utf8"),
    ) as { name?: string };
    if (pkg.name === MONOREPO_NAME) return fromPackage;
  }

  throw new Error(
    "No se encontró la raíz del monorepo agentic-labs. Ejecuta desde el repo o un subdirectorio.",
  );
}
