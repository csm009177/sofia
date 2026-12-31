export type Role = "GUEST" | "STUDENT" | "INSTRUCTOR" | "DIRECTOR" | "DEV";

export const ROLE_PRIORITY: Record<Role, number> = {
  GUEST: 0,
  STUDENT: 1,
  INSTRUCTOR: 2,
  DIRECTOR: 3,
  DEV: 4,
};

export const ALL_ROLES: Role[] = [
  "GUEST",
  "STUDENT",
  "INSTRUCTOR",
  "DIRECTOR",
  "DEV",
];

export function isRole(value: string): value is Role {
  return ALL_ROLES.includes(value as Role);
}

export function hasRoleAtLeast(current: Role, required: Role): boolean {
  return ROLE_PRIORITY[current] >= ROLE_PRIORITY[required];
}

export function canAccessPath(pathname: string, role: Role): boolean {
  if (pathname.startsWith("/admin")) {
    return hasRoleAtLeast(role, "DIRECTOR");
  }

  if (pathname.startsWith("/dashboard")) {
    return hasRoleAtLeast(role, "STUDENT");
  }

  if (pathname.startsWith("/classroom")) {
    return hasRoleAtLeast(role, "STUDENT");
  }

  if (pathname.startsWith("/dev-tools")) {
    return role === "DEV";
  }

  return true;
}
