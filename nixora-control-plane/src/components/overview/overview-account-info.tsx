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
  const [organization, setOrganization] = useState("Loading workspace...");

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

  return <>{organization} · Production at a glance.</>;
}
