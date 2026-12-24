"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { DeploymentsHeader } from "@/components/deployments/deployments-header";
import { DeploymentsTable } from "@/components/deployments/deployments-table";
import { fetchAllApiWorkloads, type ApiWorkload } from "@/lib/api/workloads";

export default function DeploymentsPage() {
  const [workloads, setWorkloads] = useState<ApiWorkload[]>([]);
  const [selectedWorkloadId, setSelectedWorkloadId] = useState("all");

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
        <DeploymentsHeader
          workloads={workloads}
          selectedWorkloadId={selectedWorkloadId}
          onWorkloadChange={setSelectedWorkloadId}
        />

        <DeploymentsTable
          workloads={workloads}
          selectedWorkloadId={selectedWorkloadId}
        />
      </section>
    </AppLayout>
  );
}
