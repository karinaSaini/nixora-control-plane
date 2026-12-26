"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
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

let currentTheme: Theme = "dark";

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);

  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): Theme {
  return currentTheme;
}

function getServerSnapshot(): Theme {
  return "dark";
}

function getSavedTheme(): Theme {
  const savedTheme = localStorage.getItem("nixora-theme");

  return savedTheme === "light" ||
    savedTheme === "dark" ||
    savedTheme === "system"
    ? savedTheme
    : "dark";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  const resolvedTheme =
    theme === "system" ? (prefersDark ? "dark" : "light") : theme;

  root.classList.remove("light", "dark");
  root.classList.add(resolvedTheme);
  root.style.colorScheme = resolvedTheme;
}

function updateThemeStore(theme: Theme) {
  currentTheme = theme;
  listeners.forEach((listener) => listener());
}

export function ThemeProvider({
  children,
  initialUserName = "",
}: {
  children: ReactNode;
  initialUserName?: string;
}) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [accountName, setAccountNameState] = useState(initialUserName);

  const setAccountName = useCallback((name: string) => {
    setAccountNameState(name);

    if (name.trim()) {
      document.cookie = `nixora_user_name=${encodeURIComponent(name)}; path=/; max-age=2592000; SameSite=Lax`;
    } else {
      document.cookie = "nixora_user_name=; path=/; max-age=0; SameSite=Lax";
    }
  }, []);

  useEffect(() => {
    const initialTheme = getSavedTheme();

    applyTheme(initialTheme);
    updateThemeStore(initialTheme);
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (theme !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    function handleSystemThemeChange() {
      applyTheme("system");
    }

    mediaQuery.addEventListener("change", handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, [theme]);

  const setTheme = useCallback((newTheme: Theme) => {
    if (newTheme === currentTheme) return;

    const update = () => {
      localStorage.setItem("nixora-theme", newTheme);
      applyTheme(newTheme);
      updateThemeStore(newTheme);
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
