"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, LoginModal } from "@/lib/auth";
import { useLocale } from "@/components/language/LanguageToggle";
import TeacherSection from "./sections/TeacherSection";
import PricingSection from "./sections/PricingSection";
import ReviewSection from "./sections/ReviewSection";
import FooterSection from "./sections/FooterSection";

export default function LandingPage() {
  const { user, isLoading } = useAuth();
  const locale = useLocale();
  const router = useRouter();
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // 이미 로그인된 클라이언트는 메인 페이지(/) 달력 스케줄러로 자동 이동
  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/");
    }
  }, [user, isLoading, router]);

  const content = {
    badge:
      locale === "ko"
        ? "1:1 실시간 한·러 화상 회화 플랫폼"
        : "1:1 Видеоуроки корейского и русского языка",
    titleTop:
      locale === "ko"
        ? "불필요한 요소는 비우고"
        : "Ничего лишнего —",
    titleMain:
      locale === "ko"
        ? "오직 대화에만 집중하는 수업"
        : "только живое общение",
    description:
      locale === "ko"
        ? "복잡한 메뉴와 시각적 노이즈를 모두 덜어냈습니다. 달력에서 수업 일정을 확인하고, 시간이 되면 단 한 번의 클릭으로 강의실에 입장하세요."
        : "Мы убрали всё, что отвлекает от учёбы. Проверяйте расписание в календаре и входите в видеокласс в один клик.",
    ctaPrimary:
      locale === "ko" ? "수업 시작하기" : "Начать обучение",
    features: [
      {
        num: "01",
        title: locale === "ko" ? "원클릭 강의실 입장" : "Вход в класс в 1 клик",
        desc:
          locale === "ko"
            ? "수업 시간이 되면 상단과 퀵슬롯에 강의실 입장 버튼이 즉시 활성화됩니다."
            : "Когда придёт время урока, кнопка входа в класс появится автоматически.",
      },
      {
        num: "02",
        title: locale === "ko" ? "직관적인 달력 스케줄러" : "Удобный календарь",
        desc:
          locale === "ko"
            ? "예약된 모든 회화 수업 일정과 강의실 직행 링크를 달력 한 화면에서 관리합니다."
            : "Все запланированные занятия и прямые ссылки на комнаты на одном экране.",
      },
      {
        num: "03",
        title: locale === "ko" ? "무자극 몰입 환경" : "Максимальный фокус",
        desc:
          locale === "ko"
            ? "학습을 방해하는 스크롤바와 불필요한 요소를 지워 말하기와 듣기에만 집중합니다."
            : "Никакого визуального шума — только вы, преподаватель и живой язык.",
      },
    ],
  };

  // 세션 검증 중이거나 이미 로그인되어 루트(/)로 리다이렉트 중일 때는 빈 배경 유지
  if (isLoading || user) {
    return <div className="flex-1 bg-background" />;
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-4xl flex flex-col items-center text-center gap-8">
        {/* 상단 뱃지 (테두리 없이 은은한 그림자만 적용) */}
        <span className="px-4 py-1.5 rounded-full bg-surface text-primary text-xs font-semibold tracking-wide shadow-[0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.45)]">
          {content.badge}
        </span>

        {/* 히어로 타이틀 */}
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight">
            <span className="block text-foreground/70 font-medium text-2xl sm:text-4xl mb-1.5">
              {content.titleTop}
            </span>
            {content.titleMain}
          </h1>
          <p className="max-w-xl mx-auto mt-2 text-sm sm:text-base text-foreground/65 leading-relaxed">
            {content.description}
          </p>
        </div>

        {/* 메인 CTA 버튼 (클릭 시 정중앙 LoginModal 호출) */}
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setIsLoginOpen(true)}
            className="px-8 py-3.5 rounded-full bg-primary text-primary-foreground text-base font-semibold shadow-[0_6px_20px_rgba(46,79,33,0.28)] dark:shadow-[0_6px_24px_rgba(0,0,0,0.6)] active:scale-98 transition-transform"
          >
            {content.ctaPrimary}
          </button>
        </div>

        {/* 3가지 핵심 가치 카드 */}
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-5 mt-10 text-left">
          {content.features.map((item) => (
            <div
              key={item.num}
              className="p-6 rounded-2xl bg-surface shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.45)] flex flex-col gap-2"
            >
              <div className="w-7 h-7 rounded-lg bg-primary/12 text-primary flex items-center justify-center text-xs font-bold">
                {item.num}
              </div>
              <h2 className="text-base font-bold text-foreground mt-1">
                {item.title}
              </h2>
              <p className="text-xs sm:text-sm text-foreground/65 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 강사 소개 섹션 */}
      <TeacherSection />

      {/* 수업 & 가격 섹션 */}
      <PricingSection onCtaClick={() => setIsLoginOpen(true)} />

      {/* 수강 후기 섹션 */}
      <ReviewSection />

      {/* 푸터 */}
      <FooterSection />

      {/* 로그인 모달 (createPortal 적용됨) */}
      {isLoginOpen && <LoginModal onClose={() => setIsLoginOpen(false)} />}
    </div>
  );
}
