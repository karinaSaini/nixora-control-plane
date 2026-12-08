import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./auth-theme.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SessionExpiryHandler } from "@/components/auth/session-expiry-handler";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nixora Control Plane",
  description: "Nixora Control Plane",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <SessionExpiryHandler />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
