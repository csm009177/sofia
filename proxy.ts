import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * 세션 갱신(쿠키 refresh) + 라우트 보호 미들웨어
 *
 * 보호 규칙:
 *   /dashboard, /class/* → 로그인 필요 (STUDENT 이상)
 *   /admin/*             → DIRECTOR 또는 DEVELOPER 필요
 *   그 외                → 통과
 */
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // 세션 갱신 (토큰 만료 시 자동 refresh)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // ── 로그인 필요 경로 ─────────────────────────────────────
  const authRequired = pathname.startsWith("/dashboard") || pathname.startsWith("/class");
  if (authRequired && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/landing";
    return NextResponse.redirect(url);
  }

  // ── 관리자 전용 경로 ─────────────────────────────────────
  if (pathname.startsWith("/admin") && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = profile?.role ?? "STUDENT";
    if (role !== "DIRECTOR" && role !== "DEVELOPER") {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * 아래 경로를 제외한 모든 요청에 미들웨어 적용:
     * - _next/static, _next/image, favicon
     * - 공개 API 경로
     */
    "/((?!_next/static|_next/image|favicon.ico|api/public).*)",
  ],
};
