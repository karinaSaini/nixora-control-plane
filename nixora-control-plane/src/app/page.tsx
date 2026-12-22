import { AppLayout } from "@/components/layout/app-layout";
import { OverviewStats } from "@/components/overview/overview-stats";
import { NeedsAttention } from "@/components/overview/needs-attention";
import { QuickActions } from "@/components/overview/quick-actions";
import { RecentDeployments } from "@/components/overview/recent-deployments";
import { OverviewWorkloads } from "@/components/overview/overview-workloads";
import { OverviewDeploymentsProvider } from "@/components/overview/overview-deployments-provider";

import { OverviewAccountInfo } from "@/components/overview/overview-account-info";

import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <AppLayout>
      <OverviewDeploymentsProvider>
        <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
          {/* Overview Header */}
          <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-medium tracking-tight text-foreground">
                Overview
              </h1>

              <p className="mt-1.5 text-sm text-muted-foreground">
                <OverviewAccountInfo />
              </p>
            </div>

            <div className="flex w-full items-center gap-3 sm:w-auto sm:gap-4">
              <Button
                variant="outline"
                className="btn-surface h-11 min-w-0 flex-1 cursor-pointer px-3 shadow-none sm:flex-none"
              >
                <Link href="/deployments">View deployments</Link>
              </Button>

              <Button className="btn-primary h-11 min-w-0 flex-1 cursor-pointer sm:flex-none">
                <Link href="/workloads/create">Create workload</Link>
              </Button>
            </div>
          </header>

          {/* Stats */}
          <div className="w-full">
            <OverviewStats />
          </div>

          {/* Main Dashboard Grid */}
          <div className="mt-5 grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
            {/* Left Column */}
            <div className="grid min-w-0 content-start gap-5">
              <NeedsAttention />
              <RecentDeployments />
            </div>

            {/* Right Column */}
            <div className="grid min-w-0 content-start gap-5">
              <QuickActions />
              <OverviewWorkloads />
            </div>
          </div>
        </section>
      </OverviewDeploymentsProvider>
    </AppLayout>
  );
}
