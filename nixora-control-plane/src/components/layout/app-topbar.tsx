"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/providers/theme-provider";
import { apiRequest } from "@/lib/api";

import {
  CircleHelp,
  Building2,
  Menu,
  ChevronDown,
  Compass,
} from "lucide-react";
import { ProfileMenu } from "@/components/layout/profile-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useOnboarding } from "@/components/onboarding/onboarding-provider";

interface MeResponse {
  data: {
    user: {
      id: string;
      email: string;
      name: string | null;
      email_verified: boolean;
    };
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
    permissions: string[];
  };
}

export function AppTopbar({
  onMenuClick,
  collapsed,
}: {
  onMenuClick: () => void;
  collapsed: boolean;
}) {
  const router = useRouter();
  const { theme, accountName, setAccountName } = useTheme();
  const { replayTour } = useOnboarding();

  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");
  const [organization, setOrganization] = useState("Loading organization...");
  const [userEmail, setUserEmail] = useState("");

  const userName = accountName || "Account";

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
    async function loadAccount() {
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

        const user = response.data.user;
        const activeOrganization =
          response.data.active_organization ?? response.data.organizations[0];

        setAccountName(
          user.name?.trim() || user.email.split("@")[0] || "Account",
        );
        setUserEmail(user.email);
        setOrganization(activeOrganization?.name ?? "Your organization");
      } catch {
        setOrganization("Your organization");
        setUserEmail("");
      }
    }

    loadAccount();
  }, [setAccountName]);

  const mobileLogo =
    resolvedTheme === "light" ? "/nixora-icon-light.svg" : "/nixora-icon.svg";

  function handlePreferences() {
    router.push("/preferences");
  }

  const avatarInitial = userName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <header
      className={`fixed top-0 z-40 flex h-[72px] w-full items-center justify-between border-b border-border bg-sidebar px-5 transition-[left,width] duration-300 ease-in-out sm:px-7 lg:px-8 ${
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
          className="flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-200 hover:bg-accent hover:text-foreground"
        >
          <Menu size={20} strokeWidth={1.8} />
        </button>

        <Image
          src={mobileLogo}
          alt="Nixora"
          width={36}
          height={36}
          priority
          className="size-9 shrink-0 object-contain"
        />

        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-foreground transition-colors hover:bg-accent">
            <CircleHelp size={18} strokeWidth={1.8} />
            <span>Help</span>
            <ChevronDown size={13} className="text-muted-foreground" />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="start"
            sideOffset={8}
            className="w-64 rounded-xl border border-border bg-popover p-2 shadow-xl"
          >
            <div className="px-3 py-3">
              <p className="text-sm font-semibold text-foreground">
                How can we help?
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Explore Nixora and learn how to use this page.
              </p>
            </div>

            <div className="my-1 h-px bg-border" />

            <DropdownMenuItem
              onClick={replayTour}
              className="cursor-pointer gap-3 rounded-lg px-3 py-3"
            >
              <Compass size={18} className="shrink-0 text-[#B4A0FF]" />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">Take a product tour</span>
                <span className="text-xs text-muted-foreground">
                  Explore this page step by step.
                </span>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Mobile Profile */}
      <div className="md:hidden">
        <ProfileMenu
          onPreferences={handlePreferences}
          userName={userName}
          userEmail={userEmail}
        >
          <button
            type="button"
            aria-label="User profile"
            title={userName}
            className="flex size-10 items-center justify-center rounded-full border border-[#7D57EF]/20 bg-[#7D57EF]/10 text-sm font-semibold text-[#A78BFA] transition-colors duration-200 hover:bg-[#7D57EF]/20"
          >
            {avatarInitial}
          </button>
        </ProfileMenu>
      </div>

      {/* Desktop Organization */}
      <div className="hidden min-w-0 items-center md:flex">
        <div className="min-w-0">
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
            Current organization
          </p>

          <div className="flex min-w-0 items-center gap-2.5">
            <Building2
              size={16}
              strokeWidth={1.8}
              className="shrink-0 text-muted-foreground"
            />

            <span className="truncate text-[14px] font-semibold tracking-[-0.01em] text-foreground">
              {organization}
            </span>
          </div>
        </div>
      </div>

      {/* Desktop Right Section */}
      <div className="hidden shrink-0 items-center gap-5 md:flex lg:gap-6">
        {/* Help */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-10 min-w-[132px] cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-accent">
            <CircleHelp size={17} strokeWidth={1.8} />
            <span>Help & Guide</span>
            <ChevronDown size={12} className="text-muted-foreground" />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={10}
            className="w-64 rounded-xl border border-border bg-popover p-2 shadow-xl"
          >
            <div className="px-3 py-3">
              <p className="text-sm font-semibold text-foreground">
                How can we help?
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Explore Nixora and learn how to use this page.
              </p>
            </div>

            <div className="my-1 h-px bg-border" />

            <DropdownMenuItem
              onClick={replayTour}
              className="cursor-pointer gap-3 rounded-lg px-3 py-3"
            >
              <Compass size={18} className="shrink-0 text-[#B4A0FF]" />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">Take a product tour</span>
                <span className="text-xs text-muted-foreground">
                  Explore this page step by step.
                </span>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {/* Profile */}
        <ProfileMenu
          onPreferences={handlePreferences}
          userName={userName}
          userEmail={userEmail}
        >
          <button
            type="button"
            aria-label="User profile"
            title={userName}
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#7D57EF]/20 bg-[#7D57EF]/10 text-sm font-semibold text-[#A78BFA] transition-colors duration-200 hover:border-[#7D57EF]/40 hover:bg-[#7D57EF]/20"
          >
            {avatarInitial}
          </button>
        </ProfileMenu>
      </div>
    </header>
  );
}
