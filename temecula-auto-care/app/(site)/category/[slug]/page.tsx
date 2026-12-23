import { notFound } from 'next/navigation';
import { PageHead, PostList } from '@/components/site-parts';
import { categorySlug, getPosts, meta } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => getPosts().filter((p) => categorySlug(p.category) === slug);

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const posts = find(slug);
  return posts.length ? meta({ title: `${posts[0].category} articles`, seoDescription: `Car care articles about ${posts[0].category.toLowerCase()} from Temecula Accurate Auto Care.` }, `/category/${slug}`) : {};
}

export default async function Category({ params }: Props) {
  const posts = find((await params).slug);
  if (!posts.length) notFound();
  return (
    <>
      <PageHead title={posts[0].category} intro={`${posts.length} ${posts.length === 1 ? 'article' : 'articles'} from our blog.`} />
      <section className="section"><div className="wrap"><h2 className="sr-only">Posts</h2><PostList posts={posts} /></div></section>
    </>
  );
}
