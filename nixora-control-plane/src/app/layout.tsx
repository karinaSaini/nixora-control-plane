import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./auth-theme.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SessionExpiryHandler } from "@/components/auth/session-expiry-handler";
import { Toaster } from "sonner";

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

  let initialUserName = "";

  try {
    initialUserName = decodeURIComponent(savedUserName);
  } catch {
    initialUserName = "";
  }

  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider initialUserName={initialUserName}>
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
        </ThemeProvider>
      </body>
    </html>
  );
}
