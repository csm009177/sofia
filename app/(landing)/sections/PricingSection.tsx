"use client";

import { useLocale } from "@/components/language/LanguageToggle";

export default function PricingSection({
  onCtaClick,
}: {
  onCtaClick: () => void;
}) {
  const locale = useLocale();

  const content = {
    sectionLabel: locale === "ko" ? "수업 & 가격" : "Курсы и цены",
    earlyBird: locale === "ko" ? "얼리버드 특가" : "Акция запуска",
    popular: locale === "ko" ? "인기" : "Популярно",
    ctaLabel: locale === "ko" ? "지금 시작하기" : "Начать сейчас",
    couponNote:
      locale === "ko"
        ? "* 체험 수업 등록 시 본수업 $5 할인 쿠폰 즉시 지급"
        : "* При записи на пробный урок вы получите купон -$5 на основной курс",
    plans: [
      {
        id: "trial",
        emoji: "🎯",
        title: locale === "ko" ? "체험 + 레벨 테스트" : "Пробный + тест уровня",
        desc:
          locale === "ko"
            ? "30분 1:1 — 현재 실력을 파악하고 커리큘럼을 함께 설계합니다."
            : "30 мин. 1:1 — оценим уровень и составим индивидуальную программу.",
        price: "$5",
        per: locale === "ko" ? "1회" : "1 раз",
        highlight: false,
      },
      {
        id: "group",
        emoji: "🗣️",
        title: locale === "ko" ? "소규모 실전 회화반" : "Разговорная мини-группа",
        desc:
          locale === "ko"
            ? "1:4 정원 · 주 2회 · 월 8회 — 소그룹에서 집중적으로 말하기 훈련."
            : "1:4 группа · 2 раза в нед. · 8 уроков/мес — интенсивная разговорная практика.",
        price: "$35",
        priceOriginal: "$40",
        per: locale === "ko" ? "/ 월" : "/ мес",
        highlight: true,
        badge: locale === "ko" ? "얼리버드 특가" : "Акция запуска",
      },
      {
        id: "private",
        emoji: "🏆",
        title: locale === "ko" ? "1:1 맞춤 & TOPIK 집중반" : "1:1 и подготовка к TOPIK",
        desc:
          locale === "ko"
            ? "주 2회 · 월 8회 · 회당 $15 — 완전 맞춤형으로 TOPIK·실전 회화를 준비합니다."
            : "2 раза в нед. · 8 уроков/мес · $15 за урок — персональная подготовка к TOPIK.",
        price: "$120",
        per: locale === "ko" ? "/ 월" : "/ мес",
        highlight: false,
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

      {/* 플랜 카드 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {content.plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative flex flex-col gap-4 p-6 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.45)] ${
              plan.highlight
                ? "bg-primary text-primary-foreground"
                : "bg-surface"
            }`}
          >
            {/* 뱃지 */}
            {plan.badge && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-primary-foreground text-primary text-xs font-bold whitespace-nowrap shadow-sm">
                {plan.badge}
              </span>
            )}

            <div className="text-3xl">{plan.emoji}</div>

            <div>
              <h3
                className={`text-base font-bold ${
                  plan.highlight ? "text-primary-foreground" : "text-foreground"
                }`}
              >
                {plan.title}
              </h3>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  plan.highlight
                    ? "text-primary-foreground/80"
                    : "text-foreground/60"
                }`}
              >
                {plan.desc}
              </p>
            </div>

            <div className="flex items-end gap-1.5 mt-auto">
              <span
                className={`text-3xl font-bold ${
                  plan.highlight ? "text-primary-foreground" : "text-foreground"
                }`}
              >
                {plan.price}
              </span>
              {plan.priceOriginal && (
                <span className="text-sm line-through opacity-60 mb-1">
                  {plan.priceOriginal}
                </span>
              )}
              <span
                className={`text-sm mb-1 ${
                  plan.highlight
                    ? "text-primary-foreground/70"
                    : "text-foreground/55"
                }`}
              >
                {plan.per}
              </span>
            </div>

            <button
              type="button"
              onClick={onCtaClick}
              className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-transform active:scale-98 ${
                plan.highlight
                  ? "bg-primary-foreground text-primary"
                  : "bg-primary/10 text-primary"
              }`}
            >
              {content.ctaLabel}
            </button>
          </div>
        ))}
      </div>

      {/* 쿠폰 안내 */}
      <p className="mt-6 text-center text-xs text-foreground/45">{content.couponNote}</p>
    </section>
  );
}
