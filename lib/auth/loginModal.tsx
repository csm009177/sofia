"use client";

import { useState, useEffect, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "./context";
import { useLocale } from "@/components/language/LanguageToggle";

interface LoginModalProps {
  onClose: () => void;
}

type View = "login" | "signup" | "reset";

const T = {
  ko: {
    loginTitle: "돌아오신 것을 환영합니다",
    signupTitle: "회원가입",
    resetTitle: "비밀번호 재설정",
    idPlaceholder: "아이디",
    passwordPlaceholder: "비밀번호",
    namePlaceholder: "이름",
    emailPlaceholder: "이메일",
    loginBtn: "로그인",
    signupBtn: "회원가입",
    resetBtn: "재설정 메일 발송",
    loading: "처리 중...",
    orSocial: "또는 소셜 로그인으로 계속하기",
    toSignup: "회원가입",
    toLogin: "로그인",
    toReset: "비밀번호를 잊으셨나요?",
    googleSignup: "Google로 회원가입",
    resetSent: "재설정 링크를 이메일로 보냈습니다.",
    close: "닫기",
    errEmpty: "모든 항목을 입력해 주세요.",
    errFailed: "처리에 실패했습니다. 다시 시도해 주세요.",
  },
  ru: {
    loginTitle: "Добро пожаловать",
    signupTitle: "Регистрация",
    resetTitle: "Сброс пароля",
    idPlaceholder: "Эл. почта",
    passwordPlaceholder: "Пароль",
    namePlaceholder: "Имя",
    emailPlaceholder: "Эл. почта",
    loginBtn: "Войти",
    signupBtn: "Зарегистрироваться",
    resetBtn: "Отправить письмо",
    loading: "Загрузка...",
    orSocial: "Или войти через",
    toSignup: "Регистрация",
    toLogin: "Войти",
    toReset: "Забыли пароль?",
    googleSignup: "Войти через Google",
    resetSent: "Ссылка отправлена на вашу почту.",
    close: "Закрыть",
    errEmpty: "Заполните все поля.",
    errFailed: "Ошибка. Попробуйте ещё раз.",
  },
};

export default function LoginModal({ onClose }: LoginModalProps) {
  const { login, loginWithGoogle, loginWithKakao, signUp, resetPassword, isLoading } = useAuth();
  const locale = useLocale();
  const t = T[locale];

  const [view, setView] = useState<View>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const switchView = (v: View) => { setView(v); setError(null); setInfo(null); };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    try {
      if (view === "login") {
        if (!email.trim() || !password.trim()) { setError(t.errEmpty); return; }
        await login(email, password);
        onClose();
      } else if (view === "signup") {
        if (!email.trim() || !password.trim() || !name.trim()) { setError(t.errEmpty); return; }
        await signUp(email, password, name);
        onClose();
      } else {
        if (!email.trim()) { setError(t.errEmpty); return; }
        await resetPassword(email);
        setInfo(t.resetSent);
      }
    } catch {
      setError(t.errFailed);
    }
  };

  const inputCls =
    "w-full px-4 py-3 rounded-xl border border-foreground/10 bg-background/60 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/40";
  const socialBtnCls =
    "w-16 h-16 rounded-2xl bg-background/60 border border-foreground/10 flex items-center justify-center hover:bg-foreground/5 transition-colors";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-surface text-foreground shadow-2xl flex flex-col overflow-hidden"
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <h2 className="text-xl font-bold tracking-tight">
            {view === "login" ? t.loginTitle : view === "signup" ? t.signupTitle : t.resetTitle}
          </h2>
          <button type="button" onClick={onClose} aria-label={t.close} className="p-1.5 rounded-lg text-foreground/50 hover:text-foreground">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18" /><path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="px-6 pt-2 pb-4 flex flex-col gap-3">
          {view === "signup" && (
            <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.namePlaceholder} className={inputCls} />
          )}
          <input
            type={view === "login" ? "text" : "email"}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={view === "login" ? t.idPlaceholder : t.emailPlaceholder}
            className={inputCls}
          />
          {view !== "reset" && (
            <input type="password" autoComplete={view === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t.passwordPlaceholder} className={inputCls} />
          )}

          {error && <p className="text-xs font-medium text-red-500">{error}</p>}
          {info  && <p className="text-xs font-medium text-green-500">{info}</p>}

          <button type="submit" disabled={isLoading} className="mt-1 w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-sm disabled:opacity-50 transition-opacity">
            {isLoading ? t.loading : view === "login" ? t.loginBtn : view === "signup" ? t.signupBtn : t.resetBtn}
          </button>
        </form>

        {/* 소셜 로그인 */}
        {view !== "reset" && (
          <>
            <div className="flex items-center gap-3 px-6">
              <div className="flex-1 h-px bg-foreground/10" />
              <span className="text-xs text-foreground/40">{t.orSocial}</span>
              <div className="flex-1 h-px bg-foreground/10" />
            </div>

            <div className="px-6 pt-3 pb-5 flex justify-center gap-4">
              {/* Google */}
              <button type="button" onClick={loginWithGoogle} aria-label="Google 로그인" className={socialBtnCls}>
                <svg width="28" height="28" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              </button>

              {/* Naver */}
              <button type="button" onClick={() => {/* Naver: Supabase Custom OAuth 필요 */}} aria-label="Naver 로그인" className={socialBtnCls}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <rect width="24" height="24" rx="6" fill="#03C75A"/>
                  <path d="M13.6 12.3 10.1 7H7v10h3.4v-5.3L14 17H17V7h-3.4v5.3z" fill="white"/>
                </svg>
              </button>

              {/* Kakao */}
              <button type="button" onClick={loginWithKakao} aria-label="Kakao 로그인" className={socialBtnCls}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <rect width="24" height="24" rx="6" fill="#FEE500"/>
                  <path d="M12 5C8.13 5 5 7.47 5 10.5c0 1.92 1.2 3.6 3 4.6l-.76 2.8 3.27-2.16c.47.07.97.1 1.49.1 3.87 0 7-2.47 7-5.5S15.87 5 12 5z" fill="#3C1E1E"/>
                </svg>
              </button>
            </div>
          </>
        )}

        {/* 하단 링크 */}
        <div className="border-t border-foreground/8 px-6 py-4 flex flex-col items-center gap-2">
          {view === "login" && (
            <>
              <button type="button" onClick={() => switchView("signup")} className="text-sm text-foreground/70 hover:text-foreground transition-colors">
                {t.toSignup}
              </button>
              <button type="button" onClick={loginWithGoogle} className="text-xs text-foreground/50 hover:text-foreground/70 transition-colors">
                {t.googleSignup}
              </button>
              <button type="button" onClick={() => switchView("reset")} className="text-xs text-foreground/50 hover:text-foreground/70 transition-colors">
                {t.toReset}
              </button>
            </>
          )}
          {(view === "signup" || view === "reset") && (
            <button type="button" onClick={() => switchView("login")} className="text-sm text-foreground/70 hover:text-foreground transition-colors">
              {t.toLogin}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
