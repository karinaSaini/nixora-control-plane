"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info } from "lucide-react";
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

  const details = [
    {
      label: "Organization slug",
      value: loading ? "Loading..." : (organization?.slug ?? "—"),
    },
    {
      label: "Your role",
      value: loading
        ? "Loading..."
        : organization?.role
          ? organization.role.charAt(0).toUpperCase() +
            organization.role.slice(1)
          : "—",
    },
    {
      label: "Active context",
      value: organization
        ? "Selected by your active membership"
        : "No active organization",
    },
  ];

  return (
    <Card className="h-full overflow-hidden rounded-xl border-border bg-card shadow-none">
      <CardHeader className="space-y-1 px-5 py-5 sm:px-6">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Organization
        </p>

        <CardTitle className="text-lg font-semibold tracking-tight text-card-foreground sm:text-xl">
          {loading
            ? "Loading organization..."
            : (organization?.name ?? "Organization unavailable")}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6 p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {details.map((item) => (
            <div key={item.label} className="min-w-0 space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                {item.label}
              </p>

              <p className="wrap-break-word text-sm font-medium leading-6 text-card-foreground">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex gap-3 rounded-lg border border-border bg-muted/40 p-4 sm:p-5">
          <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-transparent">
            <Info className="size-4 text-[#D4D4D4] in-[.light]:text-[#404040]" />
          </div>

          <div className="min-w-0 space-y-1">
            <p className="text-sm font-medium text-card-foreground">
              Organization context only
            </p>

            <p className="text-sm leading-6 text-muted-foreground">
              Switching organizations is not available in the current API. This
              control identifies your current workspace; it is not a working
              switcher.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
