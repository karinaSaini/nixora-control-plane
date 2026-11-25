import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Nixora Control Plane",
  description: "Nixora Control Plane",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
      style={{ backgroundColor: "#000000", colorScheme: "dark" }}
    >
      <body
        className="min-h-full flex flex-col bg-background text-foreground"
        style={{ backgroundColor: "#000000" }}
      >
        {children}
      </body>
    </html>
  );
}
