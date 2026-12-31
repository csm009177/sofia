import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readRoleFromRequest } from "@/lib/auth";
import { canAccessPath } from "@/lib/rbac";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!canAccessPath(pathname, readRoleFromRequest(request))) {
    const deniedUrl = request.nextUrl.clone();
    deniedUrl.pathname = "/";
    deniedUrl.searchParams.set("denied", "1");

    return NextResponse.redirect(deniedUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
