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
  hasRetainedDeploymentHistory: boolean;
  hasRetainedSourceHistory: boolean;
  activeOperation?: {
    type: "Deployment";
    deploymentId: string;
    status: "In progress";
  };
}

export const workloads: Workload[] = [
  {
    id: "1",
    name: "checkout-api",
    type: "Backend API",
    environment: "Production",
    provider: "AWS / ECS",
    deployment: "dpl_0184",
    updatedAt: "Nov 2, 09:14",
    updatedTimestamp: new Date("2026-11-02T09:14:00Z").getTime(),
    status: "Ready",
    configurationRevision: 12,
    hasRetainedDeploymentHistory: true,
    hasRetainedSourceHistory: true,
    activeOperation: {
      type: "Deployment",
      deploymentId: "dpl_0187",
      status: "In progress",
    },
  },
  {
    id: "2",
    name: "storefront",
    type: "Frontend app",
    environment: "Production",
    provider: "Cloudflare",
    deployment: "dpl_0179",
    updatedAt: "Nov 1, 16:42",
    updatedTimestamp: new Date("2026-11-01T16:42:00Z").getTime(),
    status: "Ready",
    configurationRevision: 4,
    hasRetainedDeploymentHistory: true,
    hasRetainedSourceHistory: true,
    activeOperation: {
      type: "Deployment",
      deploymentId: "dpl_0186",
      status: "In progress",
    },
  },
  {
    id: "3",
    name: "order-worker",
    type: "Background worker",
    environment: "Production",
    provider: "AWS / ECS",
    deployment: "dpl_0176",
    updatedAt: "Nov 1, 11:08",
    updatedTimestamp: new Date("2026-11-01T11:08:00Z").getTime(),
    status: "Ready",
    configurationRevision: 12,
    hasRetainedDeploymentHistory: true,
    hasRetainedSourceHistory: true,
  },
  {
    id: "4",
    name: "catalog-sync",
    type: "Scheduled job",
    environment: "Staging",
    provider: "AWS / ECS",
    deployment: "dpl_0172",
    updatedAt: "Oct 31, 18:30",
    updatedTimestamp: new Date("2026-10-31T18:30:00Z").getTime(),
    status: "Ready",
    configurationRevision: 8,
    hasRetainedDeploymentHistory: true,
    hasRetainedSourceHistory: true,
  },
  {
    id: "5",
    name: "legacy-gateway",
    type: "Internal service",
    environment: "Staging",
    provider: "AWS / ECS",
    deployment: "—",
    updatedAt: "Oct 28, 12:10",
    updatedTimestamp: new Date("2026-10-28T12:10:00Z").getTime(),
    status: "Archived",
    configurationRevision: 6,
    archivedAt: "2026-10-28T12:10:00Z",
    hasRetainedDeploymentHistory: true,
    hasRetainedSourceHistory: true,
  },
  {
    id: "6",
    name: "payments-grpc",
    type: "gRPC service",
    environment: "Production",
    provider: "AWS / ECS",
    deployment: "dpl_0180",
    updatedAt: "Nov 2, 08:30",
    updatedTimestamp: new Date("2026-11-02T08:30:00Z").getTime(),
    status: "Ready",
    configurationRevision: 12,
    hasRetainedDeploymentHistory: true,
    hasRetainedSourceHistory: true,
  },
  {
    id: "7",
    name: "support-agent",
    type: "AI agent",
    environment: "Staging",
    provider: "AWS / ECS",
    deployment: "dpl_0178",
    updatedAt: "Nov 1, 10:20",
    updatedTimestamp: new Date("2026-11-01T10:20:00Z").getTime(),
    status: "Ready",
    configurationRevision: 5,
    hasRetainedDeploymentHistory: true,
    hasRetainedSourceHistory: true,
  },
  {
    id: "8",
    name: "commerce-platform",
    type: "Multi-service app",
    environment: "Production",
    provider: "AWS / ECS",
    deployment: "dpl_0175",
    updatedAt: "Oct 30, 15:45",
    updatedTimestamp: new Date("2026-10-30T15:45:00Z").getTime(),
    status: "Ready",
    configurationRevision: 10,
    hasRetainedDeploymentHistory: true,
    hasRetainedSourceHistory: true,
  },
  {
    id: "9",
    name: "empty-workload",
    type: "Internal service",
    environment: "Staging",
    provider: "AWS / ECS",
    deployment: "—",
    updatedAt: "Not updated",
    updatedTimestamp: 0,
    status: "Ready",
    hasRetainedDeploymentHistory: false,
    hasRetainedSourceHistory: false,
  },
  {
    id: "10",
    name: "source-history-test",
    type: "Backend API",
    environment: "Staging",
    provider: "AWS / ECS",
    deployment: "—",
    updatedAt: "Not updated",
    updatedTimestamp: 0,
    status: "Ready",
    hasRetainedDeploymentHistory: false,
    hasRetainedSourceHistory: true,
  },
];
