import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { LabDefinition } from "../labs.js";

export interface EnvCheckResult {
  exists: boolean;
  path: string;
  missingKeys: string[];
  placeholderKeys: string[];
  presentKeys: string[];
}

const PLACEHOLDER_PATTERNS = [
  /^your-/i,
  /^tu-/i,
  /^xxx$/i,
  /^changeme$/i,
  /^replace/i,
  /^<.*>$/,
];

function parseEnvFile(content: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    map.set(key, value);
  }
  return map;
}

function isPlaceholder(value: string): boolean {
  if (!value || value.length < 8) return true;
  return PLACEHOLDER_PATTERNS.some((p) => p.test(value));
}

export function checkLabEnv(
  root: string,
  lab: LabDefinition,
): EnvCheckResult {
  const rel = lab.envPath ?? "";
  const filePath = path.join(root, rel);
  const result: EnvCheckResult = {
    exists: existsSync(filePath),
    path: rel,
    missingKeys: [],
    placeholderKeys: [],
    presentKeys: [],
  };

  if (!result.exists || lab.envKeys.length === 0) {
    result.missingKeys = [...lab.envKeys];
    return result;
  }

  const vars = parseEnvFile(readFileSync(filePath, "utf8"));
  for (const key of lab.envKeys) {
    const value = vars.get(key);
    if (!value) {
      result.missingKeys.push(key);
    } else if (isPlaceholder(value)) {
      result.placeholderKeys.push(key);
    } else {
      result.presentKeys.push(key);
    }
  }
  return result;
}

export function maskSecret(value: string): string {
  if (value.length <= 8) return "••••";
  return `${value.slice(0, 4)}…${value.slice(-4)}`;
}
