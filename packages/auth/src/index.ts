import { UserRole } from '@business-os/types';

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  storeId?: string;
  tenantId?: string;
  exp?: number;
  iat?: number;
}

export interface JwtPayloadData {
  sub: string;
  email: string;
  role: UserRole;
  storeId?: string;
  tenantId?: string;
}

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  ADMIN: ['*'],
  OWNER: ['*'],
  COMPANY: ['*'],
  VENDOR: [
    'store:manage',
    'products:manage',
    'orders:read',
    'orders:update',
    'pos:access',
  ],
  STORE: ['store:manage', 'products:manage', 'orders:read', 'orders:update', 'pos:access'],
  DRIVER: ['deliveries:read', 'deliveries:update', 'location:update'],
  RIDER: ['rides:request', 'rides:read', 'profile:manage'],
  CUSTOMER: ['profile:manage', 'orders:create', 'orders:read', 'reviews:create'],
  POS_OPERATOR: [
    'pos:access',
    'pos:checkout',
    'pos:print',
    'orders:create',
    'orders:read',
  ],
  BROKER: ['properties:manage', 'properties:read', 'leads:manage'],
  HOST: ['accommodations:manage', 'bookings:read', 'bookings:update'],
};

export function hasRole(userRole: UserRole, requiredRoles: UserRole | UserRole[]): boolean {
  if (userRole === 'ADMIN') return true;
  const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
  return roles.includes(userRole);
}

export function hasPermission(userRole: UserRole, permission: string): boolean {
  const permissions = ROLE_PERMISSIONS[userRole] || [];
  if (permissions.includes('*')) return true;
  return permissions.includes(permission);
}

/**
 * INTERNAL ONLY: Helper for passing downstream session headers in trusted internal service calls.
 * WARNING: Gateways must strip incoming `x-user-id` / `x-user-role` headers from public clients
 * to prevent header-spoofing privilege escalation.
 */
export function createSessionHeader(session: AuthSession): Record<string, string> {
  return {
    'x-user-id': session.userId,
    'x-user-role': session.role,
    ...(session.storeId ? { 'x-store-id': session.storeId } : {}),
  };
}

