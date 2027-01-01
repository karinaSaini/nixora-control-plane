"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchAllApiDeployments } from "@/lib/api/deployments";

const MAX_SUCCESSFUL_DEPLOYMENTS = 3;
const MAX_TOTAL_DEPLOYMENTS = 10;

export function useDeploymentLimits() {
  const [loading, setLoading] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [requestVersion, setRequestVersion] = useState(0);

  const refresh = useCallback(() => setRequestVersion((version) => version + 1), []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const deployments = await fetchAllApiDeployments();
        const countable = deployments.filter((item) => item.deployment_kind !== "rollback");
        const succeeded = countable.filter((item) => item.status === "succeeded").length;
        const limited = succeeded >= MAX_SUCCESSFUL_DEPLOYMENTS || countable.length >= MAX_TOTAL_DEPLOYMENTS;

        if (active) {
          setBlocked(limited);
          setReason(succeeded >= MAX_SUCCESSFUL_DEPLOYMENTS
            ? "You've reached the limit of 3 successful deployments."
            : countable.length >= MAX_TOTAL_DEPLOYMENTS
              ? "You've reached the limit of 10 total deployments."
              : null);
        }
      } catch {
        // Fail closed so a temporary API error cannot bypass the deployment cap.
        if (active) {
          setBlocked(true);
          setReason("Unable to verify your deployment limit. Try again shortly.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [requestVersion]);

  return { loading, blocked, reason, refresh };
}
