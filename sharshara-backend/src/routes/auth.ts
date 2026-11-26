import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db.ts';
import { authenticate, permissionsOf } from '../auth.ts';
import type { Role } from '../domain.ts';
import { unauthorized } from '../errors.ts';
import { phoneSchema } from '../util.ts';

const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1).max(200),
});

export function publicUser(u: {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  role: string;
  branchId: string | null;
  isActive: boolean;
  onShift: boolean;
  vehicle: string | null;
  lastLoginAt: Date | null;
  createdAt: Date;
}) {
  const { id, fullName, phone, email, role, branchId, isActive, onShift, vehicle, lastLoginAt, createdAt } = u;
  return { id, fullName, phone, email, role, branchId, isActive, onShift, vehicle, lastLoginAt, createdAt };
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/api/auth/login', async (req) => {
    const { phone, password } = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { phone } });
    // Bir xil xabar: raqam mavjudligini oshkor qilmaymiz.
    const ok = user && user.isActive && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) throw unauthorized('Telefon raqami yoki parol noto‘g‘ri');

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const token = app.jwt.sign({ sub: user.id, role: user.role as Role, branchId: user.branchId }, { expiresIn: '12h' });
    return { token, user: publicUser(user), permissions: await permissionsOf(user.role) };
  });

  app.get('/api/auth/me', { preHandler: authenticate }, async (req) => {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user.sub } });
    return { user: publicUser(user), permissions: await permissionsOf(user.role) };
  });
}
