export type ProductOutput = {
  userStory: string;
  acceptanceCriteria: string[];
  outOfScope: string[];
  assumptions: string[];
  openQuestions: string[];
};

export type QaOutput = {
  testScenarios: string[];
  criticalPaths: string[];
  regressionScope: string[];
  testDataNotes: string[];
};

export type ArchitectureOutput = {
  systemOverview: string;
  proposedComponents: string[];
  integrationPoints: string[];
  nonFunctionalRequirements: string[];
};

export type RiskItem = {
  risk: string;
  impact: "bajo" | "medio" | "alto";
  mitigation: string;
};

export type RiskOutput = {
  identifiedRisks: RiskItem[];
  complianceChecklist: string[];
  dependencies: string[];
};

export type TrackingEvent = {
  eventName: string;
  when: string;
  properties: string[];
};

export type AnalyticsOutput = {
  trackingEvents: TrackingEvent[];
  kpis: string[];
  successMetrics: string[];
  dashboardNotes: string[];
};

export type SquadAgentId =
  | "product"
  | "qa"
  | "architecture"
  | "risk"
  | "analytics";

export type SquadStep = {
  agent: SquadAgentId;
  status: "completed";
  durationMs: number;
};

export type SquadResult = {
  status: "completed";
  model: string;
  totalDurationMs: number;
  steps: SquadStep[];
  product: ProductOutput;
  qa: QaOutput;
  architecture: ArchitectureOutput;
  risk: RiskOutput;
  analytics: AnalyticsOutput;
};
