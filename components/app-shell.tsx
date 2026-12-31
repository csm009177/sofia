"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode } from "react";
import { ALL_ROLES } from "@/lib/rbac";
import { useAppUi } from "@/components/app-providers";

type Copy = {
  navHome: string;
  navDashboard: string;
  navAdmin: string;
  navClass: string;
  roleLabel: string;
  themeLabel: string;
  deniedMessage: string;
};

const COPY_BY_LOCALE: Record<"ko" | "ru", Copy> = {
  ko: {
    navHome: "랜딩",
    navDashboard: "대시보드",
    navAdmin: "관리",
    navClass: "수업방",
    roleLabel: "권한",
    themeLabel: "테마",
    deniedMessage: "접근 권한이 없어 홈으로 이동되었습니다.",
  },
  ru: {
    navHome: "Лендинг",
    navDashboard: "Панель",
    navAdmin: "Админ",
    navClass: "Класс",
    roleLabel: "Роль",
    themeLabel: "Тема",
    deniedMessage: "У вас нет доступа. Перенаправлено на главную.",
  },
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname.startsWith(href);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { locale, role, setRole, theme, toggleTheme, setLocale } = useAppUi();
  const copy = COPY_BY_LOCALE[locale];

  const search = typeof window !== "undefined" ? window.location.search : "";
  const denied = search.includes("denied=1");

  const nav = [
    { href: "/", label: copy.navHome },
    { href: "/dashboard", label: copy.navDashboard },
    { href: "/classroom/demo", label: copy.navClass },
    { href: "/admin", label: copy.navAdmin },
  ];

  return (
    <div className="min-h-screen text-ink">
      <header className="desktop-header-only fixed inset-x-0 top-0 z-30 border-b border-subtle bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6">
          <div className="font-semibold tracking-wide">SOFIA</div>
          <nav className="flex items-center gap-2">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`interactive-backlight rounded-full px-3 py-2 text-sm transition-colors ${
                  isActive(pathname, item.href)
                    ? "bg-brand text-ink-inverse"
                    : "surface-backlight"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={toggleTheme}
              className="interactive-backlight rounded-full border border-subtle px-3 py-2"
            >
              {copy.themeLabel}: {theme === "dark" ? "Dark" : "Light"}
            </button>
            <button
              type="button"
              onClick={() => setLocale(locale === "ko" ? "ru" : "ko")}
              className="interactive-backlight rounded-full border border-subtle px-3 py-2"
            >
              {locale.toUpperCase()}
            </button>
            <label className="rounded-full border border-subtle px-3 py-2">
              {copy.roleLabel}
              <select
                className="ml-2 bg-transparent"
                value={role}
                onChange={(event) => setRole(event.target.value as (typeof ALL_ROLES)[number])}
              >
                {ALL_ROLES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      <main className="mx-auto min-h-screen w-full max-w-7xl px-4 pb-28 pt-6 xl:px-6 xl:pt-24">
        {denied ? (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
            {copy.deniedMessage}
          </div>
        ) : null}
        {children}
      </main>

      <div className="mobile-floating-only fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
        <div className="floating-hold flex w-full max-w-lg items-center justify-between gap-2 rounded-full border border-subtle bg-surface/95 p-2 shadow-xl backdrop-blur-md">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3 py-2 text-xs transition-transform ${
                isActive(pathname, item.href)
                  ? "bg-brand text-ink-inverse"
                  : "bg-surface-sub text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
