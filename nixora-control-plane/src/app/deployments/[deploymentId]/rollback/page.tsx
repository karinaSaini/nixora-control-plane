"use client";

import { AppLayout } from "@/components/layout/app-layout";
import { ConfirmRollback } from "@/components/deployment-confirm-rollback/confirm-rollback";

export default function ConfirmRollbackPage() {
  return (
    <AppLayout>
      <ConfirmRollback />
    </AppLayout>
  );
}
