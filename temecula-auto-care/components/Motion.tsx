'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Marks elements with data-m as they come into view. The CSS decides what moves; without JavaScript everything is simply visible. */
export function Motion() {
  const path = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -14% 0px' });
    const scan = () => document.querySelectorAll('[data-m]:not([data-in])').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById('main')!, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [path]);
  return null;
}
