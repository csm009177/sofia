import Logo from "../Logo";
import UserMenu from "@/lib/auth/userMenu";
import DarkMode from "../darkMode/DarkMode";
import LanguageToggle from "../language/LanguageToggle";

export default function Header() {
  return (
    // 디자인 컨벤션: 데스크톱(1024px+)에서만 표시 — 모바일/태블릿은 Zero Header
    <header className="hidden lg:flex sticky top-0 z-30 w-full bg-background border-b border-foreground/8 items-center justify-between px-8 h-14">
      {/* 좌: 로고 */}
      <Logo name="Sofia" />

      {/* 우: 언어 · 다크모드 · 유저 */}
      <div className="flex items-center gap-1">
        <LanguageToggle />
        <DarkMode />
        <div className="w-px h-5 bg-foreground/10 mx-1" />
        <UserMenu />
      </div>
    </header>
  );
}
