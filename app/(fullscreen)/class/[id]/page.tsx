"use client";

import { Suspense } from "react";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  LiveKitRoom,
  VideoConference,
  RoomAudioRenderer,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { useAuth } from "@/lib/auth";
import { useLocale } from "@/components/language/LanguageToggle";
import ClassroomPreview from "./ClassroomPreview";
import ClassroomChat from "./ClassroomChat";

type Stage = "preview" | "live" | "ended";

function ClassPage() {
  const { id: scheduleId } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const locale = useLocale();

  const [stage,     setStage]     = useState<Stage>("preview");
  const [token,     setToken]     = useState<string | null>(null);
  const [wsUrl,     setWsUrl]     = useState<string | null>(null);
  const [tokenErr,  setTokenErr]  = useState<string | null>(null);
  const [chatOpen,  setChatOpen]  = useState(false);

  // WakeLock — 화면 꺼짐 방지
  useEffect(() => {
    if (stage !== "live") return;
    let wakeLock: WakeLockSentinel | null = null;
    if ("wakeLock" in navigator) {
      navigator.wakeLock.request("screen").then((wl) => { wakeLock = wl; }).catch(() => {});
    }
    return () => { wakeLock?.release(); };
  }, [stage]);

  // 비로그인 차단
  useEffect(() => {
    if (!authLoading && !user) router.replace("/landing");
  }, [authLoading, user, router]);

  const labels = {
    loading:  locale === "ko" ? "불러오는 중…" : "Загрузка…",
    tokenErr: locale === "ko" ? "토큰 발급 실패: " : "Ошибка токена: ",
    ended:    locale === "ko" ? "수업이 종료됐습니다." : "Занятие завершено.",
    back:     locale === "ko" ? "대시보드로 돌아가기" : "Вернуться к дашборду",
    chat:     locale === "ko" ? "채팅" : "Чат",
  };

  if (authLoading || !user) {
    return <div className="flex-1 flex items-center justify-center"><span className="text-sm text-foreground/45">{labels.loading}</span></div>;
  }

  // ── 토큰 발급 ───────────────────────────────────────────────
  const handleJoin = async (video: boolean, audio: boolean) => {
    setTokenErr(null);
    try {
      const res = await fetch("/api/livekit/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduleId, video, audio }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      const { token: t, wsUrl: ws } = await res.json();
      setToken(t);
      setWsUrl(ws);
      setStage("live");
    } catch (err) {
      setTokenErr(labels.tokenErr + (err instanceof Error ? err.message : String(err)));
    }
  };

  // ── 수업 종료 ───────────────────────────────────────────────
  if (stage === "ended") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6">
        <div className="text-5xl">🎓</div>
        <p className="text-lg font-semibold text-foreground">{labels.ended}</p>
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
        >
          {labels.back}
        </button>
      </div>
    );
  }

  // ── 대기 화면 ───────────────────────────────────────────────
  if (stage === "preview") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center">
        <ClassroomPreview onJoin={handleJoin} className="w-full max-w-sm" />
        {tokenErr && (
          <p className="mt-3 text-xs text-red-400 text-center px-6">{tokenErr}</p>
        )}
      </div>
    );
  }

  // ── 라이브 화면 ─────────────────────────────────────────────
  return (
    <div className="flex-1 flex flex-col h-screen bg-[#111]">
      <LiveKitRoom
        token={token!}
        serverUrl={wsUrl!}
        video
        audio
        onDisconnected={() => setStage("ended")}
        className="flex-1 flex flex-col"
      >
        <RoomAudioRenderer />

        <div className="flex flex-1 overflow-hidden">
          {/* 비디오 그리드 */}
          <div className={`flex-1 transition-all ${chatOpen ? "hidden sm:flex" : "flex"}`}>
            <VideoConference className="flex-1" />
          </div>

          {/* 채팅 패널 */}
          {chatOpen && (
            <div className="w-full sm:w-80 flex flex-col bg-background border-l border-border">
              <ClassroomChat scheduleId={scheduleId} />
            </div>
          )}
        </div>

        {/* 모바일 플로팅 채팅 토글 — Zero Header 대응 */}
        <button
          type="button"
          onClick={() => setChatOpen((o) => !o)}
          className="lg:hidden fixed bottom-6 right-5 z-50 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-[0_4px_16px_rgba(0,0,0,0.3)] text-xl"
          aria-label="채팅 토글"
        >
          💬
        </button>
      </LiveKitRoom>
    </div>
  );
}

export default function ClassPageWrapper() {
  return (
    <Suspense fallback={<div className="flex-1 flex items-center justify-center"><span className="text-sm text-foreground/45">불러오는 중…</span></div>}>
      <ClassPage />
    </Suspense>
  );
}
