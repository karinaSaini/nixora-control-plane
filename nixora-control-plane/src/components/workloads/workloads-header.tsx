"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WorkloadsHeaderProps {
  showCreateButton?: boolean;
}

export function WorkloadsHeader({
  showCreateButton = true,
}: WorkloadsHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="app-page-heading text-2xl font-semibold tracking-tight">
          Workloads
        </h1>

        <p className="app-page-description mt-1.5 text-sm leading-relaxed">
          Configure your services and follow their releases.
        </p>
      </div>

      {showCreateButton && (
        <Button
          data-onboarding="workloads-create"
          type="button"
          onClick={() => router.push("/workloads/create")}
          className="btn-primary flex h-11 w-full cursor-pointer items-center justify-center gap-2 px-4 py-2 sm:w-auto"
        >
          <Plus className="size-4 shrink-0" />
          <span>Create workload</span>
        </Button>
      )}
    </div>
  );
}
