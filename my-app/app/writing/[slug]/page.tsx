import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Colophon, RunningHead } from '@/components/Chrome';
import { formatDate, getAllPosts, getPostBySlug } from '@/lib/blogs';

type PostPageProps = {
  params: {
    slug: string;
  };
};

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await getPostBySlug(params.slug);
  return { title: post ? post.headline : 'Writing' };
}

export default async function Post({ params }: PostPageProps) {
  const post = await getPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  return (
    <main className="page">
      <RunningHead current="writing" />
      <article>
        <header className="article-head">
          <h1 className="article-title">{post.headline}</h1>
          {post.subtitle && <p className="article-subtitle">{post.subtitle}</p>}
          <p className="article-date">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </p>
        </header>
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
      </article>
      <p className="article-back">
        <Link href="/writing">All writing</Link>
      </p>
      <Colophon />
    </main>
  );
}
