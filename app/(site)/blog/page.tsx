import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Blocks } from '@/components/blocks';
import { PageHead, PostList } from '@/components/site-parts';
import { categorySlug, getPage, getPosts, meta } from '@/lib/content';

const PER_PAGE = 12;
type Props = { searchParams: Promise<{ page?: string }> };
const pageNo = (v?: string) => Math.max(1, parseInt(v || '1', 10) || 1);

export async function generateMetadata({ searchParams }: Props) {
  const p = getPage('/blog');
  if (!p) return {};
  const n = pageNo((await searchParams).page);
  const m = meta(p, p.path);
  return n > 1 ? { ...m, title: `${m.title}, page ${n}`, alternates: { canonical: `/blog/?page=${n}` } } : m;
}

export default async function Blog({ searchParams }: Props) {
  const page = getPage('/blog');
  if (!page) notFound();
  const posts = getPosts();
  const n = pageNo((await searchParams).page);
  const pages = Math.max(1, Math.ceil(posts.length / PER_PAGE));
  if (n > pages) notFound();
  const cats = [...new Set(posts.map((p) => p.category))].sort();
  return (
    <>
      <PageHead title={page.title} intro={page.intro} image={page.image} />
      <section className="section"><div className="wrap">
        <nav className="chips" aria-label="Blog categories">{cats.map((c) => <Link key={c} href={`/category/${categorySlug(c)}/`}>{c}</Link>)}</nav>
        <h2 className="sr-only">Posts</h2>
        <PostList posts={posts.slice((n - 1) * PER_PAGE, n * PER_PAGE)} />
        {pages > 1 && (
          <nav className="btn-row pager" aria-label="Blog pages">
            {n > 1 && <Link className="btn btn-line" href={n === 2 ? '/blog/' : `/blog/?page=${n - 1}`}>Newer posts</Link>}
            {n < pages && <Link className="btn btn-line" href={`/blog/?page=${n + 1}`}>Older posts</Link>}
          </nav>
        )}
      </div></section>
      <Blocks blocks={JSON.parse(page.data).blocks ?? []} />
    </>
  );
}
