import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getArticleBySlug, getCategoryBySlug, getAuthorBySlug, getArticlesByCategory } from '@/lib/db';
import { SITE_NAME, SITE_URL } from '@/lib/config';
import ArticleCard from '@/components/ArticleCard';
import { getCategories } from '@/lib/db';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { category: string; slug: string } }): Promise<Metadata> {
  const article = getArticleBySlug(params.slug);
  if (!article) return {};

  return {
    title: article.title,
    description: article.excerpt,
    keywords: article.keywords,
    openGraph: {
      title: article.title,
      description: article.excerpt || '',
      type: 'article',
      publishedTime: article.published_at,
      images: article.image_url ? [{ url: article.image_url, width: 1200, height: 630 }] : [],
    },
    other: {
      'news_keywords': article.keywords || '',
    },
  };
}

export default function ArticlePage({ params }: { params: { category: string; slug: string } }) {
  const article = getArticleBySlug(params.slug);
  if (!article) notFound();

  const category = getCategoryBySlug(article.category_slug);
  const author = getAuthorBySlug(article.author_slug);
  const related = getArticlesByCategory(article.category_slug, 4).filter(a => a.id !== article.id).slice(0, 3);
  const categories = getCategories();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    image: article.image_url ? [article.image_url] : [],
    datePublished: article.published_at,
    dateModified: article.updated_at,
    author: {
      '@type': 'Person',
      name: author?.name || 'AI 에디터',
      url: `${SITE_URL}/author/${article.author_slug}`,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/images/logo.png` },
    },
    description: article.excerpt,
  };

  const publishDate = new Date(article.published_at);

  return (
    <article className="max-w-3xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-gray-700 dark:hover:text-gray-300">홈</Link>
        <span className="mx-2">›</span>
        <Link href={`/${article.category_slug}`} className="hover:text-gray-700 dark:hover:text-gray-300">
          {category?.name || article.category_slug}
        </Link>
        <span className="mx-2">›</span>
        <span className="text-gray-900 dark:text-gray-100 line-clamp-1">{article.title}</span>
      </nav>

      {/* Category & Date */}
      <div className="flex items-center gap-3 mb-4">
        <span className="bg-blue-600 text-white text-xs px-3 py-1 rounded-full">
          {category?.name}
        </span>
        <time dateTime={article.published_at} className="text-sm text-gray-500">
          {publishDate.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
        </time>
      </div>

      {/* Title */}
      <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">{article.title}</h1>

      {/* Excerpt */}
      {article.excerpt && (
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">{article.excerpt}</p>
      )}

      {/* Author */}
      {author && (
        <address className="flex items-center gap-3 mb-8 not-italic">
          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-sm font-bold">
            {author.name[0]}
          </div>
          <div>
            <Link href={`/author/${author.slug}`} className="font-medium hover:underline">{author.name}</Link>
          </div>
        </address>
      )}

      {/* Hero image */}
      {article.image_url && (
        <figure className="mb-8 -mx-4 md:mx-0">
          <img
            src={article.image_url}
            alt={article.image_alt || article.title}
            className="w-full rounded-xl object-cover aspect-[16/9]"
            loading="eager"
          />
        </figure>
      )}

      {/* Content */}
      <div
        className="prose prose-lg dark:prose-invert max-w-none text-body"
        style={{ fontSize: '17px', lineHeight: '1.8' }}
        dangerouslySetInnerHTML={{ __html: article.content }}
      />

      {/* Keywords/Tags */}
      {article.keywords && (
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
          <div className="flex flex-wrap gap-2">
            {article.keywords.split(',').map((kw, i) => (
              <span key={i} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-sm text-gray-600 dark:text-gray-400">
                #{kw.trim()}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Related articles */}
      {related.length > 0 && (
        <section className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
          <h2 className="text-2xl font-bold mb-6">관련 기사</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((a) => (
              <ArticleCard key={a.id} article={a} categories={categories} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
