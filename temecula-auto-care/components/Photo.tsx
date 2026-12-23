/** The photos that come with the site have a smaller copy for phones. Uploaded photos are used as they are. */
export function Photo({ src, alt = '', sizes = '100vw', eager = false }: { src: string; alt?: string; sizes?: string; eager?: boolean }) {
  const own = /^\/photos\/[\w-]+\.webp$/.test(src);
  return <img src={src} srcSet={own ? `${src.replace('.webp', '-720.webp')} 720w, ${src} 1464w` : undefined} sizes={own ? sizes : undefined} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
