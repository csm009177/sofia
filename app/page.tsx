"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (user) {
      router.replace("/dashboard");
    } else {
      router.replace("/landing");
    }
  }, [user, isLoading, router]);

  // 리다이렉트 대기 중 — 빈 배경
  return <div className="flex-1 bg-background" />;
}

