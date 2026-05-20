const supportsColor =
  process.stdout.isTTY &&
  process.env.NO_COLOR === undefined &&
  process.env.FORCE_COLOR !== "0";

export const c = {
  reset: (s: string) => (supportsColor ? `\x1b[0m${s}\x1b[0m` : s),
  bold: (s: string) => (supportsColor ? `\x1b[1m${s}\x1b[0m` : s),
  dim: (s: string) => (supportsColor ? `\x1b[2m${s}\x1b[0m` : s),
  green: (s: string) => (supportsColor ? `\x1b[32m${s}\x1b[0m` : s),
  yellow: (s: string) => (supportsColor ? `\x1b[33m${s}\x1b[0m` : s),
  red: (s: string) => (supportsColor ? `\x1b[31m${s}\x1b[0m` : s),
  cyan: (s: string) => (supportsColor ? `\x1b[36m${s}\x1b[0m` : s),
};

export function ok(msg: string): void {
  console.log(c.green(`  ✓ ${msg}`));
}

export function warn(msg: string): void {
  console.log(c.yellow(`  ! ${msg}`));
}

export function fail(msg: string): void {
  console.log(c.red(`  ✗ ${msg}`));
}

export function heading(msg: string): void {
  console.log(c.bold(c.cyan(`\n${msg}`)));
}

export function die(msg: string, code = 1): never {
  fail(msg);
  process.exit(code);
}
