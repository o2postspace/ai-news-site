/**
 * 기사 자동 생성 스케줄러 (Google Trends 기반)
 */

import cron from 'node-cron';
import path from 'path';

process.chdir(path.join(__dirname, '..'));

import { generateTrendingArticles } from '../src/lib/generate';
import { fetchArticleImage } from '../src/lib/image';
import { insertArticle, getArticleCount } from '../src/lib/db';

function timestamp(): string {
  return new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
}

async function runGeneration(count: number) {
  console.log(`\n[${timestamp()}] === 트렌드 기반 기사 ${count}개 생성 시작 ===`);
  let success = 0;

  try {
    const results = await generateTrendingArticles(count);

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

        console.log(`[${timestamp()}] 완료: [${id}] ${generated.title} (${generated.category})`);
        success++;
      } catch (error) {
        console.error(`[${timestamp()}] DB 저장 에러:`, error);
      }
    }
  } catch (error) {
    console.error(`[${timestamp()}] 생성 에러:`, error);
  }

  console.log(`[${timestamp()}] === 결과: ${success}개 생성, 총 기사: ${getArticleCount()} ===\n`);
}

// 매일 오전 7시
cron.schedule('0 7 * * *', () => runGeneration(5), { timezone: 'Asia/Seoul' });
// 매일 낮 12시
cron.schedule('0 12 * * *', () => runGeneration(3), { timezone: 'Asia/Seoul' });
// 매일 오후 6시
cron.schedule('0 18 * * *', () => runGeneration(3), { timezone: 'Asia/Seoul' });

console.log(`[${timestamp()}] === AI 뉴스 스케줄러 시작 (Google Trends + ComfyUI 업스케일) ===`);
console.log(`- 07:00 / 12:00 / 18:00 KST`);
console.log(`- 현재 총 기사 수: ${getArticleCount()}`);
