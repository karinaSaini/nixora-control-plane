"use client";

import { useState } from "react";
import { Mail, CircleCheck, Clock, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ReferralBanner } from "@/components/referrals/referral-banner";

const invitations = [
  {
    email: "s•••@acme.io",
    sent: "Dec 9, 2026",
    status: "Requested",
  },
  {
    email: "j•••@northwind.dev",
    sent: "Dec 4, 2026",
    status: "Signed up",
  },
  {
    email: "p•••@contoso.io",
    sent: "Nov 12, 2026",
    status: "Expired",
  },
  {
    email: "m•••@fabrikam.co",
    sent: "Nov 10, 2026",
    status: "Not sent",
  },
] as const;

function StatusBadge({ status }: { status: string }) {
  const styles = {
    Requested: {
      icon: Mail,
      color: "text-muted-foreground",
      bg: "bg-muted",
    },
    "Signed up": {
      icon: CircleCheck,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    Expired: {
      icon: Clock,
      color: "text-muted-foreground",
      bg: "bg-muted",
    },
    "Not sent": {
      icon: AlertTriangle,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
  };

  const config = styles[status as keyof typeof styles];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${config.color} ${config.bg}`}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}

function InvitationTableHeader() {
  return (
    <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-6 border-b border-border bg-muted px-5 py-3 sm:grid">
      <span className="text-xs font-medium text-muted-foreground">Email</span>
      <span className="text-xs font-medium text-muted-foreground">Sent</span>
      <span className="text-xs font-medium text-muted-foreground">Status</span>
    </div>
  );
}

function InvitationSkeleton() {
  return (
    <div className="w-full">
      <InvitationTableHeader />

      <div className="divide-y divide-border">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="grid grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-6 sm:px-5"
          >
            {/* Email */}
            <div className="flex items-center justify-between gap-4 sm:block">
              <span className="text-xs font-medium text-muted-foreground sm:hidden">
                Email
              </span>
              <Skeleton className="h-4 w-[65%] max-w-64 sm:w-[75%]" />
            </div>

            {/* Sent */}
            <div className="flex items-center justify-between gap-4 sm:block">
              <span className="text-xs font-medium text-muted-foreground sm:hidden">
                Sent
              </span>
              <Skeleton className="h-4 w-28 max-w-[65%]" />
            </div>

            {/* Status */}
            <div className="flex items-center justify-between gap-4 sm:block">
              <span className="text-xs font-medium text-muted-foreground sm:hidden">
                Status
              </span>
              <Skeleton className="h-6 w-28 max-w-[65%] rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SentInvitations() {
  const [showInvitations, setShowInvitations] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleRetry = async () => {
    setIsLoading(true);
    setHasError(false);

    // Temporary loading simulation
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setIsLoading(false);
    setHasError(false);
  };

  return (
    <div className="min-w-0 w-full">
      <Card className="min-w-0 gap-0 bg-card">
        <CardHeader className="flex flex-col gap-3 border-b border-border px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            <CardTitle className="text-sm font-semibold">
              Sent invitations
            </CardTitle>

            <CardDescription className="mt-1 text-xs leading-5 sm:text-sm">
              Track the status of your referral invitations.
            </CardDescription>
          </div>

          <span className="w-fit text-xs font-medium text-[#A78BFA]">
            Optional
          </span>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <InvitationSkeleton />
          ) : hasError ? (
            <ReferralBanner
              variant="load-error"
              title="We couldn’t load your invitations"
              description="Your referral code and the invite form still work."
              onRetry={handleRetry}
              className="mx-4 my-4 border-[#D9D9D9] bg-[#F2F2F2] text-[#171717] dark:border-[#333333] dark:bg-[#1A1A1A] dark:text-[#F2F2F2] [&_p]:text-inherit! sm:mx-5"
            />
          ) : showInvitations ? (
            <>
              {/* Actual Invitations Header */}
              <InvitationTableHeader />

              {/* Invitation Rows */}
              <div className="divide-y divide-border">
                {invitations.map((invitation) => (
                  <div
                    key={invitation.email}
                    className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-6 sm:px-5"
                  >
                    {/* Email */}
                    <div className="flex min-w-0 items-center justify-between gap-4 sm:block">
                      <span className="shrink-0 text-xs font-medium text-muted-foreground sm:hidden">
                        Email
                      </span>
                      <span className="min-w-0 truncate text-right text-sm text-foreground sm:text-left">
                        {invitation.email}
                      </span>
                    </div>

                    {/* Sent */}
                    <div className="flex items-center justify-between gap-4 sm:block">
                      <span className="shrink-0 text-xs font-medium text-muted-foreground sm:hidden">
                        Sent
                      </span>
                      <span className="text-right text-sm text-muted-foreground sm:text-left">
                        {invitation.sent}
                      </span>
                    </div>

                    {/* Status */}
                    <div className="flex items-center justify-between gap-4 sm:block">
                      <span className="shrink-0 text-xs font-medium text-muted-foreground sm:hidden">
                        Status
                      </span>
                      <StatusBadge status={invitation.status} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center px-4 py-10 text-center sm:py-12">
              <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-muted">
                <Mail size={20} className="text-muted-foreground" />
              </div>

              <h3 className="text-sm font-medium text-foreground">
                No invitations yet
              </h3>

              <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
                Invitations you send appear here.
              </p>
            </div>
          )}
        </CardContent>

        <div className="border-t border-border px-4 py-4 sm:px-5">
          <p className="text-xs leading-5 text-muted-foreground">
            Invitations are tracked here once they have been sent.
          </p>
        </div>
      </Card>

      {/* Temporary testing controls - remove after API integration */}
      <div className="mt-3 flex flex-col gap-3 px-1 sm:flex-row sm:flex-wrap sm:gap-x-5 sm:gap-y-3">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={isLoading}
            onChange={(e) => {
              setIsLoading(e.target.checked);
              if (e.target.checked) setHasError(false);
            }}
            className="size-3.5 shrink-0 cursor-pointer accent-[#7D57EF]"
          />
          Show loading state (testing only)
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={showInvitations}
            onChange={(e) => setShowInvitations(e.target.checked)}
            className="size-3.5 shrink-0 cursor-pointer accent-[#7D57EF]"
          />
          Show demo invitations (testing only)
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={hasError}
            onChange={(e) => {
              setHasError(e.target.checked);
              if (e.target.checked) setIsLoading(false);
            }}
            className="size-3.5 shrink-0 cursor-pointer accent-[#7D57EF]"
          />
          Show error state (testing only)
        </label>
      </div>
    </div>
  );
}
