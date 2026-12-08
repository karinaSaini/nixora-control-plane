"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type Theme } from "@/components/providers/theme-provider";

const themes: {
  value: Theme;
  label: string;
  icon: typeof Sun;
}[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Choose theme"
      className="inline-flex items-center gap-1 rounded-lg border border-border bg-card/95 p-1 shadow-sm backdrop-blur-sm"
    >
      {themes.map(({ value, label, icon: Icon }) => {
        const isActive = theme === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-label={`${label} theme`}
            aria-pressed={isActive}
            title={label}
            className={`flex size-7 items-center justify-center rounded-md cursor-pointer transition-all duration-300 ease-out ${
              isActive
                ? "bg-accent text-accent-foreground shadow-sm"
                : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
            }`}
          >
            <Icon
              size={15}
              strokeWidth={1.8}
              className={`transition-transform duration-300 ease-out ${
                isActive
                  ? value === "light"
                    ? "rotate-45 scale-110"
                    : value === "dark"
                      ? "-rotate-12 scale-110"
                      : "scale-110"
                  : "rotate-0 scale-100"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
