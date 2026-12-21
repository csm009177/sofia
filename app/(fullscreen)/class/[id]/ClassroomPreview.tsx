"use client";

import { useState, useEffect, useRef } from "react";
import { useLocale } from "@/components/language/LanguageToggle";

interface PreviewProps {
  onJoin: (video: boolean, audio: boolean) => void;
  className?: string;
}

/**
 * 입장 대기 화면 — 카메라/마이크 권한 확인 & 미리보기
 */
export default function ClassroomPreview({ onJoin, className = "" }: PreviewProps) {
  const locale = useLocale();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [videoOn,  setVideoOn]  = useState(true);
  const [audioOn,  setAudioOn]  = useState(true);
  const [stream,   setStream]   = useState<MediaStream | null>(null);
  const [permErr,  setPermErr]  = useState<string | null>(null);

  const labels = {
    title:    locale === "ko" ? "입장 준비" : "Подготовка к уроку",
    cam:      locale === "ko" ? "카메라" : "Камера",
    mic:      locale === "ko" ? "마이크" : "Микрофон",
    join:     locale === "ko" ? "강의실 입장" : "Войти в класс",
    permDeny: locale === "ko"
      ? "카메라/마이크 권한이 필요합니다."
      : "Требуется доступ к камере и микрофону.",
    audioOnly: locale === "ko" ? "오디오만으로 입장" : "Войти только с аудио",
  };

  useEffect(() => {
    let ms: MediaStream | null = null;
    navigator.mediaDevices
      .getUserMedia({ video: videoOn, audio: audioOn })
      .then((s) => {
        ms = s;
        setStream(s);
        setPermErr(null);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      })
      .catch(() => setPermErr(labels.permDeny));

    return () => { ms?.getTracks().forEach((t) => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoOn, audioOn]);

  const toggleVideo = () => {
    stream?.getVideoTracks().forEach((t) => { t.enabled = !videoOn; });
    setVideoOn((v) => !v);
  };
  const toggleAudio = () => {
    stream?.getAudioTracks().forEach((t) => { t.enabled = !audioOn; });
    setAudioOn((a) => !a);
  };

  return (
    <div className={`flex flex-col items-center gap-6 p-6 ${className}`}>
      <h2 className="text-lg font-semibold text-foreground">{labels.title}</h2>

      {/* 카메라 미리보기 */}
      <div className="relative w-full max-w-sm aspect-video rounded-2xl overflow-hidden bg-surface shadow-[0_4px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
        {videoOn && !permErr ? (
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">
            {permErr ? "⚠️" : "🎥"}
          </div>
        )}
      </div>

      {permErr && (
        <p className="text-xs text-red-400 text-center">{permErr}</p>
      )}

      {/* 토글 버튼 */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={toggleVideo}
          className={`px-4 py-2 rounded-xl text-sm font-medium ${
            videoOn ? "bg-primary/10 text-primary" : "bg-foreground/10 text-foreground/45"
          }`}
        >
          {videoOn ? "📹" : "📷"} {labels.cam}
        </button>
        <button
          type="button"
          onClick={toggleAudio}
          className={`px-4 py-2 rounded-xl text-sm font-medium ${
            audioOn ? "bg-primary/10 text-primary" : "bg-foreground/10 text-foreground/45"
          }`}
        >
          {audioOn ? "🎤" : "🔇"} {labels.mic}
        </button>
      </div>

      {/* 입장 버튼 */}
      <div className="flex flex-col gap-2 w-full max-w-xs">
        <button
          type="button"
          onClick={() => onJoin(videoOn, audioOn)}
          className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold"
        >
          {labels.join}
        </button>
        {videoOn && (
          <button
            type="button"
            onClick={() => onJoin(false, audioOn)}
            className="w-full py-2 rounded-xl bg-primary/8 text-primary/70 text-sm"
          >
            {labels.audioOnly}
          </button>
        )}
      </div>
    </div>
  );
}
