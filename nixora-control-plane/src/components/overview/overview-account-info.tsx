"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

interface MeResponse {
  data: {
    user: {
      id: string;
      email: string;
      name: string | null;
      email_verified: boolean;
    };
    active_organization: {
      id: string;
      name: string;
      role: string;
    } | null;
    organizations: {
      id: string;
      name: string;
      role: string;
    }[];
    permissions: string[];
  };
}

export function OverviewAccountInfo() {
  const router = useRouter();
  const [organization, setOrganization] = useState<string | null>(null);

  useEffect(() => {
    async function loadAccount() {
      const accessToken = sessionStorage.getItem("access_token");
      const userId = sessionStorage.getItem("user_id");

      if (!accessToken || !userId) {
        router.replace("/sign-in");
        return;
      }

      try {
        const response = await apiRequest<MeResponse>(
          `/v1/auth/me?user_id=${encodeURIComponent(userId)}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );

        const activeOrganization =
          response.data.active_organization ?? response.data.organizations[0];

        setOrganization(activeOrganization?.name ?? "Your workspace");
      } catch {
        sessionStorage.removeItem("access_token");
        sessionStorage.removeItem("refresh_token");
        sessionStorage.removeItem("user_id");

        router.replace("/sign-in");
      }
    }

    loadAccount();
  }, [router]);

  if (organization === null) {
    return (
      <span
        className="inline-flex items-center gap-2"
        aria-label="Loading workspace"
        aria-busy="true"
      >
        <span className="inline-block h-3 w-28 animate-pulse rounded bg-muted/70" />
        <span className="inline-block h-3 w-36 animate-pulse rounded bg-muted/50" />
      </span>
    );
  }

  return <>{organization} · Production at a glance.</>;
}
