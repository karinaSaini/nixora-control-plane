"use client";

import { useCallback, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { OrganizationHeader } from "@/components/organization/organization-header";
import { OrganizationOverview } from "@/components/organization/organization-overview";
import { InviteMemberForm } from "@/components/organization/invite-member-form";
import { MembersTable } from "@/components/organization/members-table";
import { OrganizationPageSkeleton } from "@/components/organization/organization-page-skeleton";

export default function OrganizationPage() {
  const [overviewLoaded, setOverviewLoaded] = useState(false);
  const [membersLoaded, setMembersLoaded] = useState(false);

  const handleOverviewLoading = useCallback((loading: boolean) => {
    setOverviewLoaded(!loading);
  }, []);

  const handleMembersLoading = useCallback((loading: boolean) => {
    setMembersLoaded(!loading);
  }, []);

  const isPageLoading = !overviewLoaded || !membersLoaded;

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="relative flex-1">
          {/* Actual page stays mounted while loading */}
          <div
            className={isPageLoading ? "invisible" : "visible"}
            aria-hidden={isPageLoading}
          >
            <OrganizationHeader activeTab="members" />

            <main className="mt-8 flex-1 space-y-5">
              <div className="grid gap-5 lg:grid-cols-2">
                <OrganizationOverview onLoadingChange={handleOverviewLoading} />

                <InviteMemberForm />
              </div>

              <MembersTable onLoadingChange={handleMembersLoading} />
            </main>
          </div>

          {/* Skeleton overlays the page until both API calls finish */}
          {isPageLoading && (
            <div className="absolute inset-0 z-10">
              <OrganizationPageSkeleton />
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
