"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, Clock3, Check, X } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiRequest } from "@/lib/api";

interface Member {
  organization_id: string;
  user_id: string;
  role: string;
  status: string;
  created_at: string;
  updated_at: string;
  user: {
    id: string;
    email: string;
    name: string | null;
    status: string;
    email_verified: boolean;
  };
}

interface MembersResponse {
  data: {
    memberships: Member[];
  };
}

function Placeholder({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-muted ${className}`} />;
}

function getInitials(name: string | null, email: string) {
  const value = name?.trim() || email;
  const parts = value.split(/[\s@._-]+/).filter(Boolean);

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function getStatusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
function getStatusClasses(status: string) {
  switch (status.toLowerCase()) {
    case "active":
      return "border-0 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";

    case "pending":
      return "border-0 bg-amber-500/10 text-amber-700 dark:text-amber-400";

    default:
      return "border-0 bg-muted text-muted-foreground";
  }
}

function StatusIcon({ status }: { status: string }) {
  const iconClass = " size-3.5 stroke-[2.8]";

  switch (status.toLowerCase()) {
    case "active":
      return <Check className={iconClass} />;

    case "pending":
      return <Clock3 className={iconClass} />;

    case "expired":
      return <X className={iconClass} />;

    default:
      return null;
  }
}

export function MembersTable({
  onLoadingChange,
}: {
  onLoadingChange: (loading: boolean) => void;
}) {
  const router = useRouter();

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMembers() {
      const accessToken = sessionStorage.getItem("access_token");
      const organizationId = sessionStorage.getItem("active_organization_id");

      if (!accessToken) {
        router.replace("/sign-in");
        return;
      }

      if (!organizationId) {
        setError("No active organization found.");
        setLoading(false);
        onLoadingChange(false);
        return;
      }

      try {
        const response = await apiRequest<MembersResponse>(
          `/v1/organizations/${encodeURIComponent(organizationId)}/memberships`,
          {
            method: "GET",
          },
        );

        setMembers(response.data.memberships);
      } catch (err) {
        console.error("Failed to load organization members:", err);
        setError("Unable to load organization members.");
      } finally {
        setLoading(false);
        onLoadingChange(false);
      }
    }

    loadMembers();
  }, [router, onLoadingChange]);

  const pendingCount = members.filter(
    (member) => member.status.toLowerCase() === "pending",
  ).length;

  return (
    <Card
      data-onboarding="organization-members"
      className="overflow-hidden rounded-xl border-border bg-card shadow-none"
    >
      {/* Header */}
      <CardHeader className="gap-4 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50">
              <Users className="size-4 text-muted-foreground" />
            </div>

            <div className="min-w-0 space-y-1">
              <CardTitle className="text-base font-semibold tracking-tight text-card-foreground sm:text-lg">
                Members and pending invitations
              </CardTitle>

              <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
                Manage the people who have access to this organization.
              </p>
            </div>
          </div>

          {!loading && !error && (
            <div className="flex shrink-0 items-center gap-2 sm:justify-end">
              <Badge
                variant="secondary"
                className="rounded-md border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-card-foreground"
              >
                {members.length} {members.length === 1 ? "Member" : "Members"}
              </Badge>

              {pendingCount > 0 && (
                <Badge
                  variant="secondary"
                  className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400"
                >
                  {pendingCount} Pending
                </Badge>
              )}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-0 pb-0">
        {/* Desktop and tablet table */}
        <div className="hidden overflow-x-auto border-t border-border sm:block">
          <Table>
            <TableHeader className="app-table-header">
              <TableRow className="app-table-row h-11 hover:bg-transparent">
                <TableHead className="h-11 px-6 text-[11px] font-semibold tracking-wider text-muted-foreground">
                  MEMBER
                </TableHead>

                <TableHead className="h-11 px-6 text-[11px] font-semibold tracking-wider text-muted-foreground">
                  ROLE
                </TableHead>

                <TableHead className="h-11 px-6 text-[11px] font-semibold tracking-wider text-muted-foreground">
                  MEMBERSHIP STATUS
                </TableHead>

                <TableHead className="h-11 px-6 text-[11px] font-semibold tracking-wider text-muted-foreground">
                  INVITATION EXPIRY
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <TableRow key={index} className="border-border/70">
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Placeholder className="size-10 shrink-0 rounded-full" />
                        <div className="min-w-0 space-y-2">
                          <Placeholder className="h-4 w-32" />
                          <Placeholder className="h-3 w-44 max-w-full" />
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-6 py-4">
                      <Placeholder className="h-6 w-20 rounded-md" />
                    </TableCell>

                    <TableCell className="px-6 py-4">
                      <Placeholder className="h-6 w-20 rounded-full" />
                    </TableCell>

                    <TableCell className="px-6 py-4">
                      <Placeholder className="h-4 w-24" />
                    </TableCell>
                  </TableRow>
                ))
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="px-6 py-10 text-center text-sm text-muted-foreground"
                  >
                    {error}
                  </TableCell>
                </TableRow>
              ) : members.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="px-6 py-10 text-center text-sm text-muted-foreground"
                  >
                    No members found.
                  </TableCell>
                </TableRow>
              ) : (
                members.map((member) => (
                  <TableRow
                    key={member.user_id}
                    className="border-border/70 transition-colors hover:bg-muted/30"
                  >
                    <TableCell className="px-6 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="size-10 shrink-0 rounded-full border border-border">
                          <AvatarFallback className="bg-muted text-xs font-semibold text-muted-foreground">
                            {getInitials(member.user.name, member.user.email)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0 space-y-1">
                          <p className="truncate text-sm font-medium text-card-foreground">
                            {member.user.name || "—"}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {member.user.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-6 py-4">
                      <Badge
                        variant="secondary"
                        className="rounded-md border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-card-foreground"
                      >
                        {member.role}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-6 py-4">
                      <Badge
                        variant="secondary"
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium shadow-none ${getStatusClasses(
                          member.status,
                        )}`}
                      >
                        <StatusIcon status={member.status} />
                        {getStatusLabel(member.status)}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-6 py-4 text-sm text-muted-foreground">
                      —
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile member layout */}
        <div className="border-t border-border sm:hidden">
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="space-y-4 border-b border-border/70 px-5 py-5"
              >
                <div className="flex items-center gap-3">
                  <Placeholder className="size-10 shrink-0 rounded-full" />

                  <div className="min-w-0 flex-1 space-y-2">
                    <Placeholder className="h-4 w-28" />
                    <Placeholder className="h-3 w-40 max-w-full" />
                  </div>

                  <Placeholder className="h-6 w-16 rounded-full" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Placeholder className="h-3 w-12" />
                    <Placeholder className="h-5 w-20" />
                  </div>

                  <div className="space-y-2">
                    <Placeholder className="h-3 w-28" />
                    <Placeholder className="h-4 w-16" />
                  </div>
                </div>
              </div>
            ))
          ) : error ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              {error}
            </p>
          ) : members.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              No members found.
            </p>
          ) : (
            members.map((member, index) => (
              <div
                key={member.user_id}
                className={`space-y-4 px-5 py-5 ${
                  index !== members.length - 1
                    ? "border-b border-border/70"
                    : ""
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-10 shrink-0 rounded-full border border-border">
                    <AvatarFallback className="bg-muted text-xs font-semibold text-muted-foreground">
                      {getInitials(member.user.name, member.user.email)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate text-sm font-medium text-card-foreground">
                      {member.user.name || "—"}
                    </p>

                    <p className="break-all text-xs text-muted-foreground">
                      {member.user.email}
                    </p>
                  </div>

                  <Badge
                    variant="secondary"
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium shadow-none ${getStatusClasses(
                      member.status,
                    )}`}
                  >
                    <StatusIcon status={member.status} />
                    {getStatusLabel(member.status)}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 rounded-lg border border-border/70 bg-muted/20 p-3.5">
                  <div className="min-w-0 space-y-1.5">
                    <p className="text-[10px] font-semibold tracking-wider text-muted-foreground">
                      ROLE
                    </p>

                    <p className="truncate text-sm font-medium text-card-foreground">
                      {member.role}
                    </p>
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <p className="text-[10px] font-semibold tracking-wider text-muted-foreground">
                      INVITATION EXPIRY
                    </p>

                    <p className="text-sm text-muted-foreground">—</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
