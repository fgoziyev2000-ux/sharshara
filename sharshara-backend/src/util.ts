import { z } from 'zod';

/** "+998 90 123-45-67" -> "+998901234567". O'zbekiston raqamlari: 998 + 9 raqam. */
export const phoneSchema = z
  .string()
  .transform((v) => v.replace(/\D/g, ''))
  .transform((d) => (d.length === 9 ? `998${d}` : d))
  .refine((d) => /^998\d{9}$/.test(d), { message: 'Telefon raqami noto‘g‘ri (+998 XX XXX XX XX)' })
  .transform((d) => `+${d}`);

export function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
