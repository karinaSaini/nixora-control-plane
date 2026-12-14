import { AppLayout } from "@/components/layout/app-layout";
import { OrganizationHeader } from "@/components/organization/organization-header";
import { GitHubConnectionCard } from "@/components/organization/github-connection-card";
import { SourceConnections } from "@/components/organization/source-connections";

export default function SourceConnectionsPage() {
  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <OrganizationHeader
          activeTab="sources"
          title="Source connections"
          description="Source providers connected to Meridian Engineering. Connections are shared across the organization."
        />

        <main className="mt-8 grid flex-1 items-start gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <GitHubConnectionCard />
          <SourceConnections />
        </main>

        
      </div>
    </AppLayout>
  );
}
