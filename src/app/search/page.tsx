import { searchArticles, getCategories } from '@/lib/db';
import ArticleCard from '@/components/ArticleCard';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: '검색' };

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q || '';
  const articles = query ? searchArticles(query) : [];
  const categories = getCategories();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">검색</h1>
      {query && (
        <p className="text-gray-500 mb-8">&quot;{query}&quot; 검색 결과 ({articles.length}건)</p>
      )}

      <form action="/search" className="mb-8">
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="검색어를 입력하세요..."
          className="w-full max-w-lg px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} categories={categories} />
        ))}
      </div>

      {query && articles.length === 0 && (
        <p className="text-center py-20 text-gray-500">검색 결과가 없습니다.</p>
      )}
    </div>
  );
}
