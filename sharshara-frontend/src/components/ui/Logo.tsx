/** Vaqtinchalik logotip belgisi: Stitch eksportidagi logo havolasi ishlamaydi. Haqiqiy logo kelganda almashtiring. */
export default function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="SHARSHARA.UZ logotipi">
      <rect width="32" height="32" rx="9" fill="#143e2c" />
      <path
        d="M9 9.5c2.4 0 2.4 2 4.8 2s2.4-2 4.8-2 2.4 2 4.4 2M9 15c2.4 0 2.4 2 4.8 2s2.4-2 4.8-2 2.4 2 4.4 2"
        fill="none"
        stroke="#c0edd3"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M11 21.5h10" stroke="#fe6431" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
