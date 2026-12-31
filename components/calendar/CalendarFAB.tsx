"use client";

import { useState, useSyncExternalStore } from "react";
import { useLocale } from "@/components/language/LanguageToggle";

interface CalendarFABProps {
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

function subscribeDark(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => obs.disconnect();
}

export default function CalendarFAB({ onPrevMonth, onNextMonth }: CalendarFABProps) {
  const [open, setOpen] = useState(false);
  const locale = useLocale();
  const isDark = useSyncExternalStore(
    subscribeDark,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );

  const toggleDark = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  const toggleLang = () => {
    const next = locale === "ko" ? "ru" : "ko";
    document.documentElement.lang = next;
    localStorage.setItem("locale", next);
  };

  return (
    <div className="md:hidden fixed bottom-6 right-5 z-50 flex flex-col items-center">
      {/* 펼쳐진 메뉴 pill */}
      {open && (
        <div className="mb-3 flex flex-col items-center bg-primary text-primary-foreground rounded-3xl py-2 w-14 shadow-2xl">
          {/* 다크모드 토글 */}
          <button
            type="button"
            onClick={toggleDark}
            className="w-full h-12 flex items-center justify-center gap-2 hover:bg-white/10 transition-colors"
            aria-label="다크모드 전환"
          >
            {/* 태양 */}
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={isDark ? "opacity-40" : "opacity-100"}
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            {/* 달 */}
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={isDark ? "opacity-100" : "opacity-40"}
            >
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          </button>

          <div className="w-8 h-px bg-primary-foreground/20" />

          {/* 언어 토글 */}
          <button
            type="button"
            onClick={toggleLang}
            className="w-full h-12 flex items-center justify-center hover:bg-white/10 transition-colors"
            aria-label="언어 전환"
          >
            <span className={`text-[11px] font-bold ${locale === "ko" ? "opacity-100" : "opacity-35"}`}>KO</span>
            <span className="text-[10px] opacity-25 mx-0.5">/</span>
            <span className={`text-[11px] font-bold ${locale === "ru" ? "opacity-100" : "opacity-35"}`}>RU</span>
          </button>

          <div className="w-8 h-px bg-primary-foreground/20" />

          {/* 이전/다음 달 */}
          <div className="w-full h-12 flex items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => { onPrevMonth(); }}
              className="w-6 h-6 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors font-bold text-lg leading-none"
              aria-label="이전 달"
            >
              ‹
            </button>
            <span className="opacity-20 text-xs leading-none">|</span>
            <button
              type="button"
              onClick={() => { onNextMonth(); }}
              className="w-6 h-6 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors font-bold text-lg leading-none"
              aria-label="다음 달"
            >
              ›
            </button>
          </div>
        </div>
      )}

      {/* 메인 FAB 버튼 */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-xl flex items-center justify-center transition-transform active:scale-95"
        aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
      >
        {open ? (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>
    </div>
  );
}
