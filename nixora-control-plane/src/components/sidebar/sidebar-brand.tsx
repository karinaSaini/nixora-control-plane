"use client";

import Image from "next/image";
import Link from "next/link";
import { useTheme } from "@/components/providers/theme-provider";

interface SidebarBrandProps {
  collapsed: boolean;
}

export function SidebarBrand({ collapsed }: SidebarBrandProps) {
  const { theme } = useTheme();

  const isLight =
    theme === "light" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: light)").matches);

  const logoSrc = collapsed
    ? isLight
      ? "/nixora-icon-light.svg"
      : "/nixora-icon.svg"
    : isLight
      ? "/nixora-logo-light.svg"
      : "/nixora-logo.svg";

  return (
    <Link
      href="/"
      aria-label="Nixora home"
      title="Nixora"
      className={`flex h-14 items-center overflow-hidden transition-all duration-300 ease-in-out ${
        collapsed ? "justify-center px-2" : "gap-2.5 px-5"
      }`}
    >
      <Image
        src={logoSrc}
        alt="Nixora"
        width={collapsed ? 32 : 132}
        height={32}
        priority
        className={`shrink-0 object-contain transition-all duration-300 ${
          collapsed ? "size-8" : "h-8 w-auto"
        }`}
      />
    </Link>
  );
}
