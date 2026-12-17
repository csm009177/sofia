"use client";

import { useSyncExternalStore } from "react";

export type Locale = "ko" | "ru";

// 1. <html> 태그의 lang 속성 변화 감지
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  return () => observer.disconnect();
}

// 2. 브라우저에서 현재 언어 상태 가져오기
function getSnapshot(): Locale {
  return document.documentElement.lang === "ru" ? "ru" : "ko";
}

// 3. 서버 렌더링 시 기본값 가져오기
function getServerSnapshot(): Locale {
  return "ko";
}

// 다른 컴포넌트에서도 현재 언어를 쉽게 쓸 수 있도록 만든 공용 훅
export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export default function LanguageToggle() {
  const locale = useLocale();

  const toggleLanguage = () => {
    const nextLocale: Locale = locale === "ko" ? "ru" : "ko";
    document.documentElement.lang = nextLocale;
    localStorage.setItem("locale", nextLocale);
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={locale === "ko" ? "러시아어로 전환" : "Переключить на корейский"}
      className="px-3 py-1.5 rounded-lg text-sm font-semibold tracking-wide text-foreground"
    >
      {locale === "ko" ? "KR" : "RU"}
    </button>
  );
}
