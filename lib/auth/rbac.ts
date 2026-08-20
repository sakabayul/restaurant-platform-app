import "server-only";

import { UserRole } from "@prisma/client";

export type Permission =
  | "menu:read"
  | "cart:write"
  | "checkout:create"
  | "order:read"
  | "order:read_customer"
  | "order:accept"
  | "order:status_update"
  | "kitchen:read"
  | "kitchen:status_update"
  | "product:manage"
  | "category:manage"
  | "modifier:manage"
  | "promotion:manage"
  | "staff:manage"
  | "analytics:read"
  | "review:manage"
  | "review:create";

export type AuthContext = {
  userId: string;
  restaurantId: string;
  role: UserRole;
};

const permissionsByRole: Record<UserRole, readonly Permission[]> = {
  CUSTOMER: [
    "menu:read",
    "cart:write",
    "checkout:create",
    "order:read",
    "review:create",
  ],
  STAFF: [
    "menu:read",
    "order:read",
    "order:read_customer",
    "order:accept",
    "order:status_update",
  ],
  KITCHEN: ["menu:read", "kitchen:read", "kitchen:status_update"],
  OWNER: [
    "menu:read",
    "order:read",
    "order:read_customer",
    "order:accept",
    "order:status_update",
    "kitchen:read",
    "kitchen:status_update",
    "product:manage",
    "category:manage",
    "modifier:manage",
    "promotion:manage",
    "staff:manage",
    "analytics:read",
    "review:manage",
  ],
  PLATFORM_ADMIN: [
    "menu:read",
    "order:read",
    "order:read_customer",
    "product:manage",
    "category:manage",
    "modifier:manage",
    "promotion:manage",
    "staff:manage",
    "analytics:read",
    "review:manage",
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return permissionsByRole[role].includes(permission);
}

export function assertPermission(
  context: AuthContext,
  permission: Permission,
): void {
  if (!hasPermission(context.role, permission)) {
    throw new Error("FORBIDDEN");
  }
}

export function assertTenantAccess(
  context: AuthContext,
  restaurantId: string,
): void {
  if (context.role !== UserRole.PLATFORM_ADMIN && context.restaurantId !== restaurantId) {
    throw new Error("TENANT_ACCESS_DENIED");
  }
}

export function assertAuthorized(
  context: AuthContext,
  restaurantId: string,
  permission: Permission,
): void {
  assertTenantAccess(context, restaurantId);
  assertPermission(context, permission);
}