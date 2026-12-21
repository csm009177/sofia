"use client";

import {useEffect} from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function ClassroomPage() {
  const { user, isLoading } = useAuth();
    const router = useRouter();

  // 비로그인 유저 접근 차단
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/landing");
    }
  }, [user, isLoading, router]);

}