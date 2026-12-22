export type PreflightStatus =
  | "running"
  | "ready"
  | "warnings"
  | "blocking"
  | "stale"
  | "expired"
  | "failed";

export type PreflightCheckStatus =
  | "passed"
  | "warning"
  | "blocking"
  | "skipped";

export type PreflightSummary = {
  passed: number;
  warnings: number;
  blocking: number;
};

export type PreflightCheck = {
  id: string;
  title: string;
  description: string;
  status: PreflightCheckStatus;
  whatWeFound: string;
  whyItMatters: string;
  suggestedFix?: string;
  technicalDetails?: string;
};

export type DetectedConfiguration = {
  framework: string;
  packageManager: string;
  target: string;
  projectRoot: string;
  outputDirectory: string;
};

export type PreflightReportDetails = {
  reportId: string;
  ruleset: string;
  sourceFingerprint: string;
  schema: string;
  checkedAt: string;
};

export type PreflightReportData = {
  status: PreflightStatus;
  workload: string;
  environment: string;
  source: string;
  configRevision: string;
  options: string;
  configuration: DetectedConfiguration;
  summary?: PreflightSummary;
  checks: PreflightCheck[];
  limitations?: string[];
  details: PreflightReportDetails;
};
