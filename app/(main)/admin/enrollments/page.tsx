"use client";

import { useState, useEffect } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import AdminHeader from "@/components/settings/AdminHeader";
import { useLocale } from "@/components/language/LanguageToggle";
import type { Enrollment } from "@/lib/supabase/types";

type EnrollmentWithNames = Enrollment & {
  student?: { name: string } | null;
  class?:   { title: string } | null;
};

const STATUS_OPTIONS = ["active", "expired", "cancelled"] as const;

export default function AdminEnrollmentsPage() {
  const locale   = useLocale();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = getSupabaseBrowser() as any;

  const [rows,    setRows]    = useState<EnrollmentWithNames[]>([]);
  const [loading, setLoading] = useState(true);
  const [tick,    setTick]    = useState(0);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const { data } = await sb
        .from("enrollments")
        .select("*, student:profiles!enrollments_student_id_fkey(name), class:classes(title)")
        .order("created_at", { ascending: false });
      if (!cancelled) { setRows((data ?? []) as EnrollmentWithNames[]); setLoading(false); }
    };
    run();
    return () => { cancelled = true; };
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps

  const refetch = () => setTick((n) => n + 1);

  const changeStatus = async (id: string, status: typeof STATUS_OPTIONS[number]) => {
    await sb.from("enrollments").update({ status }).eq("id", id);
    refetch();
  };

  const labels = {
    title:    locale === "ko" ? "수강권 관리"       : "Абонементы",
    subtitle: locale === "ko" ? "발급·만료·취소 처리" : "Выдача и управление абонементами",
    student:  locale === "ko" ? "수강생"            : "Студент",
    class:    locale === "ko" ? "수업"              : "Класс",
    paid:     locale === "ko" ? "결제액"            : "Оплата",
    expires:  locale === "ko" ? "만료일"            : "Истекает",
    status:   locale === "ko" ? "상태"              : "Статус",
    loading:  locale === "ko" ? "불러오는 중…"      : "Загрузка…",
  };

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader title={labels.title} subtitle={labels.subtitle} />

      <div className="p-6 flex flex-col gap-3">
        {loading && <p className="text-sm text-foreground/35">{labels.loading}</p>}

        {rows.map((r) => (
          <div key={r.id}
            className="p-4 rounded-2xl bg-surface shadow-[0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.4)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-foreground">
                  {r.student?.name ?? r.student_id.slice(0, 8)}
                </span>
                <span className="text-xs text-foreground/45">→</span>
                <span className="text-sm text-foreground/70">{r.class?.title ?? r.class_id}</span>
              </div>
              <span className="text-xs text-foreground/45">
                ${r.paid_usd}
                {r.expires_at && ` · ${labels.expires}: ${new Date(r.expires_at).toLocaleDateString(locale === "ko" ? "ko-KR" : "ru-RU")}`}
              </span>
            </div>

            <select
              value={r.status}
              onChange={(e) => changeStatus(r.id, e.target.value as typeof STATUS_OPTIONS[number])}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold outline-none shrink-0 ${
                r.status === "active"    ? "bg-primary/10 text-primary" :
                r.status === "expired"  ? "bg-foreground/8 text-foreground/40" :
                                          "bg-red-500/10 text-red-400"
              }`}
            >
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
