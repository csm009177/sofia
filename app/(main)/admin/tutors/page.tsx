"use client";

import { useState, useEffect } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import AdminHeader from "@/components/settings/AdminHeader";
import { useLocale } from "@/components/language/LanguageToggle";
import type { Profile } from "@/lib/supabase/types";

export default function AdminTutorsPage() {
  const locale = useLocale();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = getSupabaseBrowser() as any;

  const [tutors,  setTutors]  = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [tick,    setTick]    = useState(0);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const { data } = await sb
        .from("profiles")
        .select("*")
        .in("role", ["TUTOR", "DIRECTOR", "DEVELOPER"])
        .order("created_at", { ascending: false });
      if (!cancelled) { setTutors((data ?? []) as Profile[]); setLoading(false); }
    };
    run();
    return () => { cancelled = true; };
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeRole = async (id: string, role: Profile["role"]) => {
    await sb.from("profiles").update({ role }).eq("id", id);
    setTick((n) => n + 1);
  };

  const labels = {
    title:    locale === "ko" ? "강사 관리"      : "Преподаватели",
    subtitle: locale === "ko" ? "강사 역할 및 정보 관리" : "Управление преподавателями",
    loading:  locale === "ko" ? "불러오는 중…"   : "Загрузка…",
    role:     locale === "ko" ? "역할"           : "Роль",
  };

  const ROLES: Profile["role"][] = ["STUDENT", "TUTOR", "DIRECTOR", "DEVELOPER"];

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader title={labels.title} subtitle={labels.subtitle} />

      <div className="p-6 flex flex-col gap-3">
        {loading && <p className="text-sm text-foreground/35">{labels.loading}</p>}

        {tutors.map((t) => (
          <div key={t.id}
            className="p-4 rounded-2xl bg-surface shadow-[0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.4)] flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-foreground">{t.name}</span>
              <span className="text-xs text-foreground/45">{t.email}</span>
            </div>
            <select
              value={t.role}
              onChange={(e) => changeRole(t.id, e.target.value as Profile["role"])}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-primary/10 text-primary outline-none"
            >
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
