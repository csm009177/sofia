"use client";

import { useState, useEffect, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useAuth } from "./context";
import { useLocale } from "@/components/language/LanguageToggle";

interface LoginModalProps {
  onClose: () => void;
}

export default function LoginModal({ onClose }: LoginModalProps) {
  const { login, isLoading } = useAuth();
  const locale = useLocale();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  // ESC 키를 누르면 모달 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const labels = {
    title: locale === "ko" ? "로그인" : "Вход в аккаунт",
    subtitle:
      locale === "ko"
        ? "수업 일정 확인 및 화상 강의실 입장을 위해 로그인하세요."
        : "Войдите, чтобы открыть расписание и видеоклассы.",
    emailLabel: locale === "ko" ? "이메일" : "Электронная почта",
    emailPlaceholder: "student@sofia.edu",
    passwordLabel: locale === "ko" ? "비밀번호" : "Пароль",
    passwordPlaceholder: "••••••••",
    submit: locale === "ko" ? "로그인하기" : "Войти",
    submitting: locale === "ko" ? "로그인 중..." : "Вход...",
    close: locale === "ko" ? "닫기" : "Закрыть",
    errorEmpty:
      locale === "ko"
        ? "이메일과 비밀번호를 모두 입력해 주세요."
        : "Пожалуйста, введите почту и пароль.",
    errorFailed:
      locale === "ko"
        ? "로그인에 실패했습니다. 다시 시도해 주세요."
        : "Ошибка входа. Попробуйте ещё раз.",
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError(labels.errorEmpty);
      return;
    }

    try {
      await login(email, password);
      onClose();
      router.push("/schedule");
    } catch {
      setError(labels.errorFailed);
    }
  };

  // Header의 backdrop-blur 영향을 피하기 위해 document.body 최상단에 렌더링
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm p-6 rounded-2xl bg-surface text-foreground shadow-[0_12px_36px_rgba(0,0,0,0.18)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.7)] flex flex-col gap-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="login-modal-title" className="text-xl font-bold tracking-tight">
              {labels.title}
            </h2>
            <p className="mt-1 text-xs text-foreground/65 leading-relaxed">
              {labels.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="p-1.5 rounded-lg text-foreground/60 hover:text-foreground"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-email" className="text-xs font-semibold text-foreground/80">
              {labels.emailLabel}
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={labels.emailPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-background/80 text-sm text-foreground placeholder:text-foreground/35 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password" className="text-xs font-semibold text-foreground/80">
              {labels.passwordLabel}
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={labels.passwordPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-background/80 text-sm text-foreground placeholder:text-foreground/35 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-1 w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-sm disabled:opacity-50"
          >
            {isLoading ? labels.submitting : labels.submit}
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}
