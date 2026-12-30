import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import "./auth-theme.css";
import {
  ThemeProvider,
  type Theme,
} from "@/components/providers/theme-provider";
import { SessionExpiryHandler } from "@/components/auth/session-expiry-handler";
import { Toaster } from "sonner";
import { SidebarStateProvider } from "@/components/layout/sidebar-state-provider";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nixora | The Control Plane for AI-Generated Software & AI Agents",
  description:
    "Nixora is the control plane for AI-generated software and AI agents. Deploy applications, diagnose failures, and bring infrastructure workflows into one place.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();

  const savedUserName = cookieStore.get("nixora_user_name")?.value ?? "";
  const savedTheme = cookieStore.get("nixora-theme")?.value;

  const initialTheme: Theme =
    savedTheme === "light" || savedTheme === "dark" || savedTheme === "system"
      ? savedTheme
      : "dark";

  const initialResolvedTheme = initialTheme === "light" ? "light" : "dark";

  let initialUserName = "";

  try {
    initialUserName = decodeURIComponent(savedUserName);
  } catch {
    initialUserName = "";
  }

  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} h-full antialiased ${initialResolvedTheme}`}
      suppressHydrationWarning
    >
      <head>
        <Script id="nixora-theme-init" strategy="beforeInteractive">
          {`
            (function () {
              try {
                const savedTheme = ${JSON.stringify(initialTheme)};
                const prefersDark = window.matchMedia(
                  "(prefers-color-scheme: dark)"
                ).matches;

                const resolvedTheme =
                  savedTheme === "system"
                    ? (prefersDark ? "dark" : "light")
                    : savedTheme;

                const root = document.documentElement;
                root.classList.remove("light", "dark");
                root.classList.add(resolvedTheme);
                root.style.colorScheme = resolvedTheme;
              } catch {
                document.documentElement.classList.add("dark");
              }
            })();
          `}
        </Script>
      </head>

      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider
          initialUserName={initialUserName}
          initialTheme={initialTheme}
        >
          <SidebarStateProvider>
            <SessionExpiryHandler />
            {children}
            <Toaster
              position="top-right"
              duration={6000}
              closeButton
              richColors={false}
              theme="system"
              toastOptions={{
                classNames: {
                  toast:
                    "!w-[calc(100vw-32px)] sm:!w-[380px] !rounded-xl !border !border-[#303036] !bg-[#141414] !text-white !shadow-xl !shadow-black/10 !px-4 !py-3",
                  title: "!block !text-sm !font-semibold !text-white",
                  description: "!block !text-xs !leading-5 !text-[#a1a1aa]",
                  closeButton:
                    "!border-[#303036] !bg-[#1b1b20] !text-[#a1a1aa] hover:!text-white",
                  success: "!border-[#303036] !bg-[#141414]",
                  icon: "!text-[#45d483]",
                },
              }}
            />
          </SidebarStateProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
