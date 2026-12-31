// Must match WorkloadEnvironment in the API gateway (schemas/workloads.py).
export const WORKLOAD_ENVIRONMENTS = [
  "preview",
  "dev",
  "staging",
  "qa",
  "prod",
  "uat",
] as const;

export type WorkloadEnvironment = (typeof WORKLOAD_ENVIRONMENTS)[number];
