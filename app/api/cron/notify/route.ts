import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { Profile, Schedule, Class } from "@/lib/supabase/types";

/**
 * GET /api/cron/notify
 * Vercel Cron으로 매 5분마다 호출 (vercel.json 설정)
 *
 * 동작:
 *  1. 지금으로부터 25~35분 후 시작하는 scheduled 수업 조회
 *  2. 해당 수업 수강생 + 강사의 telegram_id 수집
 *  3. 텔레그램 알림 전송
 *  4. 수업 상태를 "live"로 업데이트 (starts_at 도달 시)
 */
export async function GET(req: NextRequest) {
  // Vercel Cron 인증 확인
  const secret = req.headers.get("x-cron-secret") ?? req.nextUrl.searchParams.get("secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const admin = getSupabaseAdmin() as any;
  const now   = new Date();

  // ── 30분 전 알림 대상 (25~35분 사이에 시작하는 수업) ──
  const from = new Date(now.getTime() + 25 * 60 * 1000).toISOString();
  const to   = new Date(now.getTime() + 35 * 60 * 1000).toISOString();

  const { data: upcoming } = await admin
    .from("schedules")
    .select("id, class_id, tutor_id, starts_at, status")
    .eq("status", "scheduled")
    .gte("starts_at", from)
    .lte("starts_at", to) as { data: (Pick<Schedule, "id" | "class_id" | "tutor_id" | "starts_at" | "status"> & { class?: Pick<Class, "title"> | null })[] | null };

  let notified = 0;

  for (const sched of upcoming ?? []) {
    // 수업 이름 조회
    const { data: cls } = await admin
      .from("classes")
      .select("title")
      .eq("id", sched.class_id)
      .single() as { data: Pick<Class, "title"> | null };

    const classTitle = cls?.title ?? "수업";

    const startTime = new Date(sched.starts_at).toLocaleTimeString("ko-KR", {
      hour: "2-digit", minute: "2-digit",
    });

    const msg = `🔔 <b>${classTitle}</b>\n수업이 <b>30분 후(${startTime})</b>에 시작됩니다.\n\n👉 <a href="${process.env.NEXT_PUBLIC_APP_URL}/class/${sched.id}">강의실 입장</a>`;
    const msgRu = `🔔 <b>${classTitle}</b>\nЗанятие начнётся <b>через 30 минут (${startTime})</b>.\n\n👉 <a href="${process.env.NEXT_PUBLIC_APP_URL}/class/${sched.id}">Войти в класс</a>`;

    // 수강생 telegram_id 수집
    const { data: enrollments } = await admin
      .from("enrollments")
      .select("student_id")
      .eq("class_id", sched.class_id)
      .eq("status", "active") as { data: { student_id: string }[] | null };

    const studentIds = (enrollments ?? []).map((e) => e.student_id);

    const { data: profiles } = await admin
      .from("profiles")
      .select("id, telegram_id, preferred_lang")
      .in("id", [...studentIds, sched.tutor_id]) as {
        data: (Pick<Profile, "id" | "telegram_id" | "preferred_lang">)[] | null
      };

    const telegramIds = (profiles ?? [])
      .filter((p) => p.telegram_id)
      .map((p) => ({
        chatId: p.telegram_id!,
        lang:   p.preferred_lang,
      }));

    await Promise.allSettled(
      telegramIds.map(({ chatId, lang }) =>
        import("@/lib/telegram").then(({ sendTelegram }) =>
          sendTelegram(chatId, lang === "ru" ? msgRu : msg),
        ),
      ),
    );

    notified += telegramIds.length;
  }

  // ── 시작 시간이 지난 scheduled 수업 → live 로 변경 ──
  await admin
    .from("schedules")
    .update({ status: "live" })
    .eq("status", "scheduled")
    .lte("starts_at", now.toISOString());

  return NextResponse.json({
    ok: true,
    checked: (upcoming ?? []).length,
    notified,
    at: now.toISOString(),
  });
}
