"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AuthBranding } from "@/components/auth/auth-branding";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const showBranding =
    pathname === "/sign-in" || pathname === "/create-account";

  if (!showBranding) {
    return (
      <main className="min-h-dvh w-full bg-[#09090B] text-[#F4F4F5]">
        {children}
      </main>
    );
  }

  return (
    <main className="grid h-dvh w-full grid-cols-1 overflow-hidden bg-[#09090B] text-[#F4F4F5] lg:grid-cols-2">
      <div className="hidden h-dvh min-h-0 lg:block">
        <AuthBranding />
      </div>

      <div className="h-dvh min-h-0 overflow-y-auto">{children}</div>
    </main>
  );
}
