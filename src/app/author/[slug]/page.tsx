import { notFound } from 'next/navigation';
import { getAuthorBySlug, getArticlesByAuthor, getCategories } from '@/lib/db';
import ArticleCard from '@/components/ArticleCard';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const author = getAuthorBySlug(params.slug);
  if (!author) return {};
  return { title: `${author.name} - 작성자`, description: author.bio };
}

export default function AuthorPage({ params }: { params: { slug: string } }) {
  const author = getAuthorBySlug(params.slug);
  if (!author) notFound();

  const articles = getArticlesByAuthor(params.slug);
  const categories = getCategories();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-6 mb-10">
        <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-2xl font-bold">
          {author.name[0]}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{author.name}</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{author.bio}</p>
        </div>
      </div>

      <h2 className="text-xl font-bold mb-6">작성 기사 ({articles.length})</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} categories={categories} />
        ))}
      </div>
    </div>
  );
}
