"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import SourceBundleReady from "@/components/workloads/source-bundle-detail/SourceBundleReady";
import { AppLayout } from "@/components/layout/app-layout";
import { apiRequest } from "@/lib/api";

type SourceBundle = {
  id: string;
  workload_id: string;
  filename: string | null;
  checksum_sha256: string | null;
  project_root: string | null;
  size_bytes: number | null;
  uploaded_fields: {
    content_type: string | null;
    manifest: Record<string, unknown>;
    client_metadata: Record<string, unknown>;
  } | null;
  status: string;
  retryable: boolean;
  failure: {
    code: string;
    message: string;
  } | null;
  created_at: string | null;
  updated_at: string | null;
};

type GetSourceBundleResponse = {
  data: {
    source_bundle: SourceBundle;
  };
};

export default function SourceBundleDetailPage() {
  const params = useParams<{
    workloadId: string;
    sourceBundleId: string;
  }>();

  const router = useRouter();

  const [bundle, setBundle] = useState<SourceBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const workloadId = params.workloadId;
  const sourceBundleId = params.sourceBundleId;

  useEffect(() => {
    let cancelled = false;

    async function fetchSourceBundle() {
      setLoading(true);
      setError("");
      setBundle(null);

      try {
        const response = await apiRequest<GetSourceBundleResponse>(
          `/v1/source-bundles/${encodeURIComponent(sourceBundleId)}`,
          { method: "GET" },
        );

        const sourceBundle = response.data.source_bundle;

        if (sourceBundle.id !== sourceBundleId) {
          throw new Error("The server returned an unexpected source bundle.");
        }

        if (sourceBundle.workload_id !== workloadId) {
          throw new Error(
            "This source bundle does not belong to the selected workload.",
          );
        }

        if (!cancelled) {
          setBundle(sourceBundle);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load source bundle details.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchSourceBundle();

    return () => {
      cancelled = true;
    };
  }, [workloadId, sourceBundleId, retryCount]);

  const handleDeploy = () => {
    if (!bundle || bundle.status !== "verified") {
      return;
    }

    router.push(
      `/deployments/new?workload_id=${encodeURIComponent(bundle.workload_id)}&source_bundle_id=${encodeURIComponent(bundle.id)}`,
    );
  };

  return (
    <AppLayout>
      {loading ? (
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Loading source bundle details...
          </p>
        </div>
      ) : error ? (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
          <p className="text-sm text-destructive">{error}</p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="rounded-md border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            Try again
          </button>
        </div>
      ) : bundle ? (
        <SourceBundleReady
          workloadId={bundle.workload_id}
          bundleId={bundle.id}
          filename={bundle.filename}
          sizeBytes={bundle.size_bytes}
          checksumSha256={bundle.checksum_sha256}
          projectRoot={bundle.project_root}
          status={bundle.status}
          retryable={bundle.retryable}
          failure={bundle.failure}
          createdAt={bundle.created_at}
          updatedAt={bundle.updated_at}
          onDeploy={handleDeploy}
        />
      ) : null}
    </AppLayout>
  );
}
