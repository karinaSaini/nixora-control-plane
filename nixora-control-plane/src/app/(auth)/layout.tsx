"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AuthBranding } from "@/components/auth/auth-branding";
import { ThemeToggle } from "@/components/auth/theme-toggle";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const showBranding =
    pathname === "/sign-in" ||
    pathname === "/mcp-sign-in" ||
    pathname === "/create-account";

  return (
    <div className="min-h-dvh w-full bg-background text-foreground">
      {showBranding ? (
        <main className="grid min-h-dvh w-full grid-cols-1 bg-background text-foreground lg:h-dvh lg:grid-cols-[42%_58%] lg:overflow-hidden">
          <div className="hidden h-dvh min-h-0 lg:block">
            <AuthBranding />
          </div>

          <div className="relative min-h-dvh min-w-0 lg:h-dvh lg:min-h-0 lg:overflow-y-auto">
            <div className="absolute right-5 top-5 z-20 sm:right-8 sm:top-7 lg:right-10 xl:right-12">
              <ThemeToggle />
            </div>

            {children}
          </div>
        </main>
      ) : (
        <main className="relative min-h-dvh w-full bg-background text-foreground">
          <div className="absolute right-5 top-5 z-20 sm:right-8 sm:top-7">
            <ThemeToggle />
          </div>

          {children}
        </main>
      )}
    </div>
  );
}
