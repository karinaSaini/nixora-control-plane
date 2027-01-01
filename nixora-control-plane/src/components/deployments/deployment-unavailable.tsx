import Link from "next/link";
import { ArrowLeft, ChevronDown } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export function DeploymentUnavailable() {
  return (
    <section className="w-full min-w-0">
      {/* Page Heading */}
      <div className="mb-5">
        <p className="text-xs text-[#71717A] sm:text-sm dark:text-[#92929B]">
          Deployments / Unavailable record
        </p>

        <h1 className="app-page-heading mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          Deployment unavailable
        </h1>

        <p className="app-page-description mt-2 text-sm leading-6">
          The requested deployment could not be found in your organization.
        </p>
      </div>

      {/* Error State Card */}
      <Card className="flex min-h-122.5 w-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#E4E4E7] bg-white p-0 text-[#18181B] shadow-none dark:border-[#29292F] dark:bg-card dark:text-[#F4F4F5]">
        <CardContent className="flex flex-1 flex-col p-0">
          {/* Main Content */}
          <div className="flex flex-1 flex-col items-center justify-center px-5 py-16 text-center sm:px-10">
            {/* Error Code */}
            <p className="font-mono text-4xl font-medium tracking-tight text-[#71717A] sm:text-5xl dark:text-[#A1A1AA]">
              404
            </p>

            {/* Message */}
            <div className="mt-7 max-w-xl">
              <h2 className="text-xl font-semibold tracking-tight text-[#18181B] sm:text-2xl dark:text-[#F4F4F5]">
                This deployment isn&apos;t available
              </h2>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#666666] dark:text-[#92929B]">
                The link may be outdated, or this record may not be available to
                your organization. You can return to your deployments without
                losing your current session.
              </p>
            </div>

            {/* Actions */}
            <div className="mt-8 flex flex-col items-center gap-6">
              <Link
                href="/deployments"
                className="btn-primary inline-flex h-11 min-w-28 items-center justify-center gap-2 rounded-md px-5 text-sm font-medium"
              >
                <ArrowLeft className="size-4" />
                Back to deployments
              </Link>

              <p className="text-sm leading-6 text-[#666666] dark:text-[#92929B]">
                Looking for checkout-api? Open{" "}
                <Link
                  href="/workloads"
                  className="font-medium text-[#18181B] underline underline-offset-4 transition-colors hover:text-[#52525B] dark:text-[#E4E4E7] dark:hover:text-white"
                >
                  Workloads
                </Link>{" "}
                to find its retained deployment history.
              </p>
            </div>
          </div>

          {/* Support Details */}
          <div className="border-t border-[#E4E4E7] px-5 py-4 dark:border-[#29292F] sm:px-6">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm text-[#71717A] transition-colors hover:text-[#18181B] [&::-webkit-details-marker]:hidden dark:text-[#92929B] dark:hover:text-[#E4E4E7]">
                <span>Support details</span>

                <ChevronDown className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180" />
              </summary>

              <div className="mt-4 rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-4 dark:border-white/6 dark:bg-white/2">
                <p className="text-sm leading-6 text-[#52525B] dark:text-[#A1A1AA]">
                  The requested deployment record is unavailable in the current
                  organization. Check the deployment link and organization
                  context. If this issue continues, contact your support team.
                </p>
              </div>
            </details>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
