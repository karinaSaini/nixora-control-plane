import { Card, CardContent } from "@/components/ui/card";

export type WorkloadDetails = {
  name: string;
  environment: string;
  provider: string;
  runtime: string;
  revision: string;
};

type DeploymentWorkloadProps = {
  workload: WorkloadDetails;
};

export function DeploymentWorkload({ workload }: DeploymentWorkloadProps) {
  const rows = [
    ["Workload", workload.name],
    ["Environment", workload.environment],
    ["Provider / runtime", `${workload.provider} · ${workload.runtime}`],
    ["Configuration", workload.revision],
  ];

  return (
    <Card className="rounded-xl border border-[#E4E4E7] bg-white text-[#18181B] shadow-none dark:border-[#29292F] dark:bg-card dark:text-[#F4F4F5]">
      <CardContent className="p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-[15px] font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            Workload
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-[#666666] dark:text-[#85858F]">
            Pinned from workload configuration. Provider, runtime and
            environment can&apos;t be overridden here.
          </p>
        </div>

        <div className="divide-y divide-[#E4E4E7] dark:divide-[#29292F]">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] gap-3 py-3 first:pt-1 last:pb-1"
            >
              <span className="text-[13px] text-[#71717A] dark:text-[#85858F]">
                {label}
              </span>

              <span className="wrap-break-word text-[13px] font-medium text-[#18181B] dark:text-[#E4E4E7]">
                {value}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
