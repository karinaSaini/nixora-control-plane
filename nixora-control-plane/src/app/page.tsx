import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";

export default function Home() {
  return (
    <main className="flex min-h-screen bg-[#0B0B0D] text-white">
      <AppSidebar />

      <div className="min-w-0 flex-1">
        <AppTopbar />

        <section className="p-6 sm:p-8">
          <h1 className="text-2xl font-normal tracking-tight">Overview</h1>

          <p className="mt-2 text-sm font-normal text-[#A1A1AA]">
            Welcome to your Nixora Control Plane.
          </p>
        </section>
      </div>
    </main>
  );
}
