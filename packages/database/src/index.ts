import { PrismaClient } from '@prisma/client';

declare global {
  // Allow global var declarations in development to prevent hot-reload connection leaks
  var prismaGlobal: PrismaClient | undefined;
}

export const prisma = globalThis.prismaGlobal ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalThis.prismaGlobal = prisma;
}

export * from '@prisma/client';

/**
 * Database helper to query Organization by ID.
 * Fails closed without silent fallbacks.
 */
export async function findOrganizationById(orgId: string) {
  return prisma.organization.findUnique({
    where: { id: orgId },
  });
}

/**
 * Database helper to verify User Membership and Role within an Organization.
 * Fails closed without silent fallbacks or permissive role grants.
 */
export async function findOrganizationMembership(orgId: string, userId: string) {
  return prisma.organizationMember.findUnique({
    where: {
      organizationId_userId: {
        organizationId: orgId,
        userId,
      },
    },
  });
}

