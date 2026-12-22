"use client";

import { useLocale } from "@/components/language/LanguageToggle";

export default function TeacherSection() {
  const locale = useLocale();

  const content = {
    sectionLabel: locale === "ko" ? "강사 소개" : "О преподавателе",
    name: "Sofia",
    tagline:
      locale === "ko"
        ? "원어민 러시아어 강사 · TOPIK 6급"
        : "Носитель русского языка · TOPIK уровень 6",
    bio:
      locale === "ko"
        ? "러시아어를 모국어로 쓰는 Sofia는 한국어 최고 자격인 TOPIK 6급을 취득한 검증된 강사입니다. 중앙아시아 학습자의 발음 습관과 학습 패턴을 깊이 이해하며, 실생활 대화에 바로 쓰는 맞춤형 커리큘럼을 제공합니다."
        : "София — носитель русского языка с высшей квалификацией по корейскому (TOPIK 6). Она хорошо понимает особенности произношения и стиль обучения студентов из Центральной Азии и предлагает практичную программу, которую можно сразу применять в жизни.",
    stats: [
      {
        value: "TOPIK 6",
        label: locale === "ko" ? "한국어 최고 등급" : "Высший уровень",
      },
      {
        value: "1:1 / 1:4",
        label: locale === "ko" ? "소그룹 맞춤 수업" : "Малые группы",
      },
      {
        value: "2개국어",
        label: locale === "ko" ? "한국어 · 러시아어" : "Корейский · Русский",
      },
      {
        value: "심리학 석사",
        label: locale === "ko" ? "세밀한 심리파악으로 학생의 학습 스타일을 이해합니다" : "Магистр психологии",
      },
    ],
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-6 py-16">
      {/* 섹션 레이블 */}
      <div className="flex justify-center mb-10">
        <span className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide">
          {content.sectionLabel}
        </span>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-10">
        {/* 아바타 플레이스홀더 */}
        <div className="shrink-0 w-36 h-36 rounded-full bg-primary/15 flex items-center justify-center text-5xl select-none shadow-[0_4px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_28px_rgba(0,0,0,0.5)]">
          👩‍🏫
        </div>

        {/* 소개 텍스트 */}
        <div className="flex flex-col gap-3 text-center md:text-left">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{content.name}</h2>
            <p className="text-sm text-primary font-medium mt-0.5">{content.tagline}</p>
          </div>
          <p className="text-sm text-foreground/65 leading-relaxed max-w-lg">
            {content.bio}
          </p>

          {/* 스탯 카드 */}
          <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-2">
            {content.stats.map((stat) => (
              <div
                key={stat.value}
                className="px-4 py-2 rounded-xl bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_16px_rgba(0,0,0,0.4)] flex flex-col items-center"
              >
                <span className="text-base font-bold text-primary">{stat.value}</span>
                <span className="text-xs text-foreground/55 mt-0.5">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
