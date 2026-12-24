"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ApiWorkload } from "@/lib/api/workloads";

type DeploymentsHeaderProps = {
  workloads: ApiWorkload[];
  selectedWorkloadId: string;
  onWorkloadChange: (workloadId: string) => void;
};

export function DeploymentsHeader({
  workloads,
  selectedWorkloadId,
  onWorkloadChange,
}: DeploymentsHeaderProps) {
  const router = useRouter();

  return (
    <header className="mb-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="app-page-heading text-2xl font-semibold tracking-tight">
            Deployments
          </h1>

          <p className="app-page-description mt-1.5 text-sm">
            Follow source, approvals and outcomes across your workloads.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => router.push("/deployments/new")}
          className="btn-primary flex h-11 w-full cursor-pointer items-center justify-center gap-2 px-4 sm:w-auto"
        >
          <Plus className="size-4 shrink-0" />
          <span>New deployment</span>
        </Button>
      </div>

      <div className="mt-5">
        <Select
          value={selectedWorkloadId}
          onValueChange={(value) => onWorkloadChange(value ?? "all")}
        >
          <SelectTrigger
            size="default"
            className="!h-10 w-47.5 !min-w-47.5 rounded-md cursor-pointer border-[#29292F] bg-[#101012] px-3 text-sm font-medium text-[#E4E4E7] shadow-none hover:border-[#3F3F46] hover:bg-white/5 focus-visible:border-[#3F3F46] focus-visible:ring-0"
          >
            <SelectValue placeholder="Workload: All" className="cursor-pointer">
              {selectedWorkloadId === "all"
                ? "Workload: All"
                : workloads.find(
                    (workload) => workload.id === selectedWorkloadId,
                  )?.name}
            </SelectValue>
          </SelectTrigger>

          <SelectContent
            side="bottom"
            align="start"
            sideOffset={6}
            className="min-w-36 border-[#29292F] bg-[#101012] text-[#E4E4E7] cursor-pointer"
          >
            <SelectItem value="all" className="text-xs">
              Workload: All
            </SelectItem>

            {workloads.map((workload) => (
              <SelectItem
                key={workload.id}
                value={workload.id}
                className="text-xs"
              >
                {workload.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </header>
  );
}
