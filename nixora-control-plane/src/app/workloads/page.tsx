import { AppLayout } from "@/components/layout/app-layout";
import { WorkloadsHeader } from "@/components/workloads/workloads-header";
import { WorkloadsList } from "@/components/workloads/workloads-list";

export default function WorkloadsPage() {
  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <WorkloadsHeader />

        <div className="mt-8 flex-1">
          <WorkloadsList />
        </div>

        <footer className="mt-10 flex items-center justify-between border-t border-white/[0.06] pt-5">
          <span className="text-[11px] text-[#71717A]">Nixora console</span>
          <span className="text-[10px] text-[#71717A]">All times UTC</span>
        </footer>
      </div>
    </AppLayout>
  );
}
