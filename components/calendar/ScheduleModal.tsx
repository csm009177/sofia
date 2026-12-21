"use client";

import { createPortal } from "react-dom";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/components/language/LanguageToggle";
import type { ScheduleWithDetails } from "@/features/schedules/useSchedules";

interface ScheduleModalProps {
  schedule: ScheduleWithDetails;
  onClose: () => void;
}

const STATUS_LABEL: Record<string, { ko: string; ru: string; color: string }> = {
  scheduled: { ko: "예약됨",  ru: "Запланировано", color: "text-primary" },
  live:      { ko: "진행 중", ru: "Идёт сейчас",   color: "text-green-500" },
  done:      { ko: "완료",    ru: "Завершено",      color: "text-foreground/40" },
  cancelled: { ko: "취소됨",  ru: "Отменено",       color: "text-red-400" },
};

function fmt(iso: string, locale: "ko" | "ru") {
  return new Date(iso).toLocaleString(locale === "ko" ? "ko-KR" : "ru-RU", {
    month: "short", day: "numeric", weekday: "short",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function ScheduleModal({ schedule, onClose }: ScheduleModalProps) {
  const locale = useLocale();
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const st = STATUS_LABEL[schedule.status] ?? STATUS_LABEL.scheduled;
  const isLive = schedule.status === "live";

  const labels = {
    class:   locale === "ko" ? "수업"      : "Класс",
    tutor:   locale === "ko" ? "강사"      : "Преподаватель",
    start:   locale === "ko" ? "시작"      : "Начало",
    end:     locale === "ko" ? "종료"      : "Конец",
    status:  locale === "ko" ? "상태"      : "Статус",
    enter:   locale === "ko" ? "강의실 입장" : "Войти в класс",
    close:   locale === "ko" ? "닫기"      : "Закрыть",
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-surface rounded-2xl p-6 flex flex-col gap-4 shadow-[0_16px_48px_rgba(0,0,0,0.25)] dark:shadow-[0_16px_48px_rgba(0,0,0,0.65)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 수업명 */}
        <div>
          <span className="text-xs text-foreground/45">{labels.class}</span>
          <h2 className="text-lg font-bold text-foreground mt-0.5">
            {schedule.class?.title ?? "—"}
          </h2>
        </div>

        {/* 세부 정보 */}
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-foreground/45">{labels.tutor}</dt>
          <dd className="font-medium text-foreground">{schedule.tutor?.name ?? "—"}</dd>

          <dt className="text-foreground/45">{labels.start}</dt>
          <dd className="font-medium text-foreground">{fmt(schedule.starts_at, locale)}</dd>

          <dt className="text-foreground/45">{labels.end}</dt>
          <dd className="font-medium text-foreground">{fmt(schedule.ends_at, locale)}</dd>

          <dt className="text-foreground/45">{labels.status}</dt>
          <dd className={`font-semibold ${st.color}`}>
            {locale === "ko" ? st.ko : st.ru}
          </dd>
        </dl>

        {/* 액션 버튼 */}
        <div className="flex gap-2 mt-2">
          {isLive && (
            <button
              type="button"
              onClick={() => router.push(`/class/${schedule.id}`)}
              className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
            >
              {labels.enter}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-primary/10 text-primary text-sm font-medium"
          >
            {labels.close}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
