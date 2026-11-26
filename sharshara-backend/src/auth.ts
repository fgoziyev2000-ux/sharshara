import type { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from './db.ts';
import type { Permission, Role } from './domain.ts';
import { forbidden, unauthorized } from './errors.ts';

export type AuthUser = { sub: string; role: Role; branchId: string | null };

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: AuthUser;
    user: AuthUser;
  }
}

export async function authenticate(req: FastifyRequest) {
  try {
    await req.jwtVerify();
  } catch {
    throw unauthorized();
  }
  // O'chirilgan xodimning tokeni darhol kuchini yo'qotadi.
  const user = await prisma.user.findUnique({ where: { id: req.user.sub }, select: { isActive: true } });
  if (!user?.isActive) throw unauthorized('Hisob faol emas');
}

export async function permissionsOf(role: string): Promise<Permission[]> {
  const rows = await prisma.rolePermission.findMany({ where: { role } });
  return rows.map((r) => r.permission as Permission);
}

/** preHandler: avval autentifikatsiya, keyin rol ruxsatini tekshiradi. */
export function requirePermission(...needed: Permission[]) {
  return async (req: FastifyRequest, _reply: FastifyReply) => {
    await authenticate(req);
    const perms = await permissionsOf(req.user.role);
    if (!needed.every((p) => perms.includes(p))) throw forbidden();
  };
}

export async function hasPermission(role: string, permission: Permission) {
  return (await permissionsOf(role)).includes(permission);
}
