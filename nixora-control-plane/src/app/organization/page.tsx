"use client";

import { AppLayout } from "@/components/layout/app-layout";
import { OrganizationHeader } from "@/components/organization/organization-header";
import { OrganizationOverview } from "@/components/organization/organization-overview";
import { InviteMemberForm } from "@/components/organization/invite-member-form";
import { MembersTable } from "@/components/organization/members-table";

export default function OrganizationPage() {
  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <OrganizationHeader activeTab="members" />

        <main className="mt-8 flex-1 space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <OrganizationOverview onLoadingChange={() => {}} />

            <InviteMemberForm />
          </div>

          <MembersTable onLoadingChange={() => {}} />
        </main>
      </div>
    </AppLayout>
  );
}
