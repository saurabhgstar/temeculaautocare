'use client';
import { useEffect, useRef } from 'react';

/** Inserts pasted embed code and runs its scripts, also when the visitor arrives from another page of the site. */
export function ScriptBlock({ html }: { html: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    el.innerHTML = html;
    let stop = false;
    (async () => {
      for (const old of Array.from(el.querySelectorAll('script'))) {
        if (stop) return;
        const s = document.createElement('script');
        for (const a of Array.from(old.attributes)) s.setAttribute(a.name, a.value);
        s.text = old.text;
        const wait = s.src && !old.async && !old.defer;
        const done = wait ? new Promise((r) => { s.onload = s.onerror = r; }) : null;
        if (wait) s.async = false;
        old.replaceWith(s);
        await done;
      }
    })();
    return () => { stop = true; el.innerHTML = ''; };
  }, [html]);
  return <div ref={box} />;
}
