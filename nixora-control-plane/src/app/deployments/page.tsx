import { AppLayout } from "@/components/layout/app-layout";

import { DeploymentsHeader } from "@/components/deployments/deployments-header";
import { DeploymentsTable } from "@/components/deployments/deployments-table";

export default function DeploymentsPage() {
  return (
    <AppLayout>
      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <DeploymentsHeader />

        <DeploymentsTable />
      </section>
    </AppLayout>
  );
}
