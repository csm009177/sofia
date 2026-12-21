"use client";

import { useState, useEffect } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { useAuth } from "@/lib/auth";
import type { Schedule, Class, Profile } from "@/lib/supabase/types";

export interface ScheduleWithDetails extends Schedule {
  class: Pick<Class, "id" | "title" | "max_students"> | null;
  tutor: Pick<Profile, "id" | "name" | "avatar_url"> | null;
}

export function useSchedules(year: number, month: number) {
  const supabase = getSupabaseBrowser();
  const { user } = useAuth();

  const [schedules, setSchedules] = useState<ScheduleWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  /** 외부에서 강제 재로드 */
  const refetch = () => setTick((n) => n + 1);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    const run = async () => {
      setIsLoading(true);
      setError(null);

      const from = new Date(year, month - 1, 1).toISOString();
      const to   = new Date(year, month,     0, 23, 59, 59).toISOString();

      try {
        let query = supabase
          .from("schedules")
          .select(`
            *,
            class:classes(id, title, max_students),
            tutor:profiles!schedules_tutor_id_fkey(id, name, avatar_url)
          `)
          .gte("starts_at", from)
          .lte("starts_at", to)
          .order("starts_at", { ascending: true });

        if (user.role === "STUDENT") {
          const { data: enrollments } = await supabase
            .from("enrollments")
            .select("class_id")
            .eq("student_id", user.id)
            .eq("status", "active");

          const classIds = (enrollments ?? []).map((e) => (e as { class_id: string }).class_id);
          if (classIds.length === 0) {
            if (!cancelled) { setSchedules([]); setIsLoading(false); }
            return;
          }
          query = query.in("class_id", classIds);
        }

        if (user.role === "TUTOR") {
          query = query.eq("tutor_id", user.id);
        }

        const { data, error: dbError } = await query;
        if (dbError) throw dbError;
        if (!cancelled) setSchedules((data ?? []) as ScheduleWithDetails[]);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "스케줄 로드 실패");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    run();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role, year, month, tick]);

  return { schedules, isLoading, error, refetch };
}
