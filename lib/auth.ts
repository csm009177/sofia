import type { NextRequest } from "next/server";
import { isRole, type Role } from "@/lib/rbac";

export const ROLE_COOKIE_KEY = "sofia-role";

export function resolveRoleFromCookie(rawValue: string | undefined): Role {
  if (!rawValue) {
    return "GUEST";
  }

  return isRole(rawValue) ? rawValue : "GUEST";
}

export function readRoleFromRequest(request: NextRequest): Role {
  const cookieValue = request.cookies.get(ROLE_COOKIE_KEY)?.value;
  return resolveRoleFromCookie(cookieValue);
}
