"use client";

import { useParams } from "next/navigation";
import { AppLayout } from "@/components/layout/app-layout";
import { RollbackDetail } from "@/components/deployment-rollback-detail/rollback-detail";

export default function RollbackDetailPage() {
  const params = useParams<{ rollbackId: string }>();

  return (
    <AppLayout>
      <RollbackDetail rollbackId={params.rollbackId} />
    </AppLayout>
  );
}
