import type { Plugin } from 'vite';

/**
 * Sayt manzili: SITE_URL (qo'lda) > Vercel production manzili > lokal.
 * Vercel build paytida VERCEL_PROJECT_PRODUCTION_URL ni o'zi beradi.
 */
export function siteUrl() {
  const explicit = process.env.SITE_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return 'http://localhost:5173';
}

/** Google uchun ochiq sahifalar. Admin, kuryer, kirish va savat indekslanmaydi. */
const PUBLIC_PAGES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/menyu', priority: '0.9', changefreq: 'daily' },
];

/** index.html dagi %SITE_URL% ni almashtiradi va build'ga robots.txt hamda sitemap.xml qo'shadi. */
export function seoPlugin(): Plugin {
  const url = siteUrl();
  return {
    name: 'sharshara-seo',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', url),
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: [
          'User-agent: *',
          'Allow: /',
          'Disallow: /admin',
          'Disallow: /kuryer',
          'Disallow: /kirish',
          'Disallow: /savat',
          'Disallow: /api/',
          '',
          `Sitemap: ${url}/sitemap.xml`,
          '',
        ].join('\n'),
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...PUBLIC_PAGES.map(
            (p) =>
              `  <url><loc>${url}${p.path}</loc><lastmod>${today}</lastmod><changefreq>${p.changefreq}</changefreq><priority>${p.priority}</priority></url>`,
          ),
          '</urlset>',
          '',
        ].join('\n'),
      });
    },
  };
}
