"use client";

import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { useSchedules } from "@/features/schedules/useSchedules";
import Calendar from "@/components/calendar/Calendar";
import AdminHeader from "@/components/settings/AdminHeader";
import { useLocale } from "@/components/language/LanguageToggle";
import type { ScheduleWithDetails } from "@/features/schedules/useSchedules";

type FormMode = "closed" | "create" | "edit";

const STATUS_OPTIONS = ["scheduled", "live", "done", "cancelled"] as const;

export default function AdminSchedulesPage() {
  const locale  = useLocale();
  const supabase = getSupabaseBrowser();

  const now   = new Date();
  const [year,  setYear]  = useState(() => now.getFullYear());
  const [month, setMonth] = useState(() => now.getMonth() + 1);

  const { schedules, isLoading, error, refetch } = useSchedules(year, month);

  const [mode,     setMode]     = useState<FormMode>("closed");
  const [editing,  setEditing]  = useState<ScheduleWithDetails | null>(null);
  const [saving,   setSaving]   = useState(false);
  const [formErr,  setFormErr]  = useState<string | null>(null);

  const [form, setForm] = useState({
    class_id:  "",
    tutor_id:  "",
    starts_at: "",
    ends_at:   "",
    status:    "scheduled" as typeof STATUS_OPTIONS[number],
  });

  const labels = {
    title:     locale === "ko" ? "스케줄 관리"  : "Расписание",
    subtitle:  locale === "ko" ? "수업 일정 추가·수정·삭제" : "Добавление и редактирование занятий",
    add:       locale === "ko" ? "+ 스케줄 추가" : "+ Добавить",
    save:      locale === "ko" ? "저장"          : "Сохранить",
    saving:    locale === "ko" ? "저장 중…"      : "Сохранение…",
    cancel:    locale === "ko" ? "취소"          : "Отмена",
    delete:    locale === "ko" ? "삭제"          : "Удалить",
    classId:   locale === "ko" ? "Class ID"      : "ID занятия",
    tutorId:   locale === "ko" ? "Tutor ID"      : "ID преподавателя",
    start:     locale === "ko" ? "시작 일시"     : "Начало",
    end:       locale === "ko" ? "종료 일시"     : "Конец",
    status:    locale === "ko" ? "상태"          : "Статус",
    loading:   locale === "ko" ? "불러오는 중…"  : "Загрузка…",
  };

  const openCreate = () => {
    setForm({ class_id: "", tutor_id: "", starts_at: "", ends_at: "", status: "scheduled" });
    setEditing(null);
    setFormErr(null);
    setMode("create");
  };

  const openEdit = (s: ScheduleWithDetails) => {
    setForm({
      class_id:  s.class_id,
      tutor_id:  s.tutor_id,
      starts_at: s.starts_at.slice(0, 16),
      ends_at:   s.ends_at.slice(0, 16),
      status:    s.status as typeof STATUS_OPTIONS[number],
    });
    setEditing(s);
    setFormErr(null);
    setMode("edit");
  };

  const handleSave = async () => {
    if (!form.class_id || !form.tutor_id || !form.starts_at || !form.ends_at) {
      setFormErr(locale === "ko" ? "모든 항목을 입력해 주세요." : "Заполните все поля.");
      return;
    }
    setSaving(true);
    setFormErr(null);
    try {
      const payload = {
        class_id:  form.class_id,
        tutor_id:  form.tutor_id,
        starts_at: new Date(form.starts_at).toISOString(),
        ends_at:   new Date(form.ends_at).toISOString(),
        status:    form.status,
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sb = supabase as any;
      if (mode === "create") {
        const { error: e } = await sb.from("schedules").insert(payload);
        if (e) throw e;
      } else if (editing) {
        const { error: e } = await sb.from("schedules").update(payload).eq("id", editing.id);
        if (e) throw e;
      }
      setMode("closed");
      refetch();
    } catch (e: unknown) {
      setFormErr((e as Error)?.message ?? "저장 실패");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(locale === "ko" ? "정말 삭제하시겠습니까?" : "Удалить занятие?")) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from("schedules").delete().eq("id", id);
    refetch();
  };

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader
        title={labels.title}
        subtitle={labels.subtitle}
        action={
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
          >
            {labels.add}
          </button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-6 p-6 flex-1">

        {/* 달력 */}
        <div className="lg:w-80 p-4 rounded-2xl bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_16px_rgba(0,0,0,0.4)] self-start">
          {isLoading ? (
            <div className="h-56 flex items-center justify-center text-sm text-foreground/35">{labels.loading}</div>
          ) : (
            <Calendar
              year={year} month={month} schedules={schedules}
              onMonthChange={(y, m) => { setYear(y); setMonth(m); }}
            />
          )}
        </div>

        {/* 스케줄 목록 */}
        <div className="flex-1 flex flex-col gap-3">
          {error && <p className="text-sm text-red-400">{error}</p>}
          {schedules.map((s) => (
            <div
              key={s.id}
              className="p-4 rounded-2xl bg-surface shadow-[0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.4)] flex items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-sm font-semibold text-foreground truncate">
                  {s.class?.title ?? s.class_id}
                </span>
                <span className="text-xs text-foreground/50">
                  {new Date(s.starts_at).toLocaleString(locale === "ko" ? "ko-KR" : "ru-RU", {
                    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                  })}
                </span>
                <span className="text-xs text-primary font-medium mt-0.5">{s.status}</span>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium"
                >
                  ✏️
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(s.id)}
                  className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-xs font-medium"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 추가/수정 폼 모달 ───────────────────────────────── */}
      {mode !== "closed" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setMode("closed")}
        >
          <div
            className="w-full max-w-sm bg-surface rounded-2xl p-6 flex flex-col gap-4 shadow-[0_16px_48px_rgba(0,0,0,0.25)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-foreground">
              {mode === "create"
                ? (locale === "ko" ? "스케줄 추가" : "Новое занятие")
                : (locale === "ko" ? "스케줄 수정" : "Редактировать")}
            </h3>

            {[
              { key: "class_id",  label: labels.classId,  type: "text" },
              { key: "tutor_id",  label: labels.tutorId,  type: "text" },
              { key: "starts_at", label: labels.start,    type: "datetime-local" },
              { key: "ends_at",   label: labels.end,      type: "datetime-local" },
            ].map(({ key, label, type }) => (
              <div key={key} className="flex flex-col gap-1">
                <label className="text-xs text-foreground/50">{label}</label>
                <input
                  type={type}
                  value={form[key as keyof typeof form]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="px-3 py-2 rounded-xl bg-background border border-border text-sm text-foreground outline-none"
                />
              </div>
            ))}

            <div className="flex flex-col gap-1">
              <label className="text-xs text-foreground/50">{labels.status}</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as typeof STATUS_OPTIONS[number] }))}
                className="px-3 py-2 rounded-xl bg-background border border-border text-sm text-foreground outline-none"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {formErr && <p className="text-xs text-red-400">{formErr}</p>}

            <div className="flex gap-2 mt-1">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50"
              >
                {saving ? labels.saving : labels.save}
              </button>
              <button
                type="button"
                onClick={() => setMode("closed")}
                className="flex-1 py-2.5 rounded-xl bg-primary/10 text-primary text-sm"
              >
                {labels.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
