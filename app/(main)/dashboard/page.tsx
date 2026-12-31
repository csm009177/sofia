"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useLocale } from "@/components/language/LanguageToggle";
import { useSchedules } from "@/features/schedules/useSchedules";
import type { ScheduleWithDetails } from "@/features/schedules/useSchedules";
import Calendar from "@/components/calendar/Calendar";
import CalendarFAB from "@/components/calendar/CalendarFAB";
import Header from "@/components/header/Header";

const ROLE_LABEL: Record<string, { ko: string; ru: string }> = {
  STUDENT:   { ko: "가입자",  ru: "Студент" },
  TUTOR:     { ko: "강사",    ru: "Преподаватель" },
  DIRECTOR:  { ko: "원장",    ru: "Директор" },
  DEVELOPER: { ko: "개발자",  ru: "Разработчик" },
};

// 샘플 데이터 — Figma 디자인 기준 (2026년 12월)
const SAMPLE_SCHEDULES: ScheduleWithDetails[] = [
  // 단일 일정 먼저 정렬하여 slot 0 우선 획득
  {
    id: "s3", class_id: "cls-3", tutor_id: "t1", created_at: "2026-12-01T00:00:00.000Z",
    starts_at: "2026-12-14T10:00:00.000Z", ends_at: "2026-12-14T12:00:00.000Z",
    status: "scheduled", livekit_room: null,
    class: { id: "cls-3", title: "러시아어 문화 특강", max_students: 10 },
    tutor: { id: "t1", name: "강사1", avatar_url: null },
  },
  {
    id: "s4", class_id: "cls-4", tutor_id: "t1", created_at: "2026-12-01T00:00:00.000Z",
    starts_at: "2026-12-16T10:00:00.000Z", ends_at: "2026-12-16T12:00:00.000Z",
    status: "scheduled", livekit_room: null,
    class: { id: "cls-4", title: "러시아어 과제 제출", max_students: 10 },
    tutor: { id: "t1", name: "강사1", avatar_url: null },
  },
  {
    id: "s5", class_id: "cls-5", tutor_id: "t1", created_at: "2026-12-01T00:00:00.000Z",
    starts_at: "2026-12-17T10:00:00.000Z", ends_at: "2026-12-17T12:00:00.000Z",
    status: "scheduled", livekit_room: null,
    class: { id: "cls-5", title: "한국어 발음 교정", max_students: 10 },
    tutor: { id: "t1", name: "강사1", avatar_url: null },
  },
  {
    id: "s6", class_id: "cls-6", tutor_id: "t1", created_at: "2026-12-01T00:00:00.000Z",
    starts_at: "2026-12-19T10:00:00.000Z", ends_at: "2026-12-19T12:00:00.000Z",
    status: "scheduled", livekit_room: null,
    class: { id: "cls-6", title: "한국어 중간고사", max_students: 10 },
    tutor: { id: "t1", name: "강사1", avatar_url: null },
  },
  // 다일 일정 (더 긴 span, slot 1이상)
  {
    id: "s1", class_id: "cls-1", tutor_id: "t1", created_at: "2026-12-01T00:00:00.000Z",
    starts_at: "2026-12-02T10:00:00.000Z", ends_at: "2026-12-13T12:00:00.000Z",
    status: "scheduled", livekit_room: null,
    class: { id: "cls-1", title: "러시아어 초급 - 기초 문법", max_students: 15 },
    tutor: { id: "t1", name: "강사1", avatar_url: null },
  },
  {
    id: "s2", class_id: "cls-2", tutor_id: "t1", created_at: "2026-12-01T00:00:00.000Z",
    starts_at: "2026-12-04T14:00:00.000Z", ends_at: "2026-12-24T16:00:00.000Z",
    status: "scheduled", livekit_room: null,
    class: { id: "cls-2", title: "한국어 중급 - 회화 연습", max_students: 15 },
    tutor: { id: "t1", name: "강사1", avatar_url: null },
  },
];

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const locale = useLocale();

  // 서버에서는 placeholder, 클라이언트에서는 실제 현재 날짜로 초기화
  const [year,  setYear]  = useState(() =>
    typeof window === "undefined" ? 2000 : new Date().getFullYear()
  );
  const [month, setMonth] = useState(() =>
    typeof window === "undefined" ? 1 : new Date().getMonth() + 1
  );

  const { schedules, isLoading, error, refetch } = useSchedules(year, month);

  const handlePrevMonth = () => month === 1 ? (setYear(year - 1), setMonth(12)) : setMonth(month - 1);
  const handleNextMonth = () => month === 12 ? (setYear(year + 1), setMonth(1)) : setMonth(month + 1);

  // 실데이터가 없는 2026년 12월에는 샘플 데이터 표시
  const displaySchedules = !isLoading && schedules.length === 0 && year === 2026 && month === 12
    ? SAMPLE_SCHEDULES
    : schedules;

  const labels = {
    welcome:   locale === "ko" ? "안녕하세요" : "Добро пожаловать",
    dashboard: locale === "ko" ? "대시보드"   : "Дашборд",
    thisMonth: locale === "ko" ? "이번 달 수업" : "Занятий в этом месяце",
    upcoming:  locale === "ko" ? "예정 수업"  : "Ближайших занятий",
    noLesson:  locale === "ko" ? "이번 달 수업이 없습니다." : "В этом месяце занятий нет.",
    loading:   locale === "ko" ? "불러오는 중…" : "Загрузка…",
    retry:     locale === "ko" ? "다시 시도"   : "Повторить",
  };

  if (authLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <span className="text-sm text-foreground/45">{labels.loading}</span>
      </div>
    );
  }

  const upcoming = schedules.filter((s) =>
    s.status === "scheduled" || s.status === "live"
  );

  const roleLabel = user
    ? (ROLE_LABEL[user.role]?.[locale] ?? user.role)
    : "";

  return (
    <>
      <Header />

      <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full px-4 py-6 gap-6">

        {/* 환영 & 역할 뱃지 */}
        {/* <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-foreground/45">{labels.welcome}</p>
            <h1 className="text-xl font-bold text-foreground mt-0.5">
              {user?.name ?? "—"}
            </h1>
          </div>
          <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            {roleLabel}
          </span>
        </div> */}

        {/* 요약 카드 */}
        {/* <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_16px_rgba(0,0,0,0.4)] flex flex-col gap-1">
            <span className="text-xs text-foreground/45">{labels.thisMonth}</span>
            <span className="text-2xl font-bold text-foreground">
              {isLoading ? "…" : schedules.length}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_16px_rgba(0,0,0,0.4)] flex flex-col gap-1">
            <span className="text-xs text-foreground/45">{labels.upcoming}</span>
            <span className="text-2xl font-bold text-primary">
              {isLoading ? "…" : upcoming.length}
            </span>
          </div>
        </div> */}

        {/* 에러 */}
        {error && (
          <div className="text-sm text-red-400 flex items-center gap-3 p-3 rounded-xl bg-red-500/8">
            <span>{error}</span>
            <button
              type="button"
              onClick={refetch}
              className="text-xs font-medium text-red-400 underline"
            >
              {labels.retry}
            </button>
          </div>
        )}

        {/* 달력 */}
        <div className="p-4 rounded-2xl bg-surface shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.42)]">
          {isLoading ? (
            <div className="h-64 flex items-center justify-center">
              <span className="text-sm text-foreground/35">{labels.loading}</span>
            </div>
          ) : (
            <Calendar
              year={year}
              month={month}
              schedules={displaySchedules}
              onMonthChange={(y, m) => { setYear(y); setMonth(m); }}
            />
          )}
        </div>

        {/* 빈 상태 */}
        {!isLoading && schedules.length === 0 && (
          <p className="text-center text-sm text-foreground/35">{labels.noLesson}</p>
        )}

      </main>

      {/* 모바일 FAB */}
      <CalendarFAB onPrevMonth={handlePrevMonth} onNextMonth={handleNextMonth} />
    </>
  );
}
