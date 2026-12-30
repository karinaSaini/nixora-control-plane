"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, CircleCheck, Clock, AlertTriangle, Ban } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ReferralBanner } from "@/components/referrals/referral-banner";
import {
  getReferralInvitations,
  type ReferralInvitation,
} from "@/lib/referrals";

type SentInvitationsProps = {
  refreshKey: number;
};

const PAGE_SIZE = 25;

const statusConfig = {
  pending_delivery: {
    label: "Pending",
    icon: Clock,
    color: "text-muted-foreground",
    bg: "bg-muted",
  },
  sent: {
    label: "Sent",
    icon: Mail,
    color: "text-[#A78BFA]",
    bg: "bg-[#A78BFA]/10",
  },
  delivery_failed: {
    label: "Not sent",
    icon: AlertTriangle,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  accepted: {
    label: "Signed up",
    icon: CircleCheck,
    color: "text-green-500",
    bg: "bg-green-500/10",
  },
  expired: {
    label: "Expired",
    icon: Clock,
    color: "text-muted-foreground",
    bg: "bg-muted",
  },
  revoked: {
    label: "Revoked",
    icon: Ban,
    color: "text-muted-foreground",
    bg: "bg-muted",
  },
} as const;

function StatusBadge({ status }: { status: ReferralInvitation["status"] }) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${config.color} ${config.bg}`}
    >
      <Icon size={13} />
      {config.label}
    </span>
  );
}

function formatInvitationDate(invitation: ReferralInvitation) {
  const dateValue = invitation.sent_at ?? invitation.created_at;
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function InvitationTableHeader() {
  return (
    <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-6 border-b border-border bg-muted px-5 py-3 sm:grid">
      <span className="text-xs font-medium text-muted-foreground">Email</span>
      <span className="text-xs font-medium text-muted-foreground">Date</span>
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
            <div className="flex items-center justify-between gap-4 sm:block">
              <span className="text-xs font-medium text-muted-foreground sm:hidden">
                Email
              </span>
              <Skeleton className="h-4 w-[65%] max-w-64 sm:w-[75%]" />
            </div>

            <div className="flex items-center justify-between gap-4 sm:block">
              <span className="text-xs font-medium text-muted-foreground sm:hidden">
                Date
              </span>
              <Skeleton className="h-4 w-28 max-w-[65%]" />
            </div>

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

export default function SentInvitations({ refreshKey }: SentInvitationsProps) {
  const [invitations, setInvitations] = useState<ReferralInvitation[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);

  const loadInvitations = useCallback(async () => {
    try {
      const result = await getReferralInvitations({
        limit: PAGE_SIZE,
      });

      setInvitations(result.items);
      setNextCursor(result.pagination.next_cursor);
      setHasMore(result.pagination.has_more);
      setHasError(false);
      setLoadMoreError(false);
    } catch (error) {
      console.error("Failed to load referral invitations:", error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
    void loadInvitations();
  }, [loadInvitations]);

  useEffect(() => {
    let cancelled = false;

    async function fetchInvitations() {
      try {
        const result = await getReferralInvitations({
          limit: PAGE_SIZE,
        });

        if (cancelled) return;

        setInvitations(result.items);
        setNextCursor(result.pagination.next_cursor);
        setHasMore(result.pagination.has_more);
        setHasError(false);
        setLoadMoreError(false);
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to load referral invitations:", error);
        setHasError(true);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchInvitations();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const handleLoadMore = useCallback(async () => {
    if (!nextCursor || isLoadingMore) return;

    setIsLoadingMore(true);
    setLoadMoreError(false);

    try {
      const result = await getReferralInvitations({
        limit: PAGE_SIZE,
        cursor: nextCursor,
      });

      setInvitations((current) => [...current, ...result.items]);
      setNextCursor(result.pagination.next_cursor);
      setHasMore(result.pagination.has_more);
    } catch (error) {
      console.error("Failed to load more referral invitations:", error);
      setLoadMoreError(true);
    } finally {
      setIsLoadingMore(false);
    }
  }, [nextCursor, isLoadingMore]);

  return (
    <div className="min-w-0 w-full">
      <Card
        data-onboarding="referral-sent-invitations"
        className="min-w-0 gap-0 bg-card"
      >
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
              description="Your referral code and invite form are still available."
              onRetry={handleRetry}
              className="mx-4 my-4 border-[#D9D9D9] bg-[#F2F2F2] text-[#171717] dark:border-[#333333] dark:bg-[#1A1A1A] dark:text-[#F2F2F2] [&_p]:text-inherit! sm:mx-5"
            />
          ) : invitations.length > 0 ? (
            <>
              <InvitationTableHeader />

              <div className="divide-y divide-border">
                {invitations.map((invitation) => (
                  <div
                    key={invitation.id}
                    className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-6 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center justify-between gap-4 sm:block">
                      <span className="shrink-0 text-xs font-medium text-muted-foreground sm:hidden">
                        Email
                      </span>

                      <span className="min-w-0 truncate text-right text-sm text-foreground sm:text-left">
                        {invitation.email}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:block">
                      <span className="shrink-0 text-xs font-medium text-muted-foreground sm:hidden">
                        Date
                      </span>

                      <span className="text-right text-sm text-muted-foreground sm:text-left">
                        {formatInvitationDate(invitation)}
                      </span>
                    </div>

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

          {!isLoading && !hasError && loadMoreError && (
            <ReferralBanner
              variant="load-error"
              title="Couldn’t load more invitations"
              description="Please try loading the next page again."
              onRetry={handleLoadMore}
              className="mx-4 my-4 sm:mx-5"
            />
          )}

          {!isLoading && !hasError && hasMore && (
            <div className="flex justify-center border-t border-border px-4 py-4">
              <Button
                data-onboarding="referral-load-more"
                type="button"
                variant="outline"
                size="sm"
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="h-9 px-4 text-xs cursor-pointer"
              >
                {isLoadingMore ? (
                  <>
                    <span className="mr-2 size-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                    Loading...
                  </>
                ) : (
                  "Load more"
                )}
              </Button>
            </div>
          )}
        </CardContent>

        <div className="border-t border-border px-4 py-4 sm:px-5">
          <p className="text-xs leading-5 text-muted-foreground">
            Invitation statuses are updated based on their delivery and signup
            progress.
          </p>
        </div>
      </Card>
    </div>
  );
}
