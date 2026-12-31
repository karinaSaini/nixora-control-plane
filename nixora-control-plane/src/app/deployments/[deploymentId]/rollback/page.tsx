"use client";

import { AppLayout } from "@/components/layout/app-layout";
import { ConfirmRollback } from "@/components/deployment-confirm-rollback/confirm-rollback";

export default function ConfirmRollbackPage() {
  return (
    <AppLayout>
      <section className="w-full px-4 py-6 sm:px-6 sm:py-7">
        <ConfirmRollback />
      </section>
    </AppLayout>
  );
}
