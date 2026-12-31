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

  const isDashboard = pathname.startsWith("/dashboard");

  return (
    <div className="min-h-screen text-ink">
      <header className="desktop-header-only fixed inset-x-0 top-0 z-30 border-b border-subtle bg-page/95 backdrop-blur-md">
        <div className="mx-auto grid h-[62px] w-full max-w-[1920px] grid-cols-[1fr_auto_1fr] items-center px-6">
          <div className="text-[38px] leading-none tracking-tight text-[#d0d0d0]" style={{ fontFamily: '"Times New Roman", serif' }}>
            SOFIA
          </div>

          <nav className="flex items-center gap-3 justify-self-center border-x border-subtle px-9">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                className={`interactive-backlight relative h-2.5 w-2.5 rounded-full transition-all ${
                  isActive(pathname, item.href)
                    ? "bg-[#f56be7] shadow-[0_0_0_2px_rgba(245,107,231,0.2)]"
                    : "bg-[#5c615c]"
                }`}
              >
                {isActive(pathname, item.href) ? (
                  <span className="absolute -bottom-2 left-1/2 h-0.5 w-2 -translate-x-1/2 rounded-full bg-[#f56be7]" />
                ) : null}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-self-end gap-1.5 text-xs">
            <button
              type="button"
              onClick={toggleTheme}
              className="interactive-backlight rounded-full border border-subtle px-3 py-2 text-ink-sub"
            >
              {theme === "dark" ? "라이트 모드" : "다크 모드"}
            </button>
            <button
              type="button"
              onClick={() => setLocale(locale === "ko" ? "ru" : "ko")}
              className="interactive-backlight rounded-full border border-subtle px-3 py-2 text-ink-sub"
            >
              {locale === "ko" ? "Русский" : "한국어"}
            </button>
            <label className="rounded-full border border-subtle px-3 py-2 text-ink-sub">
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
            <div className="ml-1 flex items-center gap-2 rounded-full border border-subtle px-2 py-1 text-[10px] text-ink-sub">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand text-ink-inverse">
                김
              </span>
              <span>
                <span className="block leading-none">김민수</span>
                <span className="block mt-0.5 text-[10px] leading-none">학생</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className={`mx-auto min-h-screen w-full px-4 pb-28 pt-6 xl:px-6 xl:pt-24 ${isDashboard ? "max-w-[1640px]" : "max-w-7xl"}`}>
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
