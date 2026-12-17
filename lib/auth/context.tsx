"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "TUTOR" | "ADMIN";
  preferredLang: "ko" | "ru";
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 초기 마운트 시 기존 세션 확인
  useEffect(() => {
    const checkSession = async () => {
      try {
        // TODO: 실제 API 연동 시 fetch('/api/auth/me')로 교체
        const savedUser = localStorage.getItem("sofia_mock_user");
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.error("세션 확인 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();
  }, []);

  // 로그인 실행
  const login = useCallback(async (email: string, _password: string) => {
    setIsLoading(true);
    try {
      // TODO: 실제 API 연동 시 POST /api/auth/login 호출
      const mockUser: User = {
        id: "user-1",
        name: email.split("@")[0] || "Sofia Student",
        email,
        role: "STUDENT",
        preferredLang: "ko",
      };
      localStorage.setItem("sofia_mock_user", JSON.stringify(mockUser));
      setUser(mockUser);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 로그아웃 실행
  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      // TODO: 실제 API 연동 시 POST /api/auth/logout 호출
      localStorage.removeItem("sofia_mock_user");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth는 AuthProvider 내부에서만 사용할 수 있습니다.");
  }
  return context;
}
