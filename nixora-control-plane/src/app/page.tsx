import { AppLayout } from "@/components/layout/app-layout";
import ConsoleFooter from "@/components/layout/ConsoleFooter";

import { OverviewStats } from "@/components/overview/overview-stats";
import { NeedsAttention } from "@/components/overview/needs-attention";
import { QuickActions } from "@/components/overview/quick-actions";
import { RecentDeployments } from "@/components/overview/recent-deployments";
import { OverviewWorkloads } from "@/components/overview/overview-workloads";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <AppLayout>
      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        {/* Overview Header */}
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight text-[#F4F4F5]">
              Overview
            </h1>

            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Meridian Engineering · Production at a glance.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <Button
              variant="outline"
              className="h-9 cursor-pointer rounded-md border border-[#303036]  bg-[#222222] px-3 text-xs text-[#E4E4E7] shadow-none hover:border-[#45454D] hover:bg-white/6 hover:text-white"
            >
              View deployments
            </Button>

            <Button className="bt-primary h-9 cursor-pointer rounded-md border">
              Create workload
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

        {/* Footer */}
        <div className="mt-auto pt-8">
          <ConsoleFooter />
        </div>
      </section>
    </AppLayout>
  );
}
