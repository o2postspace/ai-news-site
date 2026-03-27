import Link from 'next/link';
import type { Article, Category } from '@/lib/db';

interface Props {
  article: Article;
  categories: Category[];
}

export default function ArticleCard({ article, categories }: Props) {
  const category = categories.find(c => c.slug === article.category_slug);
  const date = new Date(article.published_at);

  return (
    <Link href={`/${article.category_slug}/${article.slug}`} className="group">
      <div className="rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-[16/10] mb-3">
        {article.image_url ? (
          <img
            src={article.image_url}
            alt={article.image_alt || article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>
      <div>
        {category && (
          <span className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1 block">
            {category.name}
          </span>
        )}
        <h3 className="font-bold text-lg mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition line-clamp-2">
          {article.title}
        </h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-2">{article.excerpt}</p>
        <time dateTime={article.published_at} className="text-xs text-gray-400">
          {date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
        </time>
      </div>
    </Link>
  );
}
