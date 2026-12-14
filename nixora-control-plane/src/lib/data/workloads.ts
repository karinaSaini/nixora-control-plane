export type WorkloadStatus = "Ready" | "Archived";

export interface Workload {
  id: string;
  name: string;
  type: string;
  environment: "Production" | "Staging";
  provider: string;
  deployment: string;
  updatedAt: string;
  updatedTimestamp: number;
  status: WorkloadStatus;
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
  },
  {
    id: "2",
    name: "storefront",
    type: "Frontend app",
    environment: "Production",
    provider: "AWS / ECS",
    deployment: "dpl_0179",
    updatedAt: "Nov 1, 16:42",
    updatedTimestamp: new Date("2026-11-01T16:42:00Z").getTime(),
    status: "Ready",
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
  },
];
