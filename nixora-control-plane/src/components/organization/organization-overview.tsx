"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, CheckCircle2, Info } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api";

interface Organization {
  id: string;
  name: string;
  slug: string;
  role: string;
  created_at: string;
}

interface OrganizationResponse {
  data: {
    organization: Organization;
  };
}

function Placeholder({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-muted ${className}`} />;
}

export function OrganizationOverview({
  onLoadingChange,
}: {
  onLoadingChange: (loading: boolean) => void;
}) {
  const router = useRouter();

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrganization() {
      const accessToken = sessionStorage.getItem("access_token");
      const organizationId = sessionStorage.getItem("active_organization_id");

      if (!accessToken) {
        router.replace("/sign-in");
        return;
      }

      if (!organizationId) {
        setLoading(false);
        onLoadingChange(false);
        return;
      }

      try {
        const response = await apiRequest<OrganizationResponse>(
          `/v1/organizations/${encodeURIComponent(organizationId)}`,
          {
            method: "GET",
          },
        );

        setOrganization(response.data.organization);
      } catch (error) {
        console.error("Failed to load organization:", error);
      } finally {
        setLoading(false);
        onLoadingChange(false);
      }
    }

    loadOrganization();
  }, [router, onLoadingChange]);

  const roleLabel = organization?.role
    ? organization.role.charAt(0).toUpperCase() + organization.role.slice(1)
    : "—";

  return (
    <Card
      data-onboarding="organization-overview"
      className="h-full overflow-hidden rounded-xl border-border bg-card shadow-none"
    >
      <CardContent className="space-y-5 p-5 sm:p-6">
        {/* Organization identity */}
        <div className="flex min-w-0 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50">
              <Building2 className="size-5 text-muted-foreground" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              {loading ? (
                <>
                  <Placeholder className="h-5 w-44 max-w-full" />
                  <Placeholder className="h-3 w-28" />
                </>
              ) : (
                <>
                  <h3 className="truncate text-lg font-semibold tracking-tight text-card-foreground">
                    {organization?.name ?? "Organization unavailable"}
                  </h3>

                  <p className="text-xs text-muted-foreground">
                    Organization workspace
                  </p>
                </>
              )}
            </div>
          </div>

          {!loading && organization && (
            <Badge className="shrink-0 gap-1.5 rounded-full border-0 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 shadow-none dark:text-emerald-400">
              <CheckCircle2 className="size-3.5 stroke-[2.5]" />
              Active
            </Badge>
          )}
        </div>

        {/* Organization details */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="min-w-0 space-y-2 rounded-xl border border-border bg-background p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Organization slug
            </p>

            {loading ? (
              <Placeholder className="h-4 w-32 max-w-full" />
            ) : (
              <p className="break-all text-sm font-medium text-card-foreground">
                {organization?.slug ?? "—"}
              </p>
            )}
          </div>

          <div className="min-w-0 space-y-2 rounded-xl border border-border bg-background p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Your role
            </p>

            {loading ? (
              <Placeholder className="h-4 w-20" />
            ) : (
              <p className="text-sm font-semibold text-card-foreground">
                {roleLabel}
              </p>
            )}
          </div>
        </div>

        {/* Active context */}
        <div className="min-w-0 space-y-2 rounded-xl border border-border bg-background p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Active organization context
          </p>

          {loading ? (
            <Placeholder className="h-4 w-44 max-w-full" />
          ) : (
            <p className="text-sm font-medium leading-5 text-card-foreground">
              {organization
                ? "Selected by your active membership"
                : "No active organization"}
            </p>
          )}
        </div>

        {/* API information */}
        <div className="flex items-start gap-3 pt-4">
          <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold text-card-foreground">
              Organization context only
            </p>

            <p className="text-xs leading-5 text-muted-foreground">
              Switching organizations is not available in the current API. This
              section identifies your current workspace; it is not a working
              switcher.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
