"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import SourceBundleReady from "@/components/workloads/source-bundle-detail/SourceBundleReady";
import { AppLayout } from "@/components/layout/app-layout";

export default function SourceBundleDetailPage() {
  const params = useParams<{
    workloadId: string;
    sourceBundleId: string;
  }>();

  const [isDeploying, setIsDeploying] = useState(false);

  const handleDeploy = async () => {
    setIsDeploying(true);

    try {
      // TODO: Connect actual deployment API here.
      console.log("Deploy bundle:", params.sourceBundleId);
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <AppLayout>
      <SourceBundleReady
        organizationName="Your organization"
        workloadName={params.workloadId}
        bundleId={params.sourceBundleId}
        environment="Production"
        archiveName="source-bundle.zip"
        size="—"
        sha256="—"
        projectRoot="/"
        uploadedAt="—"
        onDeploy={handleDeploy}
        isDeploying={isDeploying}
      />
    </AppLayout>
  );
}
