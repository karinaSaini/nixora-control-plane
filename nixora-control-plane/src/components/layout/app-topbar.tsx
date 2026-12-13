"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/providers/theme-provider";
import { apiRequest } from "@/lib/api";

import {
  ChevronDown,
  CircleHelp,
  UserRound,
  CheckCircle2,
  Building2,
  Menu,
} from "lucide-react";

import { ProfileMenu } from "@/components/layout/profile-menu";

interface AppTopbarProps {
  onMenuClick: () => void;
  collapsed: boolean;
}

interface MeResponse {
  data: {
    active_organization: {
      id: string;
      name: string;
      role: string;
    } | null;
    organizations: {
      id: string;
      name: string;
      role: string;
    }[];
  };
}

export function AppTopbar({ onMenuClick, collapsed }: AppTopbarProps) {
  const router = useRouter();
  const { theme } = useTheme();

  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");
  const [organization, setOrganization] = useState("Loading organization...");

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const updateResolvedTheme = () => {
      setResolvedTheme(
        theme === "system" ? (mediaQuery.matches ? "dark" : "light") : theme,
      );
    };

    updateResolvedTheme();

    mediaQuery.addEventListener("change", updateResolvedTheme);

    return () => {
      mediaQuery.removeEventListener("change", updateResolvedTheme);
    };
  }, [theme]);

  useEffect(() => {
    async function loadOrganization() {
      const accessToken = sessionStorage.getItem("access_token");
      const userId = sessionStorage.getItem("user_id");

      if (!accessToken || !userId) {
        setOrganization("Your organization");
        return;
      }

      try {
        const response = await apiRequest<MeResponse>(
          `/v1/auth/me?user_id=${encodeURIComponent(userId)}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );

        const activeOrganization =
          response.data.active_organization ?? response.data.organizations[0];

        setOrganization(activeOrganization?.name ?? "Your organization");
      } catch {
        setOrganization("Your organization");
      }
    }

    loadOrganization();
  }, []);

  const mobileLogo =
    resolvedTheme === "light" ? "/nixora-icon-light.svg" : "/nixora-icon.svg";

  function handlePreferences() {
    router.push("/preferences");
  }

  return (
    <header
      className={`fixed top-0 z-40 flex h-19 w-full items-center justify-between border-b border-border bg-sidebar px-5 transition-[left,width] duration-300 ease-in-out sm:px-6 lg:px-8 ${
        collapsed
          ? "left-0 md:left-[4.75rem] md:w-[calc(100%-4.75rem)]"
          : "left-0 md:left-64 md:w-[calc(100%-16rem)]"
      }`}
    >
      {/* Mobile Header */}
      <div className="flex min-w-0 items-center gap-3 md:hidden">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-all duration-200 hover:bg-[#F2F2F2] hover:text-black dark:hover:bg-sidebar-accent dark:hover:text-sidebar-accent-foreground"
        >
          <Menu size={21} strokeWidth={1.8} />
        </button>

        <Image
          src={mobileLogo}
          alt="Nixora"
          width={36}
          height={36}
          priority
          className="size-9 shrink-0 object-contain"
        />
      </div>

      {/* Mobile Profile */}
      <div className="md:hidden">
        <ProfileMenu onPreferences={handlePreferences}>
          <button
            type="button"
            aria-label="User profile"
            title="User profile"
            className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#F2F2F2] hover:text-black dark:hover:bg-sidebar-accent dark:hover:text-sidebar-accent-foreground"
          >
            <UserRound size={18} strokeWidth={1.7} />
          </button>
        </ProfileMenu>
      </div>

      {/* Desktop Organization */}
      <div className="hidden min-w-0 items-center md:flex">
        <div className="min-w-0">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.13em] text-muted-foreground">
            Current organization
          </p>

          <button
            type="button"
            className="flex max-w-full items-center gap-2.5 text-[15px] font-medium text-foreground transition-colors hover:text-foreground/80"
          >
            <Building2
              size={17}
              strokeWidth={1.8}
              className="shrink-0 text-muted-foreground"
            />

            <span className="truncate">{organization}</span>

            <ChevronDown size={15} className="shrink-0 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Desktop Right Section */}
      <div className="hidden shrink-0 items-center gap-4 md:flex lg:gap-6">
        <div className="hidden items-center gap-2.5 sm:flex">
          <span className="size-2 rounded-full bg-[#7D57EF]" />
          <span className="text-[13px] font-medium text-muted-foreground">
            Production
          </span>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span className="text-[13px] font-medium text-muted-foreground">
            Operational
          </span>
        </div>

        <button
          type="button"
          aria-label="Help"
          title="Help"
          className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#F2F2F2] hover:text-black dark:hover:bg-sidebar-accent dark:hover:text-sidebar-accent-foreground"
        >
          <CircleHelp size={19} strokeWidth={1.8} />
        </button>

        <ProfileMenu onPreferences={handlePreferences}>
          <button
            type="button"
            aria-label="User profile"
            title="User profile"
            className="flex size-10 cursor-pointer items-center justify-center rounded-full text-foreground transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#F2F2F2] hover:text-black dark:hover:bg-sidebar-accent dark:hover:text-sidebar-accent-foreground"
          >
            <UserRound size={18} strokeWidth={1.7} />
          </button>
        </ProfileMenu>
      </div>
    </header>
  );
}
