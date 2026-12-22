export type WorkloadStatus = "Ready" | "Archived";

export type WorkloadType =
  | "Backend API"
  | "Frontend app"
  | "gRPC service"
  | "Background worker"
  | "Scheduled job"
  | "AI agent"
  | "Internal service"
  | "Multi-service app";

export interface Workload {
  id: string;
  name: string;
  type: WorkloadType;
  environment: "Production" | "Staging";
  provider: string;
  deployment: string;
  updatedAt: string;
  updatedTimestamp: number;
  status: WorkloadStatus;
  configurationRevision?: number;
  archiveReason?: string;
  archivedAt?: string;
}
