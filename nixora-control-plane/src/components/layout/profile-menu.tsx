"use client";

import { useRouter } from "next/navigation";
import type { ReactElement } from "react";

import {
  UserRound,
  Settings,
  Palette,
  Bell,
  LifeBuoy,
  LogOut,
  ChevronRight,
  Check,
  Sun,
  Moon,
  Monitor,
  Gift,
} from "lucide-react";

import { useTheme, type Theme } from "@/components/providers/theme-provider";
import { apiRequest } from "@/lib/api";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ProfileMenuProps {
  children: ReactElement;
  onPreferences?: () => void;
  userName: string;
  userEmail: string;
}

const themeOptions: {
  value: Theme;
  label: string;
  icon: typeof Sun;
}[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function ProfileMenu({
  children,
  onPreferences,
  userName,
  userEmail,
}: ProfileMenuProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const currentTheme =
    themeOptions.find((option) => option.value === theme)?.label ?? "System";

  const avatarInitial = userName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  async function handleSignOut() {
    const accessToken = sessionStorage.getItem("access_token");
    const userId = sessionStorage.getItem("user_id");

    try {
      if (accessToken && userId) {
        await apiRequest(
          `/v1/auth/logout?user_id=${encodeURIComponent(userId)}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );
      }
    } catch (error) {
      console.error("Logout API request failed:", error);
    } finally {
      sessionStorage.removeItem("access_token");
      sessionStorage.removeItem("refresh_token");
      sessionStorage.removeItem("user_id");
      sessionStorage.removeItem("session_expires_at");

      router.replace("/sign-in");
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={children} />

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-64 rounded-xl border border-[#E4E4E7] bg-white p-2 text-[#18181B] shadow-2xl shadow-black/10 dark:border-[#303036] dark:bg-[#171719] dark:text-[#E4E4E7] dark:shadow-black/30"
      >
        {/* Account Header */}
        <div className="px-2 py-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#7D57EF]/20 bg-[#7D57EF]/10 text-sm font-semibold text-[#7D57EF] dark:text-[#A78BFA]">
              {avatarInitial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                {userName}
              </p>
              <p className="truncate text-xs text-[#85858F]">
                {userEmail || "Account information"}
              </p>
            </div>
          </div>
        </div>

        <DropdownMenuSeparator className="bg-[#E4E4E7] dark:bg-[#303036]" />

        {/* Account */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
            Account
          </DropdownMenuLabel>

          <DropdownMenuItem className="cursor-pointer gap-3 rounded-lg px-2 py-2.5 focus:bg-[#F0F0F4] focus:text-[#18181B] dark:focus:bg-[#29292F] dark:focus:text-white">
            <UserRound size={17} className="text-[#92929D]" />
            <span>Profile</span>
            <ChevronRight size={14} className="ml-auto text-[#71717A]" />
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={onPreferences}
            className="cursor-pointer gap-3 rounded-lg px-2 py-2.5 focus:bg-[#F0F0F4] focus:text-[#18181B] dark:focus:bg-[#29292F] dark:focus:text-white"
          >
            <Settings size={17} className="text-[#92929D]" />
            <span>Account settings</span>
            <ChevronRight size={14} className="ml-auto text-[#71717A]" />
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => router.push("/referrals")}
            className="cursor-pointer gap-3 rounded-lg px-2 py-2.5 focus:bg-[#F0F0F4] focus:text-[#18181B] dark:focus:bg-[#29292F] dark:focus:text-white"
          >
            <Gift size={17} className="text-[#92929D]" />
            <span>Refer</span>
            <ChevronRight size={14} className="ml-auto text-[#71717A]" />
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="bg-[#E4E4E7] dark:bg-[#303036]" />

        {/* Preferences */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
            Preferences
          </DropdownMenuLabel>

          <div className="flex items-center gap-3 px-2 py-2">
            <Palette size={17} className="text-[#92929D]" />
            <span className="text-sm text-[#3F3F46] dark:text-[#D4D4D8]">
              Appearance
            </span>
            <span className="ml-auto text-xs text-[#85858F]">
              {currentTheme}
            </span>
          </div>

          {themeOptions.map(({ value, label, icon: Icon }) => (
            <DropdownMenuItem
              key={value}
              onClick={(event) => {
                event.preventDefault();
                setTheme(value);
              }}
              className="cursor-pointer gap-3 rounded-lg py-2 pl-9 pr-2 text-[13px] focus:bg-[#F0F0F4] focus:text-[#18181B] dark:focus:bg-[#29292F] dark:focus:text-white"
            >
              <Icon size={15} className="text-[#92929D]" />
              <span>{label}</span>

              {theme === value && (
                <Check size={15} className="ml-auto text-[#A78BFA]" />
              )}
            </DropdownMenuItem>
          ))}

          <DropdownMenuItem className="cursor-pointer gap-3 rounded-lg px-2 py-2.5 focus:bg-[#F0F0F4] focus:text-[#18181B] dark:focus:bg-[#29292F] dark:focus:text-white">
            <Bell size={17} className="text-[#92929D]" />
            <span>Notifications</span>
            <ChevronRight size={14} className="ml-auto text-[#71717A]" />
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="bg-[#E4E4E7] dark:bg-[#303036]" />

        {/* Support */}
        <DropdownMenuItem className="cursor-pointer gap-3 rounded-lg px-2 py-2.5 focus:bg-[#F0F0F4] focus:text-[#18181B] dark:focus:bg-[#29292F] dark:focus:text-white">
          <LifeBuoy size={17} className="text-[#92929D]" />
          <span>Help & Support</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-[#E4E4E7] dark:bg-[#303036]" />

        {/* Session */}
        <DropdownMenuItem
          onClick={(event) => {
            event.preventDefault();
            void handleSignOut();
          }}
          className="cursor-pointer gap-3 rounded-lg px-2 py-2.5 text-red-500 focus:bg-red-500/10 focus:text-red-500 dark:text-red-400 dark:focus:bg-red-500/10 dark:focus:text-red-400"
        >
          <LogOut size={17} />
          <span>Sign out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
