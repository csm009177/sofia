"use client";

import { useState, useEffect, useRef } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { useAuth } from "@/lib/auth";
import { useLocale } from "@/components/language/LanguageToggle";
import type { Message } from "@/lib/supabase/types";

interface ChatProps {
  scheduleId: string;
}

export default function ClassroomChat({ scheduleId }: ChatProps) {
  const supabase = getSupabaseBrowser();
  const { user } = useAuth();
  const locale = useLocale();
  const bottomRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [input,    setInput]    = useState("");

  const labels = {
    placeholder: locale === "ko" ? "메시지 입력…" : "Введите сообщение…",
    send:        locale === "ko" ? "전송" : "Отправить",
  };

  // 초기 메시지 로드
  useEffect(() => {
    supabase
      .from("messages")
      .select("*")
      .eq("schedule_id", scheduleId)
      .order("created_at", { ascending: true })
      .then(({ data }) => setMessages((data ?? []) as Message[]));
  }, [supabase, scheduleId]);

  // Realtime 구독
  useEffect(() => {
    const channel = supabase
      .channel(`chat:${scheduleId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `schedule_id=eq.${scheduleId}` },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
        },
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [supabase, scheduleId]);

  // 새 메시지 도착 시 스크롤 하단
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const body = input.trim();
    if (!body || !user) return;
    setInput("");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from("messages").insert({
      schedule_id: scheduleId,
      sender_id:   user.id,
      body,
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* 메시지 목록 */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {messages.map((m) => {
          const isMe = m.sender_id === user?.id;
          return (
            <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm wrap-break-word ${
                  isMe
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-surface text-foreground rounded-bl-sm shadow-sm"
                }`}
              >
                {m.body}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* 입력창 */}
      <div className="flex gap-2 p-3 border-t border-border">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder={labels.placeholder}
          className="flex-1 px-3 py-2 rounded-xl bg-surface text-sm text-foreground outline-none border border-border"
        />
        <button
          type="button"
          onClick={send}
          disabled={!input.trim()}
          className="px-3 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-40"
        >
          {labels.send}
        </button>
      </div>
    </div>
  );
}
