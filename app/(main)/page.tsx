"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
<<<<<<< HEAD:app/(main)/page.tsx
    // 세션 검증이 끝났고 로그인 유저가 없으면 /landing으로 즉시 이동
    if (!isLoading && !user) {
=======
    if (isLoading) return;
    if (user) {
      router.replace("/dashboard");
    } else {
>>>>>>> sonnet:app/page.tsx
      router.replace("/landing");
    }
  }, [user, isLoading, router]);

<<<<<<< HEAD:app/(main)/page.tsx
  // 검증 중(펜딩)이거나 리다이렉트 중일 때는 빈 배경 유지
  if (isLoading || !user) {
    return (
      <main>
      </main>
    );
  }

  return (
    <main>
    </main>
  );
=======
  // 리다이렉트 대기 중 — 빈 배경
  return <div className="flex-1 bg-background" />;
>>>>>>> sonnet:app/page.tsx
}

