"use client";

import DarkMode from "../darkMode/DarkMode";
import LanguageToggle from "../language/LanguageToggle";
import UserMenu from "@/lib/auth/userMenu";

/**
 * 디자인 컨벤션: 모바일/태블릿(1023px 이하) — Zero Header, Only Floating UI
 * 화면 하단 중앙에 고정되는 플로팅 액션 바
 */
export default function FloatingNav() {
  return (
    <nav className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
      <div className="flex items-center gap-1 px-4 py-2 rounded-full bg-surface/90 backdrop-blur-lg shadow-[0_8px_32px_rgba(0,0,0,0.14)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)] border border-border">
        <DarkMode />
        <div className="w-px h-5 bg-border mx-1" />
        <LanguageToggle />
        <div className="w-px h-5 bg-border mx-1" />
        <UserMenu />
      </div>
    </nav>
  );
}
