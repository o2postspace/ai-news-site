/**
 * 즉시 기사 생성 (Google Trends 기반 + ComfyUI 업스케일)
 * Usage: npx tsx scripts/generate-now.ts [count]
 */

import path from 'path';
process.chdir(path.join(__dirname, '..'));

import { generateTrendingArticles } from '../src/lib/generate';
import { fetchArticleImage } from '../src/lib/image';
import { insertArticle, getArticleCount } from '../src/lib/db';

async function main() {
  const count = parseInt(process.argv[2] || '3');

  console.log(`트렌드 기반 기사 ${count}개 생성 시작...`);
  console.log(`현재 DB 기사 수: ${getArticleCount()}\n`);

  const results = await generateTrendingArticles(count);
  let success = 0;

  for (const { article: generated, trendImageUrl, newsUrls } of results) {
    try {
      const image = await fetchArticleImage(
        generated.title,
        generated.image_query,
        '',
        generated.slug,
        undefined,
        generated.category,
      );
      const now = new Date().toISOString();

      const id = insertArticle({
        title: generated.title,
        slug: generated.slug + '-' + Date.now().toString(36),
        content: generated.content_html,
        excerpt: generated.meta_description,
        category_slug: generated.category,
        keywords: generated.keywords.join(', '),
        image_url: image.url,
        image_alt: image.alt,
        author_slug: 'ai-editor',
        published_at: now,
        updated_at: now,
        is_published: 1,
      });

      console.log(`완료: [${id}] ${generated.title} (${generated.category}) → ${image.url.slice(0, 60)}...`);
      success++;
    } catch (error) {
      console.error(`에러:`, error);
    }
  }

  console.log(`\n완료! ${success}/${count}개 기사 생성됨. 총 기사 수: ${getArticleCount()}`);
}

main().catch(console.error);
