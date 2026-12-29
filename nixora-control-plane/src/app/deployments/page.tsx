"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppLayout } from "@/components/layout/app-layout";
import { DeploymentsHeader } from "@/components/deployments/deployments-header";
import { DeploymentsTable } from "@/components/deployments/deployments-table";
import { fetchAllApiWorkloads, type ApiWorkload } from "@/lib/api/workloads";

export default function DeploymentsPage() {
  const searchParams = useSearchParams();
  const limitMessage = searchParams.get("limit");
  const [workloads, setWorkloads] = useState<ApiWorkload[]>([]);
  const [loading, setLoading] = useState(true);
  const selectedWorkloadId = "all";

  useEffect(() => {
    let cancelled = false;

    async function loadWorkloads() {
      try {
        const data = await fetchAllApiWorkloads();

        if (!cancelled) {
          setWorkloads(data);
        }
      } catch (error) {
        console.error("Unable to load workloads:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadWorkloads();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AppLayout>
      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        {limitMessage && <DeploymentLimitToast message={limitMessage} />}
        <DeploymentsHeader />

        <DeploymentsTable
          workloads={workloads}
          selectedWorkloadId={selectedWorkloadId}
        />
      </section>
    </AppLayout>
  );
}

function DeploymentLimitToast({ message }: { message: string }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 4500);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;
  return (
    <div role="status" className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-foreground shadow-sm">
      {message}
    </div>
  );
}
