"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function WorkloadsHeader() {
  const router = useRouter();

  return (
    <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-normal tracking-tight text-[#F4F4F5]">
          Workloads
        </h1>

        <p className="mt-1.5 text-sm leading-relaxed text-[#85858F]">
          Configure your services and follow their releases.
        </p>
      </div>

      <Button
        type="button"
        onClick={() => router.push("/workloads/create")}
        className="btn-primary flex h-11 w-42.25 items-center cursor-pointer justify-center gap-2 rounded-md border border-[#EDEDED] px-4 py-2 text-sm font-medium"
      >
        <Plus className="size-4 shrink-0" />
        <span>Create workload</span>
      </Button>
    </div>
  );
}
