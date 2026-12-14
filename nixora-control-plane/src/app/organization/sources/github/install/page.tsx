import { AppLayout } from "@/components/layout/app-layout";
import { GitHubInstallationHandoff } from "@/components/organization/github-installation-handoff";

export default function GitHubInstallPage() {
  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <main className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-3xl">
            <GitHubInstallationHandoff />
          </div>
        </main>

        
      </div>
    </AppLayout>
  );
}
