import { LABS } from "../labs.js";
import { c } from "../utils/terminal.js";

export function runLabs(): void {
  console.log(c.bold("\nAgentic Labs — laboratorios\n"));
  console.log(
    "  Lab  Nombre                    Interfaz   Ruta / uso",
  );
  console.log("  " + "─".repeat(72));
  for (const lab of LABS) {
    const iface =
      lab.interface === "web"
        ? `web :${lab.port}`
        : "CLI (terminal)";
    const target =
      lab.interface === "web" ? lab.url! : "agentic-labs <cmd>";
    console.log(
      `  ${lab.number}   ${lab.name.padEnd(24)}  ${iface.padEnd(10)}  ${lab.appDir}`,
    );
    if (lab.interface === "web") {
      console.log(c.dim(`       ${target}`));
    }
  }
  console.log(c.dim("\n  Alias: squad | voice | cli  (también 01, 02, 03, delivery, friday)\n"));
}
