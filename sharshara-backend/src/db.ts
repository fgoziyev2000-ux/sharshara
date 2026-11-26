import 'dotenv/config';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from './generated/prisma/client.ts';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL o‘rnatilmagan (.env faylini tekshiring)');

export const prisma = new PrismaClient({ adapter: new PrismaLibSql({ url }) });
