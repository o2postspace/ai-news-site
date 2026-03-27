import { NextRequest, NextResponse } from 'next/server';
import { generateArticle, fetchImage } from '@/lib/generate';
import { insertArticle } from '@/lib/db';

export async function POST(request: NextRequest) {
  const secret = request.headers.get('x-api-key');
  if (secret !== (process.env.API_SECRET || 'ai-news-secret')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const count = Math.min(body.count || 3, 10);
  const category = body.category;

  const results = [];

  for (let i = 0; i < count; i++) {
    try {
      console.log(`Generating article ${i + 1}/${count}...`);
      const generated = await generateArticle(category);
      if (!generated) {
        results.push({ error: 'Generation failed' });
        continue;
      }

      const image = await fetchImage(generated.image_query);
      const now = new Date().toISOString();

      const id = insertArticle({
        title: generated.title,
        slug: generated.slug + '-' + Date.now().toString(36),
        content: generated.content_html,
        excerpt: generated.meta_description,
        category_slug: generated.category,
        keywords: generated.keywords.join(', '),
        image_url: image?.url || '',
        image_alt: image?.alt || generated.title,
        author_slug: 'ai-editor',
        published_at: now,
        updated_at: now,
        is_published: 1,
      });

      results.push({ id, title: generated.title, category: generated.category });
      console.log(`Article generated: ${generated.title}`);
    } catch (error: any) {
      console.error('Error generating article:', error);
      results.push({ error: error.message });
    }
  }

  return NextResponse.json({ generated: results.length, results });
}
