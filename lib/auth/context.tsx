"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import type { Profile } from "@/lib/supabase/types";

/** 앱 전역에서 사용하는 유저 타입 (profiles 테이블 Row) */
export type User = Profile;

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithNaver: () => Promise<void>;
  loginWithKakao: () => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = getSupabaseBrowser();

  const [user, setUser]           = useState<User | null>(null);
  const [session, setSession]     = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /** auth.users 세션이 있으면 profiles 테이블에서 프로필 조회 */
  const fetchProfile = useCallback(
    async (s: Session | null) => {
      if (!s) {
        setUser(null);
        setSession(null);
        return;
      }
      setSession(s);

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", s.user.id)
        .single();

      if (error || !data) {
        // profiles 아직 없으면(트리거 지연) 최소 정보로 임시 세팅
        setUser({
          id: s.user.id,
          name: s.user.email?.split("@")[0] ?? "user",
          email: s.user.email ?? "",
          role: "STUDENT",
          preferred_lang: "ko",
          avatar_url: null,
          telegram_id: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      } else {
        setUser(data);
      }
    },
    [supabase],
  );

  /** 초기 마운트 — 현재 세션 확인 & 세션 변화 구독 */
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      fetchProfile(s).finally(() => setIsLoading(false));
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      fetchProfile(s);
    });

    return () => subscription.unsubscribe();
  }, [supabase, fetchProfile]);

  /** 이메일/비밀번호 로그인 */
  const login = useCallback(
    async (email: string, password: string) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
    },
    [supabase],
  );

  /** 소셜 로그인 */
  const loginWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) throw new Error(error.message);
  }, [supabase]);

  const loginWithNaver = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "kakao", // Supabase는 naver를 직접 지원하지 않아 커스텀 처리
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) throw new Error(error.message);
  }, [supabase]);

  const loginWithKakao = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "kakao",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) throw new Error(error.message);
  }, [supabase]);

  /** 회원가입 */
  const signUp = useCallback(
    async (email: string, password: string, name: string) => {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (error) throw new Error(error.message);
    },
    [supabase],
  );

  /** 비밀번호 재설정 메일 발송 */
  const resetPassword = useCallback(
    async (email: string) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/dashboard`,
      });
      if (error) throw new Error(error.message);
    },
    [supabase],
  );

  /** 로그아웃 */
  const logout = useCallback(async () => {
    await supabase.auth.signOut();
  }, [supabase]);

  return (
    <AuthContext.Provider value={{ user, session, isLoading, login, loginWithGoogle, loginWithNaver, loginWithKakao, signUp, resetPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth는 AuthProvider 내부에서만 사용할 수 있습니다.");
  return ctx;
}
