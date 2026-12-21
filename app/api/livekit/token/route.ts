import { NextRequest, NextResponse } from "next/server";
import { AccessToken, TrackSource } from "livekit-server-sdk";
import { getSupabaseServer, getSupabaseAdmin } from "@/lib/supabase/server";
import type { Profile, Schedule } from "@/lib/supabase/types";

/**
 * POST /api/livekit/token
 * Body: { scheduleId: string }
 * Response: { token: string; wsUrl: string }
 */
export async function POST(req: NextRequest) {
  try {
    const { scheduleId } = await req.json();
    if (!scheduleId) {
      return NextResponse.json({ error: "scheduleId required" }, { status: 400 });
    }

    const supabase = await getSupabaseServer();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 프로필 조회
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: profile } = await (supabase as any)
      .from("profiles")
      .select("name, role")
      .eq("id", user.id)
      .single() as { data: Pick<Profile, "name" | "role"> | null };

    // 스케줄 조회
    const admin = getSupabaseAdmin();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: schedule, error: schedError } = await (admin as any)
      .from("schedules")
      .select("id, livekit_room, tutor_id, status")
      .eq("id", scheduleId)
      .single() as { data: Pick<Schedule, "id" | "livekit_room" | "tutor_id" | "status"> | null; error: unknown };

    if (schedError || !schedule) {
      return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
    }

    if (schedule.status === "cancelled" || schedule.status === "done") {
      return NextResponse.json({ error: "Class is not available" }, { status: 403 });
    }

    // 방 이름 확정
    let roomName = schedule.livekit_room;
    if (!roomName) {
      roomName = `sofia-${scheduleId}`;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (admin as any)
        .from("schedules")
        .update({ livekit_room: roomName })
        .eq("id", scheduleId);
    }

    const apiKey    = process.env.LIVEKIT_API_KEY!;
    const apiSecret = process.env.LIVEKIT_API_SECRET!;
    const wsUrl     = process.env.NEXT_PUBLIC_LIVEKIT_URL!;

    const isHost =
      schedule.tutor_id === user.id ||
      profile?.role === "DIRECTOR" ||
      profile?.role === "DEVELOPER";

    const at = new AccessToken(apiKey, apiSecret, {
      identity: user.id,
      name: profile?.name ?? user.id,
      ttl: "4h",
    });

    at.addGrant({
      room:              roomName,
      roomJoin:          true,
      canPublish:        true,
      canSubscribe:      true,
      canPublishSources: [
        TrackSource.CAMERA,
        TrackSource.MICROPHONE,
        TrackSource.SCREEN_SHARE,
      ],
      roomAdmin: isHost,
    });

    return NextResponse.json({ token: await at.toJwt(), wsUrl });
  } catch (err) {
    console.error("[livekit/token]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}