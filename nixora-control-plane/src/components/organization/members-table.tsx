"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

  const getStatusLabel = (status: string) =>
    status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <Card className="overflow-hidden rounded-xl border-border bg-card shadow-none">
      <CardHeader className="px-5 pt-5 pb-2 sm:px-6 sm:pt-6">
        <CardTitle className="text-lg font-semibold tracking-tight text-card-foreground">
          Members and pending invitations
        </CardTitle>
      </CardHeader>

      <CardContent className="px-0 pb-0">
        {/* Desktop and tablet table */}
        <div className="hidden overflow-x-auto sm:block">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="h-11 px-6 text-[11px] font-medium tracking-wider text-muted-foreground">
                  NAME / EMAIL
                </TableHead>

                <TableHead className="h-11 px-6 text-[11px] font-medium tracking-wider text-muted-foreground">
                  ROLE
                </TableHead>

                <TableHead className="h-11 px-6 text-[11px] font-medium tracking-wider text-muted-foreground">
                  MEMBERSHIP
                </TableHead>

                <TableHead className="h-11 px-6 text-[11px] font-medium tracking-wider text-muted-foreground">
                  INVITATION EXPIRY
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="px-6 py-8 text-center text-sm text-muted-foreground"
                  >
                    Loading members...
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="px-6 py-8 text-center text-sm text-muted-foreground"
                  >
                    {error}
                  </TableCell>
                </TableRow>
              ) : members.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="px-6 py-8 text-center text-sm text-muted-foreground"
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
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-medium text-card-foreground">
                          {member.user.name || "—"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {member.user.email}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell className="px-6 py-4 text-sm text-card-foreground">
                      {member.role}
                    </TableCell>

                    <TableCell className="px-6 py-4">
                      <Badge
                        variant="secondary"
                        className={
                          member.status === "active"
                            ? "border-0 bg-transparent px-0 text-emerald-600 shadow-none dark:text-emerald-400"
                            : "border-0 bg-transparent px-0 text-amber-700 shadow-none dark:text-amber-400"
                        }
                      >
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
        <div className="sm:hidden">
          {loading ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
              Loading members...
            </p>
          ) : error ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
              {error}
            </p>
          ) : members.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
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
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <p className="truncate text-sm font-medium text-card-foreground">
                      {member.user.name || "—"}
                    </p>

                    <p className="break-all text-xs text-muted-foreground">
                      {member.user.email}
                    </p>
                  </div>

                  <Badge
                    variant="secondary"
                    className={
                      member.status === "active"
                        ? "shrink-0 border-0 bg-transparent px-0 text-emerald-600 shadow-none dark:text-emerald-400"
                        : "shrink-0 border-0 bg-transparent px-0 text-amber-700 shadow-none dark:text-amber-400"
                    }
                  >
                    {getStatusLabel(member.status)}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="min-w-0 space-y-1">
                    <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
                      ROLE
                    </p>

                    <p className="text-sm text-card-foreground">
                      {member.role}
                    </p>
                  </div>

                  <div className="min-w-0 space-y-1">
                    <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
                      INVITATION EXPIRY
                    </p>

                    <p className="text-sm text-muted-foreground">—</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Information note */}
        <div className="px-5 py-4 sm:px-6">
          <p className="text-xs leading-5 text-muted-foreground">
            No resend or revoke actions are available. A copy-invite action is
            shown only when the response explicitly provides a token or link.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
