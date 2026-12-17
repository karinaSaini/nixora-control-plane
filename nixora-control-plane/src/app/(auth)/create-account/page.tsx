import Image from "next/image";
import { Suspense } from "react";
import { CreateAccountForm } from "@/components/auth/create-account-form";

export default function CreateAccountPage() {
  return (
    <section className="relative flex min-h-full items-start justify-center overflow-hidden bg-[#F7F6FA] px-5 py-24 text-foreground sm:px-8 lg:px-10 xl:px-12 dark:bg-[#08070C]">
      {/* Subtle background depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(125,87,239,0.035),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_50%_35%,rgba(125,87,239,0.045),transparent_65%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-160">
        {/* Mobile Brand */}
        <div className="mb-10 flex items-center lg:hidden">
          <Image
            src="/nixora-logo-light.svg"
            alt="Nixora"
            width={140}
            height={56}
            priority
            className="h-7 w-auto object-contain dark:hidden"
          />

          <Image
            src="/nixora-logo.svg"
            alt="Nixora"
            width={140}
            height={56}
            priority
            className="hidden h-7 w-auto object-contain dark:block"
          />
        </div>

        <Suspense fallback={<div className="w-full" />}>
          <CreateAccountForm />
        </Suspense>
      </div>
    </section>
  );
}
