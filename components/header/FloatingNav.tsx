"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import DarkMode from "../darkMode/DarkMode";
import LanguageToggle from "../language/LanguageToggle";
import UserMenu from "@/lib/auth/userMenu";

/**
 * 디자인 컨벤션: 모바일/태블릿(1023px 이하) — Zero Header, Only Floating UI
 *
 * - 화면 우하단에 햄버거 버튼 하나만 떠 있음
 * - 길게 누르거나(300ms) 탭하면 위로 펼쳐짐
 * - 드래그로 화면 어디든 이동 가능
 */
export default function FloatingNav() {
  const [open, setOpen]       = useState(false);
  // SSR에서 portal 방지 — window 존재 여부로 판단
  const [mounted, setMounted] = useState(false);

  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const btnRef         = useRef<HTMLButtonElement>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDragging     = useRef(false);
  const dragStart      = useRef({ px: 0, py: 0, bx: 0, by: 0 });
  const isMounted      = useRef(false);

  useEffect(() => {
    // 클라이언트에서만 portal 렌더링
    isMounted.current = true;
    setMounted(isMounted.current);
    return () => { isMounted.current = false; };
  }, []);

  // ── 길게 누르기 (300 ms) ──────────────────────────────────
  const onPressStart = useCallback((cx: number, cy: number) => {
    isDragging.current = false;
    dragStart.current = {
      px: cx,
      py: cy,
      bx: pos?.x ?? (window.innerWidth  - 72),
      by: pos?.y ?? (window.innerHeight - 72),
    };
    longPressTimer.current = setTimeout(() => {
      if (!isDragging.current) setOpen((v) => !v);
    }, 300);
  }, [pos]);

  const onPressEnd = useCallback(() => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
  }, []);

  // ── 드래그 (touch) ───────────────────────────────────────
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
      const nx = dragStart.current.bx + (t.clientX - dragStart.current.px);
      const ny = dragStart.current.by + (t.clientY - dragStart.current.py);
      setPos({
        x: Math.max(16, Math.min(window.innerWidth  - 56, nx)),
        y: Math.max(16, Math.min(window.innerHeight - 56, ny)),
      });
    }
  }, []);

  // ── 탭(단순 클릭)으로도 열림 ────────────────────────────
  const onTap = useCallback(() => {
    if (!isDragging.current) setOpen((v) => !v);
    isDragging.current = false;
  }, []);

  // ── 바깥 터치로 닫기 ────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const close = (e: TouchEvent | MouseEvent) => {
      if (btnRef.current && !btnRef.current.closest("[data-floatnav]")?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("touchstart", close);
    document.addEventListener("mousedown", close);
    return () => {
      document.removeEventListener("touchstart", close);
      document.removeEventListener("mousedown", close);
    };
  }, [open]);

  if (!mounted) return null;

  const style: React.CSSProperties = pos
    ? { position: "fixed", left: pos.x, top: pos.y, right: "auto", bottom: "auto" }
    : { position: "fixed", right: 20, bottom: 24 };

  return createPortal(
    <div
      data-floatnav=""
      className="lg:hidden z-50 select-none"
      style={style}
    >
      {/* ── 위로 펼쳐지는 메뉴 ── */}
      <div
        className={`absolute bottom-14 right-0 flex flex-col items-end gap-2 transition-all duration-200 origin-bottom-right ${
          open ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-90 pointer-events-none"
        }`}
      >
        {/* 각 항목: 아이콘 + 라벨 chip */}
        <MenuItem label="테마">
          <DarkMode />
        </MenuItem>
        <MenuItem label="언어">
          <LanguageToggle />
        </MenuItem>
        <MenuItem label="계정">
          <UserMenu />
        </MenuItem>
      </div>

      {/* ── 햄버거 트리거 버튼 ── */}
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
          open
            ? "bg-primary text-primary-foreground scale-95"
            : "bg-background border border-foreground/12 text-foreground/60"
        }`}
      >
        {open ? (
          /* 닫기 X */
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
          </svg>
        ) : (
          /* 햄버거 */
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="4" y1="7"  x2="20" y2="7"  />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
        )}
      </button>
    </div>,
    document.body
  );
}

/** 메뉴 아이템 래퍼 */
function MenuItem({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-foreground/50 bg-background/90 border border-foreground/10 px-2.5 py-1 rounded-full shadow-sm backdrop-blur-sm">
        {label}
      </span>
      <div className="w-11 h-11 rounded-full bg-background border border-foreground/10 shadow-[0_2px_10px_rgba(0,0,0,0.10)] flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
