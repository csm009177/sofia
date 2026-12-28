"use client";

import { useState, useMemo } from "react";
import { useLocale } from "@/components/language/LanguageToggle";
import type { ScheduleWithDetails } from "@/features/schedules/useSchedules";
import ScheduleModal from "./ScheduleModal";

interface CalendarProps {
  year: number;
  month: number; // 1-indexed
  schedules: ScheduleWithDetails[];
  onMonthChange: (year: number, month: number) => void;
}

// class_id → color (순환)
const BAR_COLORS = [
  "bg-[#5b8def] text-white",
  "bg-[#a855f7] text-white",
  "bg-[#22c55e] text-white",
  "bg-[#f43f5e] text-white",
  "bg-[#f97316] text-white",
  "bg-[#06b6d4] text-white",
  "bg-[#eab308] text-white",
];

const STATUS_OVERRIDE: Record<string, string> = {
  live:      "bg-[#22c55e] text-white animate-pulse",
  done:      "bg-foreground/20 text-foreground/50",
  cancelled: "bg-red-400 text-white line-through",
};

// 월-일 순서 (Mon=0 … Sun=6)
const KO_DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const RU_DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

type ViewMode = "month" | "week" | "day";

export default function Calendar({ year, month, schedules, onMonthChange }: CalendarProps) {
  const locale = useLocale();
  const [selected, setSelected] = useState<ScheduleWithDetails | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("month");

  const days = locale === "ko" ? KO_DAYS : RU_DAYS;

  const monthLabel =
    locale === "ko"
      ? `${month}월`
      : new Date(year, month - 1).toLocaleString("ru-RU", { month: "long" });

  // Mon-first firstDow (0=Mon … 6=Sun)
  const firstDow = useMemo(() => (new Date(year, month - 1, 1).getDay() + 6) % 7, [year, month]);
  const lastDate  = useMemo(() => new Date(year, month, 0).getDate(), [year, month]);

  // 6×7 그리드 (null = 빈 칸)
  const cells = useMemo(() => {
    const grid: (number | null)[] = [];
    for (let i = 0; i < firstDow; i++) grid.push(null);
    for (let d = 1; d <= lastDate; d++) grid.push(d);
    while (grid.length % 7 !== 0) grid.push(null);
    return grid;
  }, [firstDow, lastDate]);

  const weeks = useMemo(() => {
    const rows: (number | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  }, [cells]);

  // class_id → color index 매핑
  const classColorMap = useMemo(() => {
    const map = new Map<string, number>();
    let idx = 0;
    for (const s of schedules) {
      if (s.class_id && !map.has(s.class_id)) map.set(s.class_id, idx++ % BAR_COLORS.length);
    }
    return map;
  }, [schedules]);

  // 이벤트 바 계산: row/colStart/colEnd/slot(겹침 방지)
  const eventBars = useMemo(() => {
    type Bar = {
      schedule: ScheduleWithDetails;
      row: number;
      colStart: number;
      colEnd: number;
      slot: number;
      colorCls: string;
    };

    // slot 할당용 (row → col별 사용 슬롯 최대값)
    const slotMap: number[][] = Array.from({ length: weeks.length }, () => Array(7).fill(0));

    const bars: Bar[] = [];

    for (const s of schedules) {
      const startDate = new Date(s.starts_at);
      const endDate   = new Date(s.ends_at);

      const startDay = startDate.getFullYear() === year && startDate.getMonth() === month - 1
        ? startDate.getDate() : 1;
      const endDay = endDate.getFullYear() === year && endDate.getMonth() === month - 1
        ? endDate.getDate() : lastDate;

      const startCell = firstDow + startDay - 1;
      const endCell   = firstDow + endDay   - 1;
      const startRow  = Math.floor(startCell / 7);
      const endRow    = Math.floor(endCell   / 7);

      const colorCls = STATUS_OVERRIDE[s.status]
        ?? BAR_COLORS[classColorMap.get(s.class_id ?? "") ?? 0];

      for (let row = startRow; row <= endRow && row < weeks.length; row++) {
        const cs = row === startRow ? startCell - row * 7 : 0;
        const ce = row === endRow   ? endCell   - row * 7 : 6;

        // 슬롯 = 이 행에서 cs~ce 범위의 최대 사용 슬롯
        let slot = 0;
        for (let c = cs; c <= ce; c++) slot = Math.max(slot, slotMap[row][c]);
        for (let c = cs; c <= ce; c++) slotMap[row][c] = slot + 1;

        bars.push({ schedule: s, row, colStart: cs, colEnd: ce, slot, colorCls });
      }
    }
    return bars;
  }, [schedules, year, month, firstDow, lastDate, weeks.length, classColorMap]);

  const today = new Date();
  const isToday = (d: number) =>
    d === today.getDate() && month === today.getMonth() + 1 && year === today.getFullYear();

  const prevMonth = () => month === 1 ? onMonthChange(year - 1, 12) : onMonthChange(year, month - 1);
  const nextMonth = () => month === 12 ? onMonthChange(year + 1, 1) : onMonthChange(year, month + 1);
  const goNow    = () => { const n = new Date(); onMonthChange(n.getFullYear(), n.getMonth() + 1); };

  // 슬롯당 높이 (px)
  const SLOT_H  = 22;
  const DATE_H  = 28; // 날짜 숫자 행 높이
  const ROW_PAD = 4;

  const maxSlots = useMemo(() => {
    const perRow = Array(weeks.length).fill(0);
    for (const b of eventBars) perRow[b.row] = Math.max(perRow[b.row], b.slot + 1);
    return perRow;
  }, [eventBars, weeks.length]);

  const viewLabels = locale === "ko"
    ? { month: "month", week: "week", day: "day" }
    : { month: "месяц", week: "неделя", day: "день" };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* ── 상단 네비게이션 ── */}

      {/* 데스크톱: 가로 한 줄 */}
      <div className="hidden lg:flex items-center justify-between px-1">
        <div className="flex items-center gap-1">
          <button type="button" onClick={prevMonth} aria-label="이전 달"
            className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg leading-none">
            ‹
          </button>
          <button type="button" onClick={goNow}
            className="h-9 px-3 rounded-full bg-primary text-primary-foreground text-xs font-bold tracking-wide">
            NOW
          </button>
          <button type="button" onClick={nextMonth} aria-label="다음 달"
            className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg leading-none">
            ›
          </button>
        </div>
        <h2 className="text-2xl font-black text-foreground tracking-tight">{monthLabel}</h2>
        <div className="flex items-center rounded-full border border-foreground/15 overflow-hidden text-xs font-semibold">
          {(["month", "week", "day"] as ViewMode[]).map((v) => (
            <button key={v} type="button" onClick={() => setViewMode(v)}
              className={`px-3 py-1.5 transition-colors ${viewMode === v ? "bg-primary text-primary-foreground" : "text-foreground/50 hover:text-foreground"}`}>
              {viewLabels[v]}
            </button>
          ))}
        </div>
      </div>

      {/* 모바일: 세로 3행 */}
      <div className="lg:hidden flex flex-col items-center gap-2 px-1">
        {/* 1행: 월 타이틀 */}
        <h2 className="text-3xl font-black text-foreground tracking-tight">{monthLabel}</h2>

        {/* 2행: 이전/NOW/다음 */}
        <div className="flex items-center gap-2">
          <button type="button" onClick={prevMonth} aria-label="이전 달"
            className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xl leading-none">
            ‹
          </button>
          <button type="button" onClick={goNow}
            className="h-10 px-5 rounded-full bg-primary text-primary-foreground text-sm font-bold tracking-wide">
            NOW
          </button>
          <button type="button" onClick={nextMonth} aria-label="다음 달"
            className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xl leading-none">
            ›
          </button>
        </div>

        {/* 3행: view 토글 */}
        <div className="flex items-center rounded-full border border-foreground/15 overflow-hidden text-xs font-semibold">
          {(["month", "week", "day"] as ViewMode[]).map((v) => (
            <button key={v} type="button" onClick={() => setViewMode(v)}
              className={`px-4 py-2 transition-colors ${viewMode === v ? "bg-primary text-primary-foreground" : "text-foreground/50"}`}>
              {viewLabels[v]}
            </button>
          ))}
        </div>
      </div>

      {/* ── 캘린더 카드 ── */}
      <div className="rounded-2xl border border-foreground/8 bg-surface overflow-hidden">
        {/* 요일 헤더 */}
        <div className="grid grid-cols-7 border-b border-foreground/8">
          {days.map((d, i) => (
            <div
              key={d}
              className={`py-2.5 text-center text-xs font-semibold tracking-wide border-r last:border-r-0 border-foreground/8 ${
                i === 5 ? "text-primary/70" : i === 6 ? "text-red-400/80" : "text-foreground/50"
              }`}
            >
              {d}
            </div>
          ))}
        </div>

        {/* 주 행 */}
        {weeks.map((week, rowIdx) => {
          const rowH = DATE_H + maxSlots[rowIdx] * SLOT_H + ROW_PAD;
          const rowBars = eventBars.filter((b) => b.row === rowIdx);

          return (
            <div
              key={rowIdx}
              className="relative grid grid-cols-7 border-b last:border-b-0 border-foreground/8"
              style={{ height: rowH }}
            >
              {/* 날짜 숫자 */}
              {week.map((day, colIdx) => (
                <div
                  key={colIdx}
                  className="border-r last:border-r-0 border-foreground/8 pt-1 pr-2"
                >
                  {day && (
                    <span
                      className={`block text-sm leading-none w-6 ml-auto rounded-full text-center py-0.5 ${
                        isToday(day)
                          ? "bg-primary text-primary-foreground font-bold"
                          : colIdx === 5
                          ? "text-primary/80"
                          : colIdx === 6
                          ? "text-red-400/80"
                          : "text-foreground/70"
                      }`}
                    >
                      {day}
                    </span>
                  )}
                </div>
              ))}

              {/* 이벤트 바 */}
              {rowBars.map((bar, i) => {
                const left  = `${(bar.colStart / 7) * 100}%`;
                const right = `${((6 - bar.colEnd) / 7) * 100}%`;
                const top   = DATE_H + bar.slot * SLOT_H;

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelected(bar.schedule)}
                    title={bar.schedule.class?.title ?? ""}
                    style={{ position: "absolute", left, right, top, height: SLOT_H - 3 }}
                    className={`${bar.colorCls} text-left text-[11px] font-medium px-2 rounded-md truncate z-10 mx-0.5`}
                  >
                    {bar.schedule.class?.title ?? "수업"}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* 선택된 스케줄 모달 */}
      {selected && <ScheduleModal schedule={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}


