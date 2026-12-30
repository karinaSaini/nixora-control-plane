"use client";

import { useState, type ReactNode } from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";
import ConsoleFooter from "@/components/layout/ConsoleFooter";
import { FeedbackPrompt } from "@/components/layout/feedback-prompt";
import { OnboardingProvider } from "@/components/onboarding/onboarding-provider";
import { TourOverlay } from "@/components/onboarding/tour-overlay";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <OnboardingProvider>
      <main className="min-h-dvh bg-background text-foreground">
        <AppSidebar
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />

        <div
          className={`min-w-0 pt-19 transition-[margin] duration-300 ease-in-out ${
            collapsed ? "md:ml-19" : "md:ml-64"
          }`}
        >
          <AppTopbar
            onMenuClick={() => setMobileOpen(true)}
            collapsed={collapsed}
          />

          <FeedbackPrompt />

          {/* Main page content */}
          <div className="min-w-0 pb-16">{children}</div>

          {/* Fixed global footer */}
          <div
            className={`fixed bottom-0 left-0 right-0 z-30 h-14 border-t border-border bg-sidebar px-5 sm:px-6 lg:px-8 transition-[left] duration-300 ease-in-out ${
              collapsed ? "md:left-19" : "md:left-64"
            }`}
          >
            <ConsoleFooter />
          </div>
        </div>
      </main>

      <TourOverlay />
    </OnboardingProvider>
  );
}
