import type { OrganizationRole } from "@business-os/types";

export type PermissionString =
  | "sales:checkout"
  | "sales:read"
  | "sales:refund"
  | "jarvis:consult"
  | "jarvis:admin"
  | "inventory:read"
  | "inventory:manage"
  | "marketplace:book"
  | "marketplace:manage"
  | "organization:manage"
  | "events:read"
  | "system:admin";

export const ROLE_PERMISSIONS_MATRIX: Record<OrganizationRole, PermissionString[]> = {
  OWNER: [
    "sales:checkout",
    "sales:read",
    "sales:refund",
    "jarvis:consult",
    "jarvis:admin",
    "inventory:read",
    "inventory:manage",
    "marketplace:book",
    "marketplace:manage",
    "organization:manage",
    "events:read",
    "system:admin",
  ],
  ADMIN: [
    "sales:checkout",
    "sales:read",
    "sales:refund",
    "jarvis:consult",
    "jarvis:admin",
    "inventory:read",
    "inventory:manage",
    "marketplace:book",
    "marketplace:manage",
    "organization:manage",
    "events:read",
  ],
  POS_OPERATOR: [
    "sales:checkout",
    "sales:read",
    "inventory:read",
    "events:read",
  ],
  MEMBER: [
    "sales:read",
    "jarvis:consult",
    "inventory:read",
    "marketplace:book",
    "events:read",
  ],
  AUDITOR: [
    "sales:read",
    "inventory:read",
    "events:read",
  ],
};

/**
 * Evaluates whether a given OrganizationRole possesses the specified permission.
 */
export function hasPermission(role: OrganizationRole, permission: PermissionString): boolean {
  const allowed = ROLE_PERMISSIONS_MATRIX[role];
  if (!allowed) return false;
  return allowed.includes(permission);
}

/**
 * Asserts permission access, throwing an Error if ungranted.
 */
export function assertPermission(role: OrganizationRole, permission: PermissionString): void {
  if (!hasPermission(role, permission)) {
    throw new Error(`Forbidden: Role '${role}' lacks required permission '${permission}'`);
  }
}
