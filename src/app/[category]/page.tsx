import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getArticlesByCategory, getCategoryBySlug, getCategories } from '@/lib/db';
import ArticleCard from '@/components/ArticleCard';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  const category = getCategoryBySlug(params.category);
  if (!category) return {};
  return {
    title: category.name,
    description: category.description,
  };
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  const category = getCategoryBySlug(params.category);
  if (!category) notFound();

  const articles = getArticlesByCategory(params.category);
  const categories = getCategories();

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-gray-700 dark:hover:text-gray-300">홈</Link>
        <span className="mx-2">›</span>
        <span className="text-gray-900 dark:text-gray-100">{category.name}</span>
      </nav>

      <h1 className="text-3xl font-bold mb-2">{category.name}</h1>
      <p className="text-gray-500 mb-8">{category.description}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} categories={categories} />
        ))}
      </div>

      {articles.length === 0 && (
        <p className="text-center py-20 text-gray-500">이 카테고리에 기사가 없습니다.</p>
      )}
    </div>
  );
}
