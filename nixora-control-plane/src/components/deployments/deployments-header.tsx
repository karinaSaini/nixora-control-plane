"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeploymentLimits } from "@/hooks/use-deployment-limits";

export function DeploymentsHeader() {
  const router = useRouter();
  const { loading, blocked, reason } = useDeploymentLimits();

  return (
    <header data-onboarding="deployments-header" className="mb-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="app-page-heading text-2xl font-semibold tracking-tight">
            Deployments
          </h1>

          <p className="app-page-description mt-1.5 text-sm leading-6">
            Follow source, approvals and outcomes across your workloads.
          </p>
        </div>

        <Button
          type="button"
          disabled={loading || blocked}
          title={reason ?? undefined}
          onClick={() => router.push("/deployments/new")}
          className="btn-primary flex h-11 w-full cursor-pointer items-center justify-center gap-2 px-4 sm:w-auto"
        >
          <Plus className="size-4 shrink-0" />
          <span>New deployment</span>
        </Button>
      </div>
    </header>
  );
}
