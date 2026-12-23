// Blog posts and pages made in the dashboard both live at the top level, e.g. /my-post/.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Blocks } from '@/components/blocks';
import { Photo } from '@/components/Photo';
import { ContactBlock, PageHead, PostList, coverFor } from '@/components/site-parts';
import { SITE_URL, categorySlug, formatDate, getPage, getPost, getPosts, jsonLd, meta, setting, slugify, tagList } from '@/lib/content';

type Props = { params: Promise<{ slug: string[] }> };

async function load({ params }: Props) {
  const { slug } = await params;
  const post = slug.length === 1 ? getPost(slug[0]) : undefined;
  return { post, page: post ? undefined : getPage(`/${slug.join('/')}`) };
}

export async function generateMetadata(props: Props) {
  const { post, page } = await load(props);
  if (post) return meta({ ...post, ogImage: post.ogImage || post.cover }, `/${post.slug}`);
  return page ? meta(page, page.path) : { title: 'Page not found' };
}

export default async function Entry(props: Props) {
  const { post, page } = await load(props);
  if (page)
    return (
      <>
        <PageHead title={page.title} intro={page.intro} image={page.image} />
        {page.content && <section className="section"><div className="wrap prose" dangerouslySetInnerHTML={{ __html: page.content }} /></section>}
        <Blocks blocks={JSON.parse(page.data).blocks ?? []} />
        <ContactBlock />
      </>
    );
  if (!post) notFound();
  const site = setting('site');
  return (
    <>
      <article>
        <PageHead title={post.title}>
          <p className="byline"><time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> in <Link href={`/category/${categorySlug(post.category)}/`}>{post.category}</Link></p>
        </PageHead>
        <section className="section"><div className="wrap">
          <div className="cover" data-m="scope"><Photo src={coverFor(post)} sizes="(max-width: 1250px) 100vw, 78rem" eager /></div>
          <div className="prose" dangerouslySetInnerHTML={{ __html: post.content }} />
          {tagList(post.tags).length > 0 && <nav className="chips tags" aria-label="Tags">{tagList(post.tags).map((t) => <Link key={t} href={`/tag/${slugify(t)}/`}>{t}</Link>)}</nav>}
        </div></section>
      </article>
      <section className="section more" aria-labelledby="more-h"><div className="wrap">
        <h2 id="more-h">{setting('texts').moreHeading}</h2>
        <PostList posts={getPosts(4).filter((p) => p.id !== post.id).slice(0, 3)} />
      </div></section>
      <ContactBlock />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.seoDescription || post.excerpt,
        keywords: post.tags || undefined, datePublished: post.publishedAt, dateModified: post.updatedAt, mainEntityOfPage: `${SITE_URL}/${post.slug}/`,
        image: post.cover ? new URL(post.cover, SITE_URL).href : undefined,
        author: { '@type': 'Organization', name: site.name }, publisher: { '@id': `${SITE_URL}/#business` },
      })} />
    </>
  );
}
