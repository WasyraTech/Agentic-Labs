export type LabId = "squad" | "voice" | "cli";

export interface LabDefinition {
  id: LabId;
  number: string;
  name: string;
  shortName: string;
  interface: "web" | "cli";
  appDir: string;
  port?: number;
  url?: string;
  filter?: string;
  coreFilter?: string;
  envPath?: string;
  envKeys: string[];
  aliases: string[];
  devLab?: "delivery" | "voice";
}

export const LABS: LabDefinition[] = [
  {
    id: "squad",
    number: "01",
    name: "AI Delivery Squad",
    shortName: "squad",
    interface: "web",
    appDir: "apps/web-delivery-squad",
    port: 3000,
    url: "http://127.0.0.1:3000",
    filter: "web-delivery-squad",
    coreFilter: "@agentic-labs/agents-core",
    envPath: "apps/web-delivery-squad/.env.local",
    envKeys: ["GEMINI_API_KEY"],
    aliases: ["01", "delivery", "squad", "delivery-squad"],
    devLab: "delivery",
  },
  {
    id: "voice",
    number: "02",
    name: "Voice Command Center",
    shortName: "voice",
    interface: "web",
    appDir: "apps/web-voice-command-center",
    port: 3001,
    url: "http://127.0.0.1:3001",
    filter: "web-voice-command-center",
    coreFilter: "@agentic-labs/voice-core",
    envPath: "apps/web-voice-command-center/.env.local",
    envKeys: ["GEMINI_API_KEY"],
    aliases: ["02", "voice", "friday"],
    devLab: "voice",
  },
  {
    id: "cli",
    number: "03",
    name: "Repo CLI",
    shortName: "cli",
    interface: "cli",
    appDir: "packages/repo-cli",
    envKeys: [],
    aliases: ["03", "cli", "repo"],
  },
];

export function resolveLab(input?: string): LabDefinition | undefined {
  if (!input) return undefined;
  const key = input.toLowerCase();
  return LABS.find(
    (l) =>
      l.id === key ||
      l.shortName === key ||
      l.number === key ||
      l.aliases.includes(key),
  );
}

export function webLabs(): LabDefinition[] {
  return LABS.filter((l) => l.interface === "web");
}
