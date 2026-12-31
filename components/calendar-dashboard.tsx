"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAppUi } from "@/components/app-providers";
import type { Role } from "@/lib/rbac";

type CalendarView = "month" | "week" | "day";
type EventCategory = "regular" | "practice" | "special" | "exam";

type ClassEvent = {
  id: string;
  title: string;
  category: EventCategory;
  start: Date;
  end: Date;
  roomId: string;
  instructorId: string;
  studentIds: string[];
};

type WeekSegment = {
  event: ClassEvent;
  startCol: number;
  endCol: number;
  span: number;
  row: number;
};

const CURRENT_STUDENT_ID = "student-minji";
const CURRENT_INSTRUCTOR_ID = "instructor-sofia";

const CATEGORY_CLASS: Record<EventCategory, string> = {
  regular: "bg-ev-blue/80 text-white",
  practice: "bg-ev-purple/90 text-white",
  special: "bg-ev-green/80 text-white",
  exam: "bg-ev-red/80 text-white",
};

const WEEKDAY_LABELS: Record<"ko" | "ru", string[]> = {
  ko: ["일", "월", "화", "수", "목", "금", "토"],
  ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
};

const COPY = {
  ko: {
    now: "now",
    month: "month",
    week: "week",
    day: "day",
    noEvents: "일정이 없습니다.",
    details: "일정 상세",
    join: "실시간 수업 입장",
    close: "닫기",
    instructor: "강사",
    students: "수강생 수",
    category: "분류",
    regular: "정규",
    practice: "회화 연습",
    special: "특강",
    exam: "평가",
  },
  ru: {
    now: "now",
    month: "month",
    week: "week",
    day: "day",
    noEvents: "Нет событий.",
    details: "Детали занятия",
    join: "Войти в онлайн-класс",
    close: "Закрыть",
    instructor: "Преподаватель",
    students: "Студентов",
    category: "Категория",
    regular: "Базовый",
    practice: "Практика",
    special: "Спец",
    exam: "Экзамен",
  },
} as const;

function startOfDay(date: Date): Date {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function endOfDay(date: Date): Date {
  const value = new Date(date);
  value.setHours(23, 59, 59, 999);
  return value;
}

function addDays(date: Date, count: number): Date {
  const value = new Date(date);
  value.setDate(value.getDate() + count);
  return value;
}

function addMonths(date: Date, count: number): Date {
  const value = new Date(date);
  value.setMonth(value.getMonth() + count);
  return value;
}

function startOfWeek(date: Date): Date {
  const value = startOfDay(date);
  return addDays(value, -value.getDay());
}

function endOfWeek(date: Date): Date {
  return endOfDay(addDays(startOfWeek(date), 6));
}

function sameDate(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function overlaps(startA: Date, endA: Date, startB: Date, endB: Date): boolean {
  return startA <= endB && endA >= startB;
}

function sortByStart(events: ClassEvent[]): ClassEvent[] {
  return [...events].sort((a, b) => a.start.getTime() - b.start.getTime());
}

function buildSeedEvents(now: Date): ClassEvent[] {
  const base = new Date(now.getFullYear(), now.getMonth(), 1);

  const at = (offset: number, hour: number, minute = 0) => {
    const value = new Date(base);
    value.setDate(base.getDate() + offset);
    value.setHours(hour, minute, 0, 0);
    return value;
  };

  return [
    {
      id: "ev-regular-1",
      title: "KO Speaking A1",
      category: "regular",
      start: at(1, 10),
      end: at(1, 11, 30),
      roomId: "ko-a1",
      instructorId: "instructor-sofia",
      studentIds: ["student-minji", "student-ivan"],
    },
    {
      id: "ev-regular-2",
      title: "한국어 중급 - 회화 연습",
      category: "practice",
      start: at(4, 19),
      end: at(4, 20, 30),
      roomId: "ru-b1",
      instructorId: "instructor-sofia",
      studentIds: ["student-minji", "student-olga"],
    },
    {
      id: "ev-special-1",
      title: "러시아어 초급 - 기초 문법",
      category: "regular",
      start: at(8, 9),
      end: at(10, 17),
      roomId: "bootcamp-01",
      instructorId: "instructor-sofia",
      studentIds: ["student-minji", "student-ivan", "student-olga"],
    },
    {
      id: "ev-exam-1",
      title: "Mid-term Oral Exam",
      category: "exam",
      start: at(14, 13),
      end: at(15, 16),
      roomId: "exam-mid",
      instructorId: "instructor-sofia",
      studentIds: ["student-minji"],
    },
    {
      id: "ev-regular-3",
      title: "Teacher Workshop",
      category: "special",
      start: at(19, 11),
      end: at(19, 13),
      roomId: "teachers-lab",
      instructorId: "instructor-sofia",
      studentIds: [],
    },
    {
      id: "ev-regular-4",
      title: "1:1 Coaching",
      category: "regular",
      start: at(22, 18),
      end: at(22, 19),
      roomId: "coach-11",
      instructorId: "instructor-elena",
      studentIds: ["student-ivan"],
    },
    {
      id: "ev-special-2",
      title: "한국어 중급 - 회화 연습",
      category: "practice",
      start: at(24, 10),
      end: at(26, 18),
      roomId: "culture-day",
      instructorId: "instructor-sofia",
      studentIds: ["student-minji", "student-olga", "student-ivan"],
    },
  ];
}

function filterByRole(events: ClassEvent[], role: Role): ClassEvent[] {
  if (role === "GUEST") {
    return [];
  }

  if (role === "STUDENT") {
    return events.filter((event) => event.studentIds.includes(CURRENT_STUDENT_ID));
  }

  if (role === "INSTRUCTOR") {
    return events.filter((event) => event.instructorId === CURRENT_INSTRUCTOR_ID);
  }

  return events;
}

function getMonthWeeks(cursor: Date): Date[][] {
  const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);

  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);

  const days: Date[] = [];
  for (let day = gridStart; day <= gridEnd; day = addDays(day, 1)) {
    days.push(day);
  }

  const weeks: Date[][] = [];
  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }

  return weeks;
}

function placeWeekSegments(events: ClassEvent[], weekStart: Date): {
  placed: WeekSegment[];
  rows: number;
} {
  const weekEnd = endOfWeek(weekStart);

  const visible = events
    .filter((event) => overlaps(event.start, event.end, weekStart, weekEnd))
    .map((event) => {
      const clippedStart = event.start < weekStart ? weekStart : startOfDay(event.start);
      const clippedEnd = event.end > weekEnd ? weekEnd : endOfDay(event.end);
      const startCol = Math.max(0, clippedStart.getDay());
      const endCol = Math.min(6, clippedEnd.getDay());
      return {
        event,
        startCol,
        endCol,
        span: endCol - startCol + 1,
      };
    })
    .sort((a, b) => {
      if (a.startCol !== b.startCol) {
        return a.startCol - b.startCol;
      }
      return b.span - a.span;
    });

  const occupancy: boolean[][] = [];
  const placed: WeekSegment[] = [];

  for (const segment of visible) {
    let rowIndex = 0;

    while (true) {
      if (!occupancy[rowIndex]) {
        occupancy[rowIndex] = new Array(7).fill(false);
      }

      const row = occupancy[rowIndex];
      const blocked = row
        .slice(segment.startCol, segment.endCol + 1)
        .some((value) => value);

      if (!blocked) {
        for (let day = segment.startCol; day <= segment.endCol; day += 1) {
          row[day] = true;
        }

        placed.push({ ...segment, row: rowIndex });
        break;
      }

      rowIndex += 1;
    }
  }

  return {
    placed,
    rows: Math.max(1, occupancy.length),
  };
}

function formatDateRange(locale: "ko" | "ru", start: Date, end: Date): string {
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
  });

  const timeFormatter = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  if (sameDate(start, end)) {
    return `${dateFormatter.format(start)} ${timeFormatter.format(start)}-${timeFormatter.format(end)}`;
  }

  return `${dateFormatter.format(start)} ${timeFormatter.format(start)} ~ ${dateFormatter.format(end)} ${timeFormatter.format(end)}`;
}

function getCategoryLabel(locale: "ko" | "ru", category: EventCategory): string {
  if (category === "regular") {
    return COPY[locale].regular;
  }

  if (category === "practice") {
    return COPY[locale].practice;
  }

  if (category === "special") {
    return COPY[locale].special;
  }

  return COPY[locale].exam;
}

function pad2(value: number): string {
  return value.toString().padStart(2, "0");
}

export function CalendarDashboard() {
  const { locale, role } = useAppUi();
  const copy = COPY[locale];
  const [view, setView] = useState<CalendarView>("month");
  const [cursor, setCursor] = useState<Date>(startOfDay(new Date()));
  const [selectedEvent, setSelectedEvent] = useState<ClassEvent | null>(null);

  const allEvents = useMemo(() => sortByStart(buildSeedEvents(new Date())), []);
  const roleEvents = useMemo(() => filterByRole(allEvents, role), [allEvents, role]);

  const monthWeeks = useMemo(() => getMonthWeeks(cursor), [cursor]);
  const weekDays = useMemo(() => {
    const start = startOfWeek(cursor);
    return new Array(7).fill(null).map((_, index) => addDays(start, index));
  }, [cursor]);

  const dayEvents = useMemo(
    () => roleEvents.filter((event) => overlaps(event.start, event.end, startOfDay(cursor), endOfDay(cursor))),
    [cursor, roleEvents],
  );

  const monthLabel = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
  }).format(cursor);

  const moveCursor = (direction: -1 | 1) => {
    if (view === "month") {
      setCursor((current) => addMonths(current, direction));
      return;
    }

    if (view === "week") {
      setCursor((current) => addDays(current, direction * 7));
      return;
    }

    setCursor((current) => addDays(current, direction));
  };

  return (
    <section className="pb-14">
      {/* Control bar: matches reference — left buttons, centered month title, right view toggles */}
      <header className="mb-4 grid grid-cols-[auto_1fr_auto] items-center rounded-2xl bg-surface px-6 py-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => moveCursor(-1)}
            className="interactive-backlight flex h-8 w-8 items-center justify-center rounded-full bg-[#568243] text-sm text-white"
          >
            {"<"}
          </button>
          <button
            type="button"
            onClick={() => setCursor(startOfDay(new Date()))}
            className="interactive-backlight flex h-8 items-center rounded-full bg-[#568243] px-3 text-xs text-white"
          >
            {copy.now}
          </button>
          <button
            type="button"
            onClick={() => moveCursor(1)}
            className="interactive-backlight flex h-8 w-8 items-center justify-center rounded-full bg-[#568243] text-sm text-white"
          >
            {">"}
          </button>
        </div>

        <div className="text-center text-[42px] font-bold leading-none text-[#e0e0e0]">
          {cursor.getMonth() + 1}{locale === "ko" ? "월" : ""}
        </div>

        <div className="flex items-center gap-2 justify-self-end">
          {(["month", "week", "day"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={`interactive-backlight flex h-8 items-center rounded-full px-3 text-xs ${
                view === mode
                  ? "bg-[#568243] text-white"
                  : "bg-[#568243]/60 text-white/80"
              }`}
            >
              {copy[mode]}
            </button>
          ))}
        </div>
      </header>

      {/* Calendar board container */}
      <div className="relative">
        {/* Year/month label at top-right of board area */}
        <div className="absolute -top-5 right-2 text-[10px] text-[#6a6a6a]">
          {monthLabel}
        </div>

        {/* Weekday header strip — single continuous bar matching reference */}
        <div className="mb-0 grid grid-cols-7 rounded-t-lg bg-[#222c21] py-1.5 text-center text-xs">
          {WEEKDAY_LABELS[locale].map((label, index) => (
            <div
              key={label}
              className={`${
                index === 0
                  ? "text-[#c47070]"
                  : index === 6
                    ? "text-[#5b7ab8]"
                    : "text-[#a0a0a0]"
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        {view === "month" ? (
          <div className="overflow-hidden rounded-b-lg bg-surface">
            {monthWeeks.map((week, index) => {
              const weekStart = week[0];
              const { placed, rows } = placeWeekSegments(roleEvents, weekStart);
              const eventTrackHeight = rows * 22 + 6;
              const dayCellHeight = 72;

              return (
                <div
                  key={`${weekStart.toISOString()}-${index}`}
                  className={`${index > 0 ? "border-t border-[#2a2e2a]" : ""}`}
                >
                  {/* Event bars track */}
                  {eventTrackHeight > 6 ? (
                    <div style={{ height: eventTrackHeight }}>
                      <div className="grid h-full grid-cols-7 auto-rows-[20px] gap-x-1 gap-y-1 px-1 pt-1">
                        {placed.map((segment) => (
                          <button
                            key={`${segment.event.id}-${segment.startCol}-${segment.endCol}`}
                            type="button"
                            onClick={() => setSelectedEvent(segment.event)}
                            title={segment.event.title}
                            className={`calendar-event-pill ${CATEGORY_CLASS[segment.event.category]} rounded px-2 text-left text-[11px] leading-[20px]`}
                            style={{
                              gridColumn: `${segment.startCol + 1} / span ${segment.span}`,
                              gridRow: segment.row + 1,
                            }}
                          >
                            {segment.event.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Day number cells — right-aligned per reference */}
                  <div className="grid grid-cols-7">
                    {week.map((date) => {
                      const inMonth = date.getMonth() === cursor.getMonth();
                      const today = sameDate(date, new Date());

                      return (
                        <div
                          key={date.toISOString()}
                          className="flex items-start justify-end border-r border-[#2a2e2a] px-2 pt-1 last:border-r-0"
                          style={{ minHeight: dayCellHeight }}
                        >
                          <span
                            className={`inline-flex h-[19px] w-[19px] items-center justify-center rounded-full text-[11px] ${
                              today
                                ? "bg-[#568243] text-white"
                                : inMonth
                                  ? "text-[#d0d0d0]"
                                  : "text-[#3a3f3a]"
                            }`}
                          >
                            {pad2(date.getDate())}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        {view === "week" ? (
          <div className="grid gap-1.5 md:grid-cols-7">
            {weekDays.map((date) => {
              const events = roleEvents.filter((event) =>
                overlaps(event.start, event.end, startOfDay(date), endOfDay(date)),
              );

              return (
                <section key={date.toISOString()} className="rounded-xl border border-subtle bg-surface-sub/50 p-2">
                  <div className="mb-1.5 text-[11px] text-ink-sub">
                    {new Intl.DateTimeFormat(locale, {
                      month: "short",
                      day: "numeric",
                      weekday: "short",
                    }).format(date)}
                  </div>

                  <div className="space-y-1">
                    {events.length === 0 ? (
                      <div className="text-xs text-ink-muted">{copy.noEvents}</div>
                    ) : (
                      events.map((event) => (
                        <button
                          key={event.id}
                          type="button"
                          onClick={() => setSelectedEvent(event)}
                          title={event.title}
                          className={`calendar-event-pill ${CATEGORY_CLASS[event.category]} w-full rounded-md px-2 py-1 text-left text-[11px]`}
                        >
                          {event.title}
                        </button>
                      ))
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        ) : null}

        {view === "day" ? (
          <div className="space-y-2">
            {dayEvents.length === 0 ? (
              <div className="rounded-xl border border-subtle bg-surface-sub/50 p-4 text-sm text-ink-muted">
                {copy.noEvents}
              </div>
            ) : (
              dayEvents.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => setSelectedEvent(event)}
                  className="surface-backlight block w-full rounded-xl border border-subtle bg-surface-sub/50 p-4 text-left"
                >
                  <div className="text-sm font-semibold">{event.title}</div>
                  <div className="mt-1 text-xs text-ink-sub">
                    {formatDateRange(locale, event.start, event.end)}
                  </div>
                </button>
              ))
            )}
          </div>
        ) : null}
      </div>

      {selectedEvent ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-subtle bg-surface p-5 shadow-2xl">
            <h2 className="text-xl font-semibold">{copy.details}</h2>
            <div className="mt-3 space-y-2 text-sm">
              <p>
                <span className="text-ink-muted">Title:</span> {selectedEvent.title}
              </p>
              <p>
                <span className="text-ink-muted">{copy.category}:</span>{" "}
                {getCategoryLabel(locale, selectedEvent.category)}
              </p>
              <p>
                <span className="text-ink-muted">Time:</span>{" "}
                {formatDateRange(locale, selectedEvent.start, selectedEvent.end)}
              </p>
              <p>
                <span className="text-ink-muted">{copy.instructor}:</span>{" "}
                {selectedEvent.instructorId}
              </p>
              <p>
                <span className="text-ink-muted">{copy.students}:</span>{" "}
                {selectedEvent.studentIds.length}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="rounded-full border border-subtle px-4 py-2 text-sm"
              >
                {copy.close}
              </button>
              <Link
                href={`/classroom/${selectedEvent.roomId}`}
                className="interactive-backlight rounded-full bg-brand px-4 py-2 text-sm text-ink-inverse"
              >
                {copy.join}
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
