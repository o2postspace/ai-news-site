import Link from 'next/link';
import { getArticles, getCategories } from '@/lib/db';
import ArticleCard from '@/components/ArticleCard';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const articles = getArticles(12);
  const categories = getCategories();

  return (
    <div>
      {/* Hero section with latest article */}
      {articles.length > 0 && (
        <section className="mb-12">
          <Link href={`/${articles[0].category_slug}/${articles[0].slug}`}>
            <div className="relative rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-[2/1] mb-4">
              {articles[0].image_url && (
                <img
                  src={articles[0].image_url}
                  alt={articles[0].image_alt || articles[0].title}
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                <span className="inline-block bg-blue-600 text-white text-sm px-3 py-1 rounded-full mb-3">
                  {categories.find(c => c.slug === articles[0].category_slug)?.name || articles[0].category_slug}
                </span>
                <h2 className="text-2xl md:text-4xl font-bold text-white mb-2">{articles[0].title}</h2>
                <p className="text-gray-200 text-sm md:text-base line-clamp-2">{articles[0].excerpt}</p>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Category pills */}
      <nav className="flex gap-2 mb-8 overflow-x-auto pb-2">
        <Link href="/" className="px-4 py-2 rounded-full bg-gray-900 text-white dark:bg-white dark:text-gray-900 text-sm font-medium whitespace-nowrap">
          전체
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/${cat.slug}`}
            className="px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 text-sm font-medium whitespace-nowrap hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          >
            {cat.name}
          </Link>
        ))}
      </nav>

      {/* Article grid */}
      <section>
        <h2 className="text-2xl font-bold mb-6">최신 뉴스</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.slice(1).map((article) => (
            <ArticleCard key={article.id} article={article} categories={categories} />
          ))}
        </div>
        {articles.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg">아직 기사가 없습니다.</p>
            <p className="text-sm mt-2">기사가 자동 생성될 때까지 잠시 기다려주세요.</p>
          </div>
        )}
      </section>
    </div>
  );
}
