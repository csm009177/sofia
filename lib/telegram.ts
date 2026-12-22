/**
 * Sofia — Telegram Bot 알림 헬퍼
 * 서버 전용 (Node.js 환경, Route Handler / Cron에서만 호출)
 *
 * 사용법:
 *   import { sendTelegram } from "@/lib/telegram";
 *   await sendTelegram(chatId, "수업이 30분 후 시작됩니다.");
 */

const TELEGRAM_API = "https://api.telegram.org";

/**
 * 단일 메시지 전송
 * @param chatId   유저의 telegram_id (profiles.telegram_id)
 * @param text     전송할 텍스트 (HTML 태그 사용 가능)
 */
export async function sendTelegram(chatId: string, text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.warn("[telegram] TELEGRAM_BOT_TOKEN 미설정 — 전송 건너뜀");
    return;
  }

  const res = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id:    chatId,
      text,
      parse_mode: "HTML",
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error(`[telegram] 전송 실패 (chat_id=${chatId}):`, body);
  }
}

/**
 * 여러 chatId에 동시 전송 (실패 무시)
 */
export async function broadcastTelegram(chatIds: string[], text: string): Promise<void> {
  await Promise.allSettled(chatIds.map((id) => sendTelegram(id, text)));
}
