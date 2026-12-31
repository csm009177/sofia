"use client";

import Link from "next/link";
import { useAppUi } from "@/components/app-providers";

type LandingCopy = {
  heroTitle: string;
  heroDescription: string;
  ctaPrimary: string;
  ctaSecondary: string;
  sections: Array<{
    id: string;
    title: string;
    body: string;
  }>;
};

const LANDING_TEXT: Record<"ko" | "ru", LandingCopy> = {
  ko: {
    heroTitle: "한국어/러시아어 회화를 위한 실전형 러닝 플랫폼",
    heroDescription:
      "수업 스케줄, 실시간 클래스, 랜딩 콘텐츠 관리를 한 플랫폼에서 연결합니다.",
    ctaPrimary: "대시보드 열기",
    ctaSecondary: "관리 페이지 보기",
    sections: [
      {
        id: "calendar",
        title: "달력형 통합 대시보드",
        body: "월/주/일 뷰로 개인 및 클래스 일정을 연결하고, 수업 입장까지 한 번에 이동합니다.",
      },
      {
        id: "live",
        title: "실시간 클래스 공유",
        body: "화상, 화면 공유, 채팅을 단일 수업방 UI로 통합하여 집중도 높은 수업을 구성합니다.",
      },
      {
        id: "dynamic",
        title: "동적 랜딩 섹션",
        body: "운영자가 노출 순서와 섹션 내용을 빠르게 바꿔 캠페인 대응 속도를 높입니다.",
      },
    ],
  },
  ru: {
    heroTitle: "Платформа разговорного обучения корейскому и русскому",
    heroDescription:
      "Расписание, онлайн-классы и управление лендингом в одной рабочей среде.",
    ctaPrimary: "Открыть панель",
    ctaSecondary: "Открыть админ",
    sections: [
      {
        id: "calendar",
        title: "Единая календарная панель",
        body: "Просмотр расписания в режимах месяц/неделя/день и быстрый вход в занятие.",
      },
      {
        id: "live",
        title: "Онлайн-класс в реальном времени",
        body: "Видео, демонстрация экрана и чат объединены в одном интерфейсе урока.",
      },
      {
        id: "dynamic",
        title: "Динамические секции лендинга",
        body: "Администратор меняет порядок и видимость блоков без правки кода.",
      },
    ],
  },
};

export function LandingContent() {
  const { locale } = useAppUi();
  const copy = LANDING_TEXT[locale];

  return (
    <section className="space-y-8 pb-12">
      <div className="rounded-3xl border border-subtle bg-surface p-8 shadow-lg">
        <p className="text-sm font-medium text-brand">Project Sofia</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl">
          {copy.heroTitle}
        </h1>
        <p className="mt-4 max-w-3xl text-ink-sub">{copy.heroDescription}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="interactive-backlight rounded-full bg-brand px-5 py-3 text-sm font-medium text-ink-inverse"
          >
            {copy.ctaPrimary}
          </Link>
          <Link
            href="/admin"
            className="interactive-backlight rounded-full border border-subtle px-5 py-3 text-sm font-medium"
          >
            {copy.ctaSecondary}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {copy.sections.map((section) => (
          <article
            key={section.id}
            className="surface-backlight rounded-2xl border border-subtle bg-surface-sub p-5"
          >
            <h2 className="text-lg font-semibold">{section.title}</h2>
            <p className="mt-2 text-sm text-ink-sub">{section.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
