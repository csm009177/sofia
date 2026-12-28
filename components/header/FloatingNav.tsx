"use client";

import { useState, useRef, useEffect, useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/context";
import LoginModal from "@/lib/auth/loginModal";

// ── 다크모드 상태 ───────────────────────────────────────────
function subscribeDark(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
const getDark    = () => document.documentElement.classList.contains("dark");
const getDarkSSR = () => false;

// ── 언어 상태 ───────────────────────────────────────────────
function subscribeLang(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  return () => obs.disconnect();
}
const getLang    = () => document.documentElement.lang === "ru" ? "ru" : "ko";
const getLangSSR = () => "ko" as const;

/**
 * 모바일/태블릿 전용 플로팅 UI
 * - 햄버거 버튼 하나 → 탭/길게누르면 위로 펼쳐짐
 * - 드래그로 위치 이동 가능
 * - 모든 내부 로직 독립 (외부 컴포넌트 주입 없음)
 */
export default function FloatingNav() {
  const [open, setOpen]       = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos]         = useState<{ x: number; y: number } | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);

  const { user, logout } = useAuth();
  const router = useRouter();

  const isDark = useSyncExternalStore(subscribeDark, getDark, getDarkSSR);
  const locale = useSyncExternalStore(subscribeLang, getLang, getLangSSR);

  const btnRef         = useRef<HTMLButtonElement>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDragging     = useRef(false);
  const dragStart      = useRef({ px: 0, py: 0, bx: 0, by: 0 });
  const isMounted      = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    setMounted(isMounted.current);
    return () => { isMounted.current = false; };
  }, []);

  // ── 다크모드 토글 ────────────────────────────────────────
  const toggleDark = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  // ── 언어 토글 ────────────────────────────────────────────
  const toggleLang = () => {
    const next = locale === "ko" ? "ru" : "ko";
    document.documentElement.lang = next;
    localStorage.setItem("locale", next);
  };

  // ── 로그아웃 ─────────────────────────────────────────────
  const handleLogout = async () => {
    setOpen(false);
    await logout();
    router.push("/");
  };

  // ── 길게 누르기 / 드래그 ─────────────────────────────────
  const onPressStart = useCallback((cx: number, cy: number) => {
    isDragging.current = false;
    dragStart.current = {
      px: cx, py: cy,
      bx: pos?.x ?? (typeof window !== "undefined" ? window.innerWidth  - 72 : 0),
      by: pos?.y ?? (typeof window !== "undefined" ? window.innerHeight - 72 : 0),
    };
    longPressTimer.current = setTimeout(() => {
      if (!isDragging.current) setOpen((v) => !v);
    }, 300);
  }, [pos]);

  const onPressEnd = useCallback(() => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
  }, []);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    onPressStart(t.clientX, t.clientY);
  }, [onPressStart]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    const dx = Math.abs(t.clientX - dragStart.current.px);
    const dy = Math.abs(t.clientY - dragStart.current.py);
    if (dx > 6 || dy > 6) {
      isDragging.current = true;
      if (longPressTimer.current) clearTimeout(longPressTimer.current);
      setOpen(false);
      setPos({
        x: Math.max(16, Math.min(window.innerWidth  - 56, dragStart.current.bx + (t.clientX - dragStart.current.px))),
        y: Math.max(16, Math.min(window.innerHeight - 56, dragStart.current.by + (t.clientY - dragStart.current.py))),
      });
    }
  }, []);

  const onTap = useCallback(() => {
    if (!isDragging.current) setOpen((v) => !v);
    isDragging.current = false;
  }, []);

  // ── 바깥 터치로 닫기 ────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const close = (e: TouchEvent | MouseEvent) => {
      if (!(e.target as Element)?.closest("[data-floatnav]")) setOpen(false);
    };
    document.addEventListener("touchstart", close);
    document.addEventListener("mousedown", close);
    return () => {
      document.removeEventListener("touchstart", close);
      document.removeEventListener("mousedown", close);
    };
  }, [open]);

  if (!mounted) return null;

  const wrapStyle: React.CSSProperties = pos
    ? { position: "fixed", left: pos.x, top: pos.y, right: "auto", bottom: "auto" }
    : { position: "fixed", right: 20, bottom: 24 };

  const circleCls = "w-11 h-11 rounded-full bg-surface border border-foreground/10 shadow-[0_2px_10px_rgba(0,0,0,0.12)] flex items-center justify-center text-foreground/70 active:scale-95 transition-transform";
  const labelCls  = "text-[11px] font-medium text-foreground/50 bg-surface border border-foreground/10 px-2 py-0.5 rounded-full shadow-sm whitespace-nowrap";

  return createPortal(
    <div data-floatnav="" className="lg:hidden z-50 select-none" style={wrapStyle}>

      {/* ── 위로 펼쳐지는 아이템들 ── */}
      <div className={`absolute bottom-14 right-0 flex flex-col items-end gap-2.5 transition-all duration-200 origin-bottom-right ${
        open ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-90 pointer-events-none"
      }`}>

        {/* 테마 */}
        <div className="flex items-center gap-2">
          <span className={labelCls}>테마</span>
          <button type="button" onClick={toggleDark} aria-label="다크모드 전환" className={circleCls}>
            {isDark ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
          </button>
        </div>

        {/* 언어 */}
        <div className="flex items-center gap-2">
          <span className={labelCls}>언어</span>
          <button type="button" onClick={toggleLang} aria-label="언어 전환" className={circleCls}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>
            </svg>
          </button>
        </div>

        {/* 계정 */}
        <div className="flex items-center gap-2">
          <span className={labelCls}>계정</span>
          {user ? (
            <button type="button" onClick={handleLogout} aria-label="로그아웃" className={circleCls}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          ) : (
            <button type="button" onClick={() => { setOpen(false); setLoginOpen(true); }} aria-label="로그인" className={`${circleCls} bg-primary border-primary text-primary-foreground`}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* ── 햄버거 트리거 ── */}
      <button
        ref={btnRef}
        type="button"
        aria-label="메뉴"
        aria-expanded={open}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onPressEnd}
        onClick={onTap}
        onMouseDown={(e) => onPressStart(e.clientX, e.clientY)}
        onMouseUp={onPressEnd}
        className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 touch-none shadow-[0_2px_12px_rgba(0,0,0,0.18)] ${
          open ? "bg-primary text-primary-foreground" : "bg-surface border border-foreground/12 text-foreground/60"
        }`}
      >
        {open ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="4" y1="7"  x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>
          </svg>
        )}
      </button>

      {/* 로그인 모달 */}
      {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} />}
    </div>,
    document.body
  );
}
