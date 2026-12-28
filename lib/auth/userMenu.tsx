"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "./context";
import { useLocale } from "@/components/language/LanguageToggle";
import LoginModal from "./loginModal";

export default function UserMenu() {
  const { user, logout, isLoading } = useAuth();
  const locale = useLocale();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 메뉴 바깥 영역 클릭 시 자동으로 닫히도록 처리
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const labels = {
    login: locale === "ko" ? "로그인" : "Войти",
    settings: locale === "ko" ? "설정" : "Настройки",
    logout: locale === "ko" ? "로그아웃" : "Выйти",
  };

  const handleLogout = async () => {
    setIsOpen(false);
    await logout();
    router.push("/"); // 로그아웃 시 비로그인 랜딩 페이지로 복귀
  };

  // 1. 초기 세션 확인 중일 때 깜빡임 방지용 최소 공간 유지
  if (isLoading) {
    return <div className="w-16 h-8 rounded-lg bg-foreground/5 animate-pulse" />;
  }

  // 2. 비로그인 상태: 로그인 버튼 + LoginModal 연결
  if (!user) {
    return (
      <>
        <button
          type="button"
          onClick={() => setIsLoginOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
        >
          {/* 유저 아이콘 */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          {labels.login}
        </button>
        {isLoginOpen && <LoginModal onClose={() => setIsLoginOpen(false)} />}
      </>
    );
  }

  // 3. 로그인 상태: 아바타 원형 + 이름 + 역할 2줄 트리거
  const roleLabel: Record<string, { ko: string; ru: string }> = {
    STUDENT:   { ko: "학생",    ru: "Студент" },
    TUTOR:     { ko: "강사",    ru: "Преподаватель" },
    DIRECTOR:  { ko: "원장",    ru: "Директор" },
    DEVELOPER: { ko: "개발자",  ru: "Разработчик" },
  };
  const role = roleLabel[user.role]?.[locale] ?? user.role;

  return (
    <div ref={menuRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-xl hover:bg-foreground/5 transition-colors"
      >
        {/* 아바타 원형 */}
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </div>
        {/* 이름 + 역할 2줄 */}
        <div className="flex flex-col items-start leading-tight">
          <span className="text-sm font-semibold text-foreground">{user.name}</span>
          <span className="text-xs text-foreground/50">{role}</span>
        </div>
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-1 w-48 p-1.5 rounded-2xl bg-background border border-foreground/8 shadow-[0_8px_32px_rgba(0,0,0,0.10)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)] z-50 flex flex-col gap-0.5"
        >
          {/* 사용자 이메일 */}
          <div className="px-3 py-2 text-xs text-foreground/45 truncate">{user.email}</div>
          <div className="h-px bg-foreground/8 mx-1" />

          {/* 설정 이동 (<Link>) */}
          <Link
            href="/settings"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-foreground"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>{labels.settings}</span>
          </Link>

          {/* 로그아웃 실행 (<button>) */}
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-left text-sm font-medium text-red-600 dark:text-red-400"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>{labels.logout}</span>
          </button>
        </div>
      )}
    </div>
  );
}
