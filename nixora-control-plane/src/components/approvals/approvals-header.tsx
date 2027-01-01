"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

type ApprovalsHeaderProps = {
  loading: boolean;
  onRefresh: () => void;
};

export function ApprovalsHeader({ loading, onRefresh }: ApprovalsHeaderProps) {
  return (
    <header
      data-onboarding="approvals-header"
      className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <div className="flex items-center gap-2">
          <h1 className="app-page-heading text-2xl font-semibold tracking-tight ">
            Approvals
          </h1>
        </div>

        <p className="app-page-description mt-1.5 text-sm leading-6">
          Review and track deployment approval requests across your
          organization.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onRefresh}
        disabled={loading}
        className="h-10 cursor-pointer gap-2 btn-surface"
      >
        <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
        Refresh
      </Button>
    </header>
  );
}
