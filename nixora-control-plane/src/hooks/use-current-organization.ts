"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface MeResponse {
  data: {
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
  };
}

export type CurrentOrganization = {
  id: string;
  name: string;
  role: string;
};

let organizationRequest: {
  key: string;
  promise: Promise<CurrentOrganization | null>;
} | null = null;

async function fetchCurrentOrganization(
  accessToken: string,
  userId: string,
): Promise<CurrentOrganization | null> {
  const response = await apiRequest<MeResponse>(
    `/v1/auth/me?user_id=${encodeURIComponent(userId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  return (
    response.data.active_organization ?? response.data.organizations[0] ?? null
  );
}

export function useCurrentOrganization() {
  const [organization, setOrganization] = useState<CurrentOrganization | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadOrganization() {
      const accessToken = sessionStorage.getItem("access_token");
      const userId = sessionStorage.getItem("user_id");

      if (!accessToken || !userId) {
        if (active) setLoading(false);
        return;
      }

      const key = `${userId}:${accessToken}`;

      try {
        if (!organizationRequest || organizationRequest.key !== key) {
          const promise = fetchCurrentOrganization(accessToken, userId);
          organizationRequest = { key, promise };
        }

        const result = await organizationRequest.promise;

        if (active) setOrganization(result);
      } catch {
        if (active) setOrganization(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrganization();

    return () => {
      active = false;
    };
  }, []);

  return {
    organization,
    organizationName: organization?.name ?? "Your organization",
    loading,
  };
}
