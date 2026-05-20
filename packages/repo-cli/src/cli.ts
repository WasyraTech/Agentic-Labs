#!/usr/bin/env node

import { runBuild } from "./commands/build.js";
import { runDev } from "./commands/dev.js";
import { runDoctor } from "./commands/doctor.js";
import { runEnvCheck, runEnvInit } from "./commands/env.js";
import { printHelp } from "./commands/help.js";
import { runLabs } from "./commands/labs.js";
import { runOpen } from "./commands/open.js";
import { runStatus } from "./commands/status.js";
import { runSync } from "./commands/sync.js";
import { fail } from "./utils/terminal.js";

const argv = process.argv.slice(2);
const [cmd, sub, ...rest] = argv;

async function main(): Promise<void> {
  try {
    switch (cmd ?? "help") {
      case "help":
      case "-h":
      case "--help":
        printHelp();
        break;

      case "labs":
        runLabs();
        break;

      case "status":
        await runStatus();
        break;

      case "doctor":
        runDoctor();
        break;

      case "env": {
        const action = sub ?? "check";
        if (action === "check") runEnvCheck(rest[0]);
        else if (action === "init") runEnvInit(rest[0]);
        else {
          fail(`Subcomando env desconocido: ${action}`);
          printHelp();
          process.exit(1);
        }
        break;
      }

      case "dev":
        runDev(sub);
        break;

      case "open":
        runOpen(sub);
        break;

      case "build":
        runBuild(sub);
        break;

      case "sync":
        runSync();
        break;

      default:
        fail(`Comando desconocido: ${cmd}`);
        printHelp();
        process.exit(1);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    fail(msg);
    process.exit(1);
  }
}

main();
