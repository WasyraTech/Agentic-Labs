/**
 * Captura screenshots para documentación.
 * Requiere Lab 01 en :3000 y Lab 02 en :3001.
 *
 *   node scripts/capture-screenshots.mjs
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "docs", "screenshots");

const MOCK_RESULT = {
  status: "completed",
  model: "gemini-3.1-flash-lite",
  totalDurationMs: 42000,
  steps: [
    { agent: "product", status: "completed", durationMs: 8000 },
    { agent: "qa", status: "completed", durationMs: 8500 },
    { agent: "architecture", status: "completed", durationMs: 9000 },
    { agent: "risk", status: "completed", durationMs: 8200 },
    { agent: "analytics", status: "completed", durationMs: 8300 },
  ],
  product: {
    userStory:
      "Como usuario de la app mobile quiero activar mi tarjeta con biometría para usarla de forma segura sin PIN.",
    acceptanceCriteria: [
      "Validación biométrica obligatoria antes de activar",
      "Fallback a OTP si biometría falla 3 veces",
      "Confirmación visual de tarjeta activa en menos de 5 s",
    ],
    outOfScope: ["Activación por web banking", "Tarjetas corporativas"],
    assumptions: ["SDK biométrico disponible en iOS 15+ y Android 10+"],
    openQuestions: ["¿Requiere KYC previo para tarjetas premium?"],
  },
  qa: {
    testScenarios: [
      "Activación exitosa con Face ID",
      "Rechazo por biometría inválida",
      "Timeout de sesión durante activación",
    ],
    criticalPaths: ["Onboarding → activación → primera compra"],
    regressionScope: ["Login", "Consulta de saldo", "Bloqueo de tarjeta"],
    testDataNotes: ["Usar sandbox de emisor con tarjetas de prueba"],
  },
  architecture: {
    systemOverview:
      "Flujo mobile → API Gateway → servicio de activación → core bancario con auditoría.",
    proposedComponents: [
      "Activation BFF",
      "Biometric verifier",
      "Card lifecycle service",
    ],
    integrationPoints: ["Core banking", "KYC provider", "Push notifications"],
    nonFunctionalRequirements: [
      "p95 < 2 s en activación",
      "Logs sin datos biométricos en claro",
    ],
  },
  risk: {
    identifiedRisks: [
      {
        risk: "Suplantación con deepfake en selfie",
        impact: "alto",
        mitigation: "Liveness check + score antifraude",
      },
      {
        risk: "Pico de tráfico en lanzamiento",
        impact: "medio",
        mitigation: "Auto-scaling en BFF y cola de activación",
      },
    ],
    complianceChecklist: ["PCI-DSS scope review", "GDPR consentimiento biométrico"],
    dependencies: ["Proveedor biométrico", "Equipo mobile release"],
  },
  analytics: {
    trackingEvents: [
      {
        eventName: "card_activation_started",
        when: "Usuario inicia flujo",
        properties: ["platform", "card_type"],
      },
      {
        eventName: "card_activation_completed",
        when: "Activación OK",
        properties: ["duration_ms", "method"],
      },
    ],
    kpis: ["Tasa de activación", "Tiempo medio de activación", "Tasa de abandono"],
    successMetrics: [">85% activación en primer intento", "<3% fraude reportado"],
    dashboardNotes: ["Panel diario para producto y riesgo"],
  },
};

const LAB01_TABS = [
  { id: "product", file: "tab-product.png", label: "Product" },
  { id: "qa", file: "tab-qa.png", label: "QA" },
  { id: "architecture", file: "tab-architecture.png", label: "Architecture" },
  { id: "risk", file: "tab-risk.png", label: "Risk" },
  { id: "analytics", file: "tab-analytics.png", label: "Analytics" },
];

async function waitForServer(url, attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (res.ok || res.status < 500) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`Servidor no disponible: ${url}`);
}

async function captureLab01(page) {
  const base = path.join(OUT, "lab01-delivery-squad");
  await mkdir(base, { recursive: true });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://127.0.0.1:3000", { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.screenshot({
    path: path.join(base, "workspace-empty.png"),
    fullPage: true,
  });

  await page.evaluate((result) => {
    sessionStorage.setItem(
      "agentic-labs-lab01-session-v2",
      JSON.stringify({
        featureDescription:
          "Quiero implementar activación de tarjeta con biometría en la app mobile.",
        platform: "React Native (iOS + Android)",
        domain: "Fintech / tarjetas",
        result,
      }),
    );
  }, MOCK_RESULT);

  await page.reload({ waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: path.join(base, "workspace-results.png"),
    fullPage: true,
  });

  for (const tab of LAB01_TABS) {
    await page.getByRole("tab", { name: tab.label }).click();
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(base, tab.file),
      fullPage: false,
    });
  }
}

async function captureLab02(page) {
  const base = path.join(OUT, "lab02-voice-command-center");
  await mkdir(base, { recursive: true });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://127.0.0.1:3001", { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForTimeout(600);
  await page.screenshot({
    path: path.join(base, "console-idle.png"),
    fullPage: true,
  });

  await page.evaluate(() => {
    const feed = document.querySelector("[data-transcript-feed]");
    if (!feed) return;
  });

  await page.screenshot({
    path: path.join(base, "console-controls.png"),
    fullPage: false,
    clip: { x: 0, y: 0, width: 1440, height: 720 },
  });
}

async function captureLab03Cli(page) {
  const base = path.join(OUT, "lab03-repo-cli");
  await mkdir(base, { recursive: true });
  const { spawnSync } = await import("node:child_process");
  const pnpm = process.platform === "win32" ? "npx.cmd" : "npx";
  const status = spawnSync(
    pnpm,
    ["pnpm@9.15.0", "cli", "status"],
    { cwd: ROOT, encoding: "utf8", shell: true },
  );
  const help = spawnSync(
    pnpm,
    ["pnpm@9.15.0", "cli", "help"],
    { cwd: ROOT, encoding: "utf8", shell: true },
  );
  const statusText = (status.stdout || "") + (status.stderr || "");
  const helpText = (help.stdout || "") + (help.stderr || "");
  const { writeFileSync } = await import("node:fs");
  writeFileSync(path.join(base, "cli-status.txt"), statusText, "utf8");
  writeFileSync(path.join(base, "cli-help.txt"), helpText, "utf8");

  const escape = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  await page.setViewportSize({ width: 900, height: 640 });
  await page.setContent(`<!DOCTYPE html><html><head><style>
    body{margin:0;background:#0d1117;color:#c9d1d9;font:13px/1.45 Consolas,Monaco,monospace;padding:24px}
    h2{color:#58a6ff;font-size:14px;margin:0 0 12px} pre{white-space:pre-wrap;margin:0}
  </style></head><body>
    <h2>agentic-labs help</h2><pre>${escape(helpText)}</pre>
  </body></html>`);
  await page.screenshot({ path: path.join(base, "cli-help.png") });
  await page.setContent(`<!DOCTYPE html><html><head><style>
    body{margin:0;background:#0d1117;color:#c9d1d9;font:13px/1.45 Consolas,Monaco,monospace;padding:24px}
    h2{color:#58a6ff;font-size:14px;margin:0 0 12px} pre{white-space:pre-wrap;margin:0}
  </style></head><body>
    <h2>agentic-labs status</h2><pre>${escape(statusText)}</pre>
  </body></html>`);
  await page.screenshot({ path: path.join(base, "cli-status.png") });
}

async function main() {
  await mkdir(OUT, { recursive: true });
  console.log("Esperando Lab 01 (:3000)...");
  await waitForServer("http://127.0.0.1:3000");
  console.log("Esperando Lab 02 (:3001)...");
  await waitForServer("http://127.0.0.1:3001");

  const browser = await chromium.launch();
  const page = await browser.newPage();

  console.log("Capturando Lab 01...");
  await captureLab01(page);
  console.log("Capturando Lab 02...");
  await captureLab02(page);

  console.log("Capturando Lab 03 (CLI)...");
  await captureLab03Cli(page);

  await browser.close();
  console.log(`Listo → ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
