import { notFound } from 'next/navigation';
import { PageHead, PostList } from '@/components/site-parts';
import { getPosts, meta, slugify, tagList } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

function find(slug: string) {
  const posts = getPosts().filter((p) => tagList(p.tags).some((t) => slugify(t) === slug));
  const name = posts[0] && tagList(posts[0].tags).find((t) => slugify(t) === slug)!;
  return { posts, name };
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { name } = find(slug);
  // Tag lists repeat what is in the blog, so search engines are asked to skip them.
  return name ? meta({ title: `Posts tagged ${name}`, noindex: 1 }, `/tag/${slug}`) : { title: 'Page not found' };
}

export default async function Tag({ params }: Props) {
  const { posts, name } = find((await params).slug);
  if (!name) notFound();
  return (
    <>
      <PageHead title={`Posts tagged ${name}`} />
      <section className="section"><div className="wrap"><h2 className="sr-only">Posts</h2><PostList posts={posts} /></div></section>
    </>
  );
}
