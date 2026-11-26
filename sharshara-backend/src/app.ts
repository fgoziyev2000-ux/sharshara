import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { ZodError } from 'zod';
import { HttpError } from './errors.ts';
import { publicRoutes } from './routes/public.ts';
import { authRoutes } from './routes/auth.ts';
import { staffRoutes } from './routes/staff.ts';
import { courierRoutes } from './routes/courier.ts';
import { adminRoutes } from './routes/admin.ts';

export async function buildApp(opts: { logger?: boolean } = {}) {
  const app = Fastify({ logger: opts.logger ?? false });

  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET kamida 32 belgi bo‘lishi kerak (.env)');

  await app.register(cors, {
    origin: (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(','),
    credentials: true,
  });
  await app.register(jwt, { secret });

  app.setErrorHandler((err, req, reply) => {
    if (err instanceof ZodError) {
      return reply.code(400).send({
        error: 'VALIDATION',
        message: err.issues[0]?.message ?? 'Ma’lumotlar noto‘g‘ri',
        issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
    }
    if (err instanceof HttpError) {
      return reply.code(err.statusCode).send({ error: err.code, message: err.message });
    }
    const status = (err as { statusCode?: number }).statusCode;
    if (status && status < 500) {
      return reply.code(status).send({ error: 'BAD_REQUEST', message: (err as Error).message });
    }
    req.log.error(err);
    return reply.code(500).send({ error: 'INTERNAL', message: 'Serverda kutilmagan xatolik' });
  });

  await app.register(publicRoutes);
  await app.register(authRoutes);
  await app.register(staffRoutes);
  await app.register(courierRoutes);
  await app.register(adminRoutes);

  return app;
}
