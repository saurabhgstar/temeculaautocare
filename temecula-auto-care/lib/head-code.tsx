import { createElement, type ReactNode } from 'react';
import { parseDocument } from 'htmlparser2';

// React cannot print a raw string inside <head>, so the pasted code is parsed and rebuilt tag by tag.
const ALLOWED = new Set(['script', 'meta', 'link', 'style', 'noscript', 'base', 'title']);
const RENAME: Record<string, string> = {
  class: 'className', crossorigin: 'crossOrigin', charset: 'charSet', 'http-equiv': 'httpEquiv', referrerpolicy: 'referrerPolicy',
  nomodule: 'noModule', fetchpriority: 'fetchPriority', hreflang: 'hrefLang', imagesrcset: 'imageSrcSet', imagesizes: 'imageSizes',
};
const FLAGS = new Set(['async', 'defer', 'nomodule']);

export function HeadCode({ html }: { html: string }): ReactNode {
  if (!html.trim()) return null;
  const nodes = parseDocument(html).children as any[];
  return nodes
    .filter((n) => ALLOWED.has(n.name))
    .map((n, i) => {
      const props: Record<string, unknown> = { key: i, suppressHydrationWarning: true };
      for (const [k, v] of Object.entries(n.attribs as Record<string, string>)) {
        if (k.startsWith('on') || k === 'style') continue;
        props[RENAME[k] || k] = FLAGS.has(k) ? true : v;
      }
      const inner = n.name === 'noscript' ? html.slice(0, 0) + serialize(n.children) : (n.children?.[0]?.data ?? '');
      if (n.name === 'title') return createElement('title', props, inner);
      if (inner) props.dangerouslySetInnerHTML = { __html: inner };
      return createElement(n.name, props);
    });
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
function serialize(nodes: any[]): string {
  return nodes
    .map((n) => {
      if (n.type === 'text') return n.data;
      if (!n.name) return '';
      const attrs = Object.entries(n.attribs as Record<string, string>).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
      return /^(img|link|meta)$/.test(n.name) ? `<${n.name}${attrs}>` : `<${n.name}${attrs}>${serialize(n.children)}</${n.name}>`;
    })
    .join('');
}
