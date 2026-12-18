"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

import Header from "@/components/header/Header";

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // 세션 검증이 끝났고 로그인 유저가 없으면 /landing으로 즉시 이동
    if (!isLoading && !user) {
      // router.replace("/landing");
    }
  }, [user, isLoading, router]);

  // 검증 중(펜딩)이거나 리다이렉트 중일 때는 빈 배경 유지
  if (isLoading || !user) {
    return (
      <main>
        <Header />
      </main>
    );
  }

  return (
    <main>
      <Header />
    </main>
  );
}
