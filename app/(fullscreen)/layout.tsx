/**
 * (fullscreen) 레이아웃
 * 수업 페이지용 — Header & FloatingNav 없이 완전 몰입 환경
 */
export default function FullscreenLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col flex-1 h-screen overflow-hidden">{children}</div>;
}
