import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types";

/**
 * 클라이언트 컴포넌트("use client")에서 사용하는 Supabase 클라이언트
 * 싱글톤으로 재사용하여 불필요한 인스턴스 생성 방지
 *
 * ※ 빌드 시(env 없는 환경)에 더미 값으로 초기화 — 실제 호출 전에 env가 주입됨
 */
let client: ReturnType<typeof createBrowserClient<Database>> | null = null;

export function getSupabaseBrowser() {
  if (!client) {
    const url  = process.env.NEXT_PUBLIC_SUPABASE_URL  || "https://placeholder.supabase.co";
    const key  = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";
    client = createBrowserClient<Database>(url, key);
  }
  return client;
}
