import { getArticles, getCategories } from '@/lib/db';
import { SITE_URL } from '@/lib/config';
import type { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getArticles(1000);
  const categories = getCategories();

  const articleUrls = articles.map((article) => ({
    url: `${SITE_URL}/${article.category_slug}/${article.slug}`,
    lastModified: new Date(article.updated_at),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  const categoryUrls = categories.map((cat) => ({
    url: `${SITE_URL}/${cat.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.6,
  }));

  return [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'hourly', priority: 1.0 },
    { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    ...categoryUrls,
    ...articleUrls,
  ];
}
