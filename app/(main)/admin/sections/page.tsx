"use client";

import AdminHeader from "@/components/settings/AdminHeader";
import { useLocale } from "@/components/language/LanguageToggle";
import Link from "next/link";

/** 현재 랜딩페이지 섹션 목록 (파일 기반, DB 연동 전 단계) */
const SECTIONS = [
  { id: "hero",     icon: "🏠", ko: "Hero 섹션",   ru: "Главный экран",  path: "app/(landing)/page.tsx" },
  { id: "teacher",  icon: "👩‍🏫", ko: "강사 소개",   ru: "Преподаватель",  path: "app/(landing)/sections/TeacherSection.tsx" },
  { id: "pricing",  icon: "💲", ko: "가격 플랜",   ru: "Цены",           path: "app/(landing)/sections/PricingSection.tsx" },
  { id: "review",   icon: "⭐", ko: "수강 후기",   ru: "Отзывы",         path: "app/(landing)/sections/ReviewSection.tsx" },
  { id: "footer",   icon: "🔗", ko: "푸터",        ru: "Подвал",         path: "app/(landing)/sections/FooterSection.tsx" },
];

export default function AdminSectionsPage() {
  const locale = useLocale();

  const labels = {
    title:    locale === "ko" ? "섹션 관리"              : "Секции лендинга",
    subtitle: locale === "ko" ? "랜딩페이지 섹션 목록"   : "Управление разделами страницы",
    edit:     locale === "ko" ? "파일 경로"              : "Путь к файлу",
    note:     locale === "ko"
      ? "※ 현재 버전은 파일 기반 섹션입니다. 추후 DB 연동으로 인라인 편집이 지원됩니다."
      : "※ Текущая версия использует файлы. Позже будет добавлено инлайн-редактирование через БД.",
  };

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader title={labels.title} subtitle={labels.subtitle} />

      <div className="p-6 flex flex-col gap-3">
        {SECTIONS.map((s) => (
          <div key={s.id}
            className="p-4 rounded-2xl bg-surface shadow-[0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.4)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{s.icon}</span>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-foreground">
                  {locale === "ko" ? s.ko : s.ru}
                </span>
                <span className="text-xs text-foreground/40 font-mono">{s.path}</span>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
              {locale === "ko" ? "활성" : "Активно"}
            </span>
          </div>
        ))}

        <p className="mt-4 text-xs text-foreground/35 text-center leading-relaxed">{labels.note}</p>

        <Link href="/landing"
          className="mt-2 self-center px-6 py-2.5 rounded-xl bg-primary/10 text-primary text-sm font-medium">
          {locale === "ko" ? "랜딩페이지 미리보기" : "Просмотр лендинга"}
        </Link>
      </div>
    </div>
  );
}
