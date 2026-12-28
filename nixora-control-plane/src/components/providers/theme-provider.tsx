
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark" | "system";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  accountName: string;
  setAccountName: (name: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function applyTheme(theme: Theme) {
  const root = document.documentElement;

  const prefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches;

  const resolvedTheme =
    theme === "system" ? (prefersDark ? "dark" : "light") : theme;

  root.classList.remove("light", "dark");
  root.classList.add(resolvedTheme);
  root.style.colorScheme = resolvedTheme;
}

export function ThemeProvider({
  children,
  initialUserName = "",
  initialTheme = "dark",
}: {
  children: ReactNode;
  initialUserName?: string;
  initialTheme?: Theme;
}) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const [accountName, setAccountNameState] = useState(initialUserName);

  const setAccountName = useCallback((name: string) => {
    setAccountNameState(name);

    if (name.trim()) {
      document.cookie = `nixora_user_name=${encodeURIComponent(name)}; path=/; max-age=2592000; SameSite=Lax`;
    } else {
      document.cookie =
        "nixora_user_name=; path=/; max-age=0; SameSite=Lax";
    }
  }, []);

  useEffect(() => {
    applyTheme(initialTheme);
  }, [initialTheme]);

  useEffect(() => {
    if (theme !== "system") return;

    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    function handleSystemThemeChange() {
      applyTheme("system");
    }

    mediaQuery.addEventListener("change", handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, [theme]);

  const setTheme = useCallback((newTheme: Theme) => {
    const update = () => {
      localStorage.setItem("nixora-theme", newTheme);
      document.cookie = `nixora-theme=${newTheme}; path=/; max-age=31536000; SameSite=Lax`;
      applyTheme(newTheme);
      setThemeState(newTheme);
    };

    if (
      document.startViewTransition &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      document.startViewTransition(() => {
        flushSync(update);
      });
    } else {
      flushSync(update);
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{ theme, setTheme, accountName, setAccountName }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
