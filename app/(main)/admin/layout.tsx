"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useLocale } from "@/components/language/LanguageToggle";
import DarkMode from "@/components/darkMode/DarkMode";
import LanguageToggle from "@/components/language/LanguageToggle";
import Logo from "@/components/Logo";

const NAV = [
  { href: "/admin/sections",   icon: "🗂️", ko: "섹션 관리",  ru: "Секции" },
  { href: "/admin/classes",    icon: "📚", ko: "수업 관리",  ru: "Занятия" },
  { href: "/admin/schedules",  icon: "📅", ko: "스케줄 관리", ru: "Расписание" },
  { href: "/admin/tutors",     icon: "👩‍🏫", ko: "강사 관리",  ru: "Преподаватели" },
  { href: "/admin/enrollments",icon: "🎫", ko: "수강권 관리", ru: "Абонементы" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router   = useRouter();
  const pathname = usePathname();
  const locale   = useLocale();

  // 권한 체크 — DIRECTOR / DEVELOPER만 접근
  useEffect(() => {
    if (isLoading) return;
    if (!user || (user.role !== "DIRECTOR" && user.role !== "DEVELOPER")) {
      router.replace("/dashboard");
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) return null;

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">

      {/* ── 데스크톱 사이드바 ─────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-56 shrink-0 bg-surface border-r border-border">
        <div className="p-5 border-b border-border">
          <Logo name="Sofia" />
          <span className="mt-1 block text-xs text-primary font-semibold">
            {locale === "ko" ? "관리자" : "Администратор"}
          </span>
        </div>

        <nav className="flex-1 p-3 flex flex-col gap-1">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary/12 text-primary"
                    : "text-foreground/60 hover:bg-primary/6 hover:text-foreground"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {locale === "ko" ? item.ko : item.ru}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border flex gap-2">
          <DarkMode />
          <LanguageToggle />
        </div>
      </aside>

      {/* ── 메인 콘텐츠 ──────────────────────────────────── */}
      <main className="flex-1 flex flex-col min-w-0">
        {children}
      </main>

      {/* ── 모바일 플로팅 하단 탭바 ──────────────────────── */}
      <nav className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <div className="flex items-center gap-1 px-3 py-2 rounded-full bg-surface/90 backdrop-blur-lg shadow-[0_8px_32px_rgba(0,0,0,0.14)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] border border-border">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                  active ? "bg-primary/15" : ""
                }`}
                aria-label={locale === "ko" ? item.ko : item.ru}
              >
                {item.icon}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
