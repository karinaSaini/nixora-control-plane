"use client";

import { useRouter } from "next/navigation";
import { Plus, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DeploymentsHeader() {
  const router = useRouter();

  return (
    <header className="mb-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="app-table-muted mb-2 text-xs">Deployments</p>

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
        <button
          type="button"
          className="flex h-9 cursor-pointer items-center gap-2 rounded-md border border-[#29292F] bg-[#101012] px-3 text-xs font-medium text-[#E4E4E7] transition-colors hover:bg-white/5"
        >
          Workload: All
          <ChevronDown className="size-3.5 text-[#85858F]" />
        </button>
      </div>
    </header>
  );
}
