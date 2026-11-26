/** Umumiy formatlash yordamchilari. */

export const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** "14:05" */
export const hhmm = (iso: string | Date) => new Date(iso).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });

/** Hozirdan beri o'tgan daqiqalar */
export const minutesSince = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60_000));

/** "+998901234567" -> "+998 90 123 45 67" */
export const formatPhone = (p: string) => p.replace(/^\+?(998)(\d{2})(\d{3})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5');

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

/** "26-noyabr, 2026" (brauzerlarda uz-UZ oy nomlari bir xil chiqmaydi) */
export const uzDate = (d: Date) => `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;

/** 48650000 -> "48 650 000" */
export const num = (n: number) => n.toLocaleString('ru-RU').replace(/ /g, ' ');
