import { useEffect } from 'react';

const SITE = 'SHARSHARA.UZ';

type Meta = {
  title: string;
  description?: string;
  /** Google indeksiga kirmasin (admin, kuryer, kirish, savat) */
  noindex?: boolean;
};

function setMeta(name: string, content: string | null, attr: 'name' | 'property' = 'name') {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (content === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
}

/** Har bir sahifa uchun sarlavha, tavsif, canonical va robots. */
export function usePageMeta({ title, description, noindex }: Meta) {
  useEffect(() => {
    const full = title === SITE ? title : `${title} — ${SITE}`;
    document.title = full;
    setMeta('og:title', full, 'property');
    if (description) {
      setMeta('description', description);
      setMeta('og:description', description, 'property');
    }
    setMeta('robots', noindex ? 'noindex, nofollow' : null);

    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = `${window.location.origin}${window.location.pathname}`;
  }, [title, description, noindex]);
}
