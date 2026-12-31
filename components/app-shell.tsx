"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode } from "react";
import { useAppUi } from "@/components/app-providers";

type Copy = {
  navHome: string;
  navDashboard: string;
  navAdmin: string;
  navClass: string;
  deniedMessage: string;
};

const COPY_BY_LOCALE: Record<"ko" | "ru", Copy> = {
  ko: {
    navHome: "랜딩",
    navDashboard: "대시보드",
    navAdmin: "관리",
    navClass: "수업방",
    deniedMessage: "접근 권한이 없어 홈으로 이동되었습니다.",
  },
  ru: {
    navHome: "Лендинг",
    navDashboard: "Панель",
    navAdmin: "Админ",
    navClass: "Класс",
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
  const { locale, toggleTheme, setLocale } = useAppUi();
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
    <div className="min-h-screen bg-page text-ink">
      {/* Desktop header: logo left, globe right — matches reference exactly */}
      <header className="desktop-header-only fixed inset-x-0 top-0 z-30 bg-page">
        <div className="mx-auto flex h-[76px] w-full max-w-[1280px] items-center justify-between px-7">
          <Link
            href="/"
            className="text-[32px] leading-none tracking-wide text-[#c8c8c8]"
            style={{ fontFamily: '"Times New Roman", Georgia, serif' }}
          >
            SOFIA
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="interactive-backlight flex h-9 w-9 items-center justify-center rounded-full text-[#c8c8c8]"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setLocale(locale === "ko" ? "ru" : "ko")}
              aria-label="Switch language"
              className="interactive-backlight rounded-full px-2 py-1 text-xs text-[#c8c8c8]"
            >
              {locale === "ko" ? "RU" : "KO"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto min-h-screen w-full max-w-[1280px] px-4 pb-28 pt-[76px] xl:px-0">
        {denied ? (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
            {copy.deniedMessage}
          </div>
        ) : null}
        {children}
      </main>

      {/* Mobile floating nav */}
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
