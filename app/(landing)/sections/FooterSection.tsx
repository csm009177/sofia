"use client";

import { useLocale } from "@/components/language/LanguageToggle";

export default function FooterSection() {
  const locale = useLocale();

  const content = {
    brand: "Sofia",
    tagline:
      locale === "ko"
        ? "한국어·러시아어 실시간 화상 회화 플랫폼"
        : "Платформа видеоуроков корейского и русского языка",
    links: [
      {
        label: locale === "ko" ? "개인정보처리방침" : "Политика конфиденциальности",
        href: "/privacy",
      },
      {
        label: locale === "ko" ? "이용약관" : "Условия использования",
        href: "/terms",
      },
      {
        label: locale === "ko" ? "환불 정책" : "Политика возврата",
        href: "/refund",
      },
    ],
    contact: locale === "ko" ? "문의" : "Контакты",
    telegram: "t.me/sofia_korean",
    copyright: `© ${new Date().getFullYear()} Sofia. All rights reserved.`,
  };

  return (
    <footer className="w-full border-t border-border mt-auto">
      <div className="max-w-4xl mx-auto px-6 py-10 flex flex-col items-center gap-6 text-center">
        {/* 브랜드 */}
        <div>
          <p className="text-lg font-bold text-foreground">{content.brand}</p>
          <p className="text-xs text-foreground/50 mt-0.5">{content.tagline}</p>
        </div>

        {/* 링크 */}
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {content.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs text-foreground/50 hover:text-foreground transition-colors px-1 py-0.5 rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* 텔레그램 연락처 */}
        <div className="flex items-center gap-2 text-xs text-foreground/45">
          <span>{content.contact}:</span>
          <a
            href={`https://${content.telegram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary font-medium px-1 py-0.5 rounded"
          >
            @{content.telegram.split("/")[1]}
          </a>
        </div>

        {/* 저작권 */}
        <p className="text-xs text-foreground/35">{content.copyright}</p>
      </div>
    </footer>
  );
}
