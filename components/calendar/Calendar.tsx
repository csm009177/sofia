"use client";

import { useState, useMemo } from "react";
import { useLocale } from "@/components/language/LanguageToggle";
import type { ScheduleWithDetails } from "@/features/schedules/useSchedules";
import ScheduleModal from "./ScheduleModal";

interface CalendarProps {
  year: number;
  month: number;              // 1-indexed
  schedules: ScheduleWithDetails[];
  onMonthChange: (year: number, month: number) => void;
}

const STATUS_DOT: Record<string, string> = {
  scheduled: "bg-primary",
  live:      "bg-green-500",
  done:      "bg-foreground/25",
  cancelled: "bg-red-400",
};

const KO_DAYS = ["일", "월", "화", "수", "목", "금", "토"];
const RU_DAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

export default function Calendar({ year, month, schedules, onMonthChange }: CalendarProps) {
  const locale = useLocale();
  const [selected, setSelected] = useState<ScheduleWithDetails | null>(null);

  const days = locale === "ko" ? KO_DAYS : RU_DAYS;

  // 월 헤더 문자열
  const monthLabel = new Date(year, month - 1).toLocaleString(
    locale === "ko" ? "ko-KR" : "ru-RU",
    { year: "numeric", month: "long" },
  );

  // 달력 그리드 생성 (6주 × 7일)
  const cells = useMemo(() => {
    const firstDow = new Date(year, month - 1, 1).getDay(); // 0=일
    const lastDate = new Date(year, month, 0).getDate();
    const grid: (number | null)[] = [];

    for (let i = 0; i < firstDow; i++) grid.push(null);
    for (let d = 1; d <= lastDate; d++) grid.push(d);
    while (grid.length % 7 !== 0) grid.push(null);
    return grid;
  }, [year, month]);

  // 날짜 → 스케줄 맵
  const scheduleMap = useMemo(() => {
    const map = new Map<number, ScheduleWithDetails[]>();
    for (const s of schedules) {
      const d = new Date(s.starts_at).getDate();
      if (!map.has(d)) map.set(d, []);
      map.get(d)!.push(s);
    }
    return map;
  }, [schedules]);

  const today = new Date();
  const isToday = (d: number) =>
    d === today.getDate() && month === today.getMonth() + 1 && year === today.getFullYear();

  const prevMonth = () => {
    if (month === 1) onMonthChange(year - 1, 12);
    else onMonthChange(year, month - 1);
  };
  const nextMonth = () => {
    if (month === 12) onMonthChange(year + 1, 1);
    else onMonthChange(year, month + 1);
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* 월 네비게이션 */}
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={prevMonth}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-foreground/60"
          aria-label="이전 달"
        >
          ‹
        </button>
        <h2 className="text-base font-semibold text-foreground">{monthLabel}</h2>
        <button
          type="button"
          onClick={nextMonth}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-foreground/60"
          aria-label="다음 달"
        >
          ›
        </button>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 text-center">
        {days.map((d, i) => (
          <span
            key={d}
            className={`text-xs font-medium py-1 ${
              i === 0 ? "text-red-400" : i === 6 ? "text-primary" : "text-foreground/45"
            }`}
          >
            {d}
          </span>
        ))}
      </div>

      {/* 날짜 그리드 */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />;

          const dow = idx % 7;
          const daySched = scheduleMap.get(day) ?? [];
          const hasLive = daySched.some((s) => s.status === "live");

          return (
            <button
              key={`day-${day}`}
              type="button"
              onClick={() => daySched.length > 0 && setSelected(daySched[0])}
              className={`relative flex flex-col items-center py-1.5 rounded-xl transition-colors ${
                isToday(day)
                  ? "bg-primary text-primary-foreground font-bold"
                  : "text-foreground hover:bg-primary/8"
              } ${dow === 0 ? "text-red-400" : dow === 6 ? "text-primary" : ""} ${
                isToday(day) ? "" : dow === 0 || dow === 6 ? "" : ""
              }`}
            >
              <span className={`text-sm leading-none ${isToday(day) ? "text-primary-foreground" : ""}`}>
                {day}
              </span>

              {/* 스케줄 도트 (최대 3개) */}
              {daySched.length > 0 && (
                <div className="flex gap-0.5 mt-1">
                  {daySched.slice(0, 3).map((s, i) => (
                    <span
                      key={i}
                      className={`w-1 h-1 rounded-full ${
                        isToday(day) ? "bg-primary-foreground/70" : (STATUS_DOT[s.status] ?? "bg-foreground/30")
                      } ${hasLive && s.status === "live" ? "animate-pulse" : ""}`}
                    />
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* 선택된 날의 스케줄 모달 */}
      {selected && (
        <ScheduleModal schedule={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
