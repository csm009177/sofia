"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ALL_ROLES, isRole, type Role } from "@/lib/rbac";
import { ROLE_COOKIE_KEY } from "@/lib/auth";

type ThemeMode = "light" | "dark";
type LocaleCode = "ko" | "ru";

type AppUiState = {
  theme: ThemeMode;
  locale: LocaleCode;
  role: Role;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLocale: (locale: LocaleCode) => void;
  setRole: (role: Role) => void;
};

const AppUiContext = createContext<AppUiState | undefined>(undefined);

const THEME_STORAGE_KEY = "sofia-theme";
const LOCALE_STORAGE_KEY = "sofia-locale";

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return "light";
  }

  const persisted = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (persisted === "dark" || persisted === "light") {
    return persisted;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getInitialLocale(): LocaleCode {
  if (typeof window === "undefined") {
    return "ko";
  }

  const persisted = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  if (persisted === "ko" || persisted === "ru") {
    return persisted;
  }

  return "ko";
}

function getInitialRole(): Role {
  if (typeof document === "undefined") {
    return "GUEST";
  }

  const roleCookie = document.cookie
    .split(";")
    .map((chunk) => chunk.trim())
    .find((chunk) => chunk.startsWith(`${ROLE_COOKIE_KEY}=`));

  if (!roleCookie) {
    return "GUEST";
  }

  const rawValue = decodeURIComponent(roleCookie.split("=")[1] ?? "");
  return isRole(rawValue) ? rawValue : "GUEST";
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [locale, setLocale] = useState<LocaleCode>(getInitialLocale);
  const [role, setRole] = useState<Role>(getInitialRole);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }, [locale]);

  useEffect(() => {
    if (!ALL_ROLES.includes(role)) {
      return;
    }

    document.cookie = `${ROLE_COOKIE_KEY}=${encodeURIComponent(role)}; path=/; max-age=2592000; SameSite=Lax`;
  }, [role]);

  const value = useMemo<AppUiState>(
    () => ({
      theme,
      locale,
      role,
      setTheme,
      toggleTheme: () => setTheme((current) => (current === "dark" ? "light" : "dark")),
      setLocale,
      setRole,
    }),
    [theme, locale, role],
  );

  return <AppUiContext.Provider value={value}>{children}</AppUiContext.Provider>;
}

export function useAppUi() {
  const context = useContext(AppUiContext);

  if (!context) {
    throw new Error("useAppUi must be used within AppProviders");
  }

  return context;
}
