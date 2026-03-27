import { getRecentArticlesForSitemap } from '@/lib/db';
import { SITE_NAME, SITE_URL } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function GET() {
  const articles = getRecentArticlesForSitemap(48);

  const urls = articles.map((article) => `
  <url>
    <loc>${SITE_URL}/${article.category_slug}/${article.slug}</loc>
    <news:news>
      <news:publication>
        <news:name>${SITE_NAME}</news:name>
        <news:language>ko</news:language>
      </news:publication>
      <news:publication_date>${article.published_at}</news:publication_date>
      <news:title><![CDATA[${article.title}]]></news:title>
    </news:news>
  </url>`).join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
