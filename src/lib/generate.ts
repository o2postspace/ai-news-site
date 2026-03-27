// Ollama native API (think: false 지원)
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434/api/chat';
const LLM_MODEL = process.env.LLM_MODEL || 'qwen3:14b';

interface GeneratedArticle {
  title: string;
  slug: string;
  meta_description: string;
  keywords: string[];
  content_html: string;
  category: string;
  image_query: string;
}

// ──────────────────────────────────────────────
// 1. Google Trends에서 실시간 인기 키워드 수집
// ──────────────────────────────────────────────

interface TrendItem {
  keyword: string;
  traffic: string;
  newsHeadlines: string[];
  newsUrls: string[];
  imageUrl: string;
}

async function fetchGoogleTrends(): Promise<TrendItem[]> {
  try {
    const res = await fetch('https://trends.google.co.kr/trending/rss?geo=KR', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    const xml = await res.text();

    const items: TrendItem[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;

    while ((match = itemRegex.exec(xml)) !== null && items.length < 20) {
      const block = match[1];
      const keyword = block.match(/<title>(.*?)<\/title>/)?.[1] || '';
      const traffic = block.match(/<ht:approx_traffic>(.*?)<\/ht:approx_traffic>/)?.[1] || '0';

      // 대표 이미지 (트렌드 자체 이미지 또는 뉴스 이미지)
      const imageUrl = block.match(/<ht:picture>(.*?)<\/ht:picture>/)?.[1] || '';

      const headlines: string[] = [];
      const urls: string[] = [];
      const newsRegex = /<ht:news_item_title>(.*?)<\/ht:news_item_title>[\s\S]*?<ht:news_item_url>(.*?)<\/ht:news_item_url>/g;
      let newsMatch;
      while ((newsMatch = newsRegex.exec(block)) !== null && headlines.length < 3) {
        headlines.push(newsMatch[1].replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"'));
        urls.push(newsMatch[2]);
      }

      if (keyword) {
        items.push({ keyword, traffic, newsHeadlines: headlines, newsUrls: urls, imageUrl });
      }
    }

    return items;
  } catch (error) {
    console.error('Google Trends 수집 실패:', error);
    return [];
  }
}

// ──────────────────────────────────────────────
// 2. 트렌드 키워드 → 카테고리 자동 분류
// ──────────────────────────────────────────────

function classifyCategory(keyword: string, headlines: string[]): string {
  const text = (keyword + ' ' + headlines.join(' ')).toLowerCase();

  const rules: [string, RegExp][] = [
    ['entertainment', /드라마|영화|아이돌|k-pop|kpop|가수|배우|예능|나솔|솔로|연예|뮤직|앨범|컴백|방송|mc|출연|시청률|ost|콘서트/],
    ['tech', /ai|인공지능|반도체|스마트폰|앱|소프트웨어|it|테크|로봇|자율주행|블록체인|메타버스|gpu|cpu|서버|해킹|보안/],
    ['economy', /주식|코스피|코스닥|환율|금리|부동산|경제|투자|증시|etf|금값|유가|무역|수출|gdp|인플레|기준금리|재테크/],
    ['science', /우주|nasa|연구|과학|의학|기후|환경|탄소|백신|질병|발견|실험|논문|학회/],
    ['travel', /여행|관광|호텔|항공|축제|맛집|카페|명소|숙소|해변|캠핑/],
    ['lifestyle', /건강|다이어트|레시피|요리|운동|패션|뷰티|육아|교육|시험|수능|대학|취업/],
  ];

  for (const [cat, regex] of rules) {
    if (regex.test(text)) return cat;
  }

  if (/야구|축구|올림픽|선수|감독|경기|리그|mlb|kbo|epl|nba|배구|농구|테니스|골프|수영|격투기|ufc|체육|스포츠/.test(text)) return 'sports';
  if (/대통령|국회|정치|선거|총리|장관|법안|탄핵|여당|야당|의원|외교/.test(text)) return 'economy';

  return 'lifestyle'; // 기본값
}

// ──────────────────────────────────────────────
// 3. 기사 생성 (트렌드 기반)
// ──────────────────────────────────────────────

function extractFieldsManually(text: string): GeneratedArticle {
  const get = (key: string) => {
    const m = text.match(new RegExp(`"${key}"\\s*:\\s*"([\\s\\S]*?)(?="\\s*[,}]\\s*"[a-z_])`));
    return m?.[1]?.replace(/\\n/g, '\n').replace(/\\"/g, '"') || '';
  };
  const getArr = (key: string) => {
    const m = text.match(new RegExp(`"${key}"\\s*:\\s*\\[(.*?)\\]`));
    return m?.[1]?.match(/"([^"]+)"/g)?.map(s => s.replace(/"/g, '')) || [];
  };

  return {
    title: get('title'),
    slug: get('slug'),
    meta_description: get('meta_description'),
    keywords: getArr('keywords'),
    content_html: get('content_html'),
    category: get('category'),
    image_query: get('image_query'),
  };
}

export async function generateArticleFromTrend(trend?: TrendItem): Promise<GeneratedArticle | null> {
  // 트렌드가 없으면 Google Trends에서 가져와서 랜덤 선택
  if (!trend) {
    const trends = await fetchGoogleTrends();
    if (trends.length === 0) {
      console.log('트렌드 수집 실패, 폴백 토픽 사용');
      return generateArticleFallback();
    }
    trend = trends[Math.floor(Math.random() * Math.min(trends.length, 10))];
  }

  const category = classifyCategory(trend.keyword, trend.newsHeadlines);
  const today = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
  const headlinesContext = trend.newsHeadlines.length > 0
    ? `\n\n[참고 헤드라인 - 이 내용을 바탕으로 기사를 작성하되, 절대 그대로 복사하지 마세요]:\n${trend.newsHeadlines.map((h, i) => `${i + 1}. ${h}`).join('\n')}`
    : '';

  const prompt = `당신은 한국 온라인 뉴스 매체의 수석 기자입니다.

아래 실시간 인기 검색어와 관련 헤드라인을 참고하여, 독자에게 유용한 뉴스 기사를 작성하세요.

[인기 검색어]: ${trend.keyword}
[검색량]: ${trend.traffic}
[날짜]: ${today}${headlinesContext}

[작성 규칙]:
1. 제목: 핵심 정보를 담은 자연스러운 한국어 제목 (30~45자). 클릭베이트 금지.
2. 리드문: 육하원칙(누가, 언제, 어디서, 무엇을, 왜, 어떻게) 중 핵심 3개 이상 포함. 2~3문장.
3. 본문: h2 소제목 3~4개로 구성. 각 섹션 3~5문장.
   - 구체적인 사실, 수치, 인용을 포함하세요.
   - "~한 것으로 알려졌다", "~한 것으로 전해진다" 등 뉴스 문체를 사용하세요.
   - 독자가 실제로 도움받을 수 있는 배경 설명이나 맥락을 포함하세요.
4. 마무리: 향후 전망이나 독자에게 의미 있는 시사점 1~2문장.
5. 총 길이: 1,500~2,500자 (공백 포함).

[금지사항]:
- 헤드라인을 그대로 베끼지 마세요. 독자적 관점으로 재구성하세요.
- 확인되지 않은 정보를 사실처럼 쓰지 마세요.
- "~입니다", "~해요" 같은 구어체 금지. 뉴스 보도체를 사용하세요.
- h1 태그 사용 금지 (제목은 title 필드에).

[SEO]:
- meta_description: 핵심 정보가 담긴 요약 120~155자
- keywords: 검색에 유리한 키워드 8~10개 (한국어)
- slug: 반드시 영문 알파벳과 하이픈만 사용 (한글 금지! 예: "hanwha-solution-stock-increase")
- image_query: Pexels 이미지 검색용 영문 키워드 2~3개
- category: "${category}"

반드시 아래 JSON 형식으로만 응답하세요. JSON 외 다른 텍스트는 출력하지 마세요.
{"title":"...","slug":"...","meta_description":"...","keywords":["..."],"content_html":"...","category":"${category}","image_query":"..."}`;

  try {
    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: LLM_MODEL,
        messages: [{ role: 'user', content: prompt }],
        stream: false,
        think: false, // thinking 비활성화 → 속도 5~10배 향상
        options: { temperature: 0.7, num_predict: 4096 },
      }),
      signal: AbortSignal.timeout(180000),
    });

    if (!response.ok) {
      console.error('LLM API error:', response.status, await response.text());
      return null;
    }

    const data = await response.json();
    const text = data.message?.content?.trim();
    if (!text) return null;

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('No JSON found in response:', text.substring(0, 300));
      return null;
    }

    let jsonStr = jsonMatch[0];
    let article: GeneratedArticle;
    try {
      article = JSON.parse(jsonStr);
    } catch {
      // 값 안의 이스케이프 안된 따옴표, 줄바꿈 등 복구
      jsonStr = jsonStr
        .replace(/[\n\r]/g, '\\n')
        .replace(/\t/g, '\\t')
        .replace(/,\s*}/g, '}')
        .replace(/,\s*]/g, ']');

      // 필드 값 안의 이스케이프 안된 따옴표를 처리
      // "key":"value with "quotes" inside" → "key":"value with \"quotes\" inside"
      jsonStr = jsonStr.replace(/"([^"]*?)":"([\s\S]*?)(?=","[a-z_]|"\})/g, (_m: string, key: string, val: string) => {
        const escaped = val.replace(/(?<!\\)"/g, '\\"');
        return `"${key}":"${escaped}`;
      });

      try {
        article = JSON.parse(jsonStr);
      } catch (e2) {
        // 최후 수단: 각 필드를 수동 추출
        try {
          article = extractFieldsManually(text) as GeneratedArticle;
        } catch (e3) {
          console.error('JSON 파싱 실패:', (e2 as Error).message, '\n원문:', jsonStr.substring(0, 500));
          return null;
        }
      }
    }

    // 카테고리 유효성 검증
    const validCats = ['tech', 'economy', 'lifestyle', 'travel', 'science', 'entertainment', 'sports'];
    if (!validCats.includes(article.category)) {
      article.category = category;
    }

    // slug 검증: 한글이 포함되면 영문으로 변환
    if (/[가-힣]/.test(article.slug) || !article.slug) {
      article.slug = article.slug
        .replace(/[가-힣]+/g, '') // 한글 제거
        .replace(/[^a-z0-9-]/g, '-') // 영문/숫자/하이픈만
        .replace(/-+/g, '-') // 연속 하이픈 정리
        .replace(/^-|-$/g, '') // 앞뒤 하이픈 제거
        .slice(0, 60);
      // 빈 slug면 랜덤 생성
      if (!article.slug || article.slug.length < 3) {
        article.slug = 'article-' + Date.now().toString(36);
      }
    }

    return article;
  } catch (error) {
    console.error('기사 생성 에러:', error);
    return null;
  }
}

// 폴백: 트렌드 수집 실패 시 일반 토픽 사용
const FALLBACK_TOPICS = [
  { keyword: 'AI 기술 트렌드', category: 'tech' },
  { keyword: '주식시장 동향', category: 'economy' },
  { keyword: '건강 관리 팁', category: 'lifestyle' },
  { keyword: '국내 여행지 추천', category: 'travel' },
  { keyword: '최신 과학 연구', category: 'science' },
  { keyword: 'K-POP 최신 소식', category: 'entertainment' },
];

async function generateArticleFallback(): Promise<GeneratedArticle | null> {
  const topic = FALLBACK_TOPICS[Math.floor(Math.random() * FALLBACK_TOPICS.length)];
  return generateArticleFromTrend({
    keyword: topic.keyword,
    traffic: '100+',
    newsHeadlines: [],
    newsUrls: [],
    imageUrl: '',
  });
}

// 하위 호환성 유지
export async function generateArticle(category?: string, topic?: string): Promise<GeneratedArticle | null> {
  if (category && topic) {
    return generateArticleFromTrend({
      keyword: topic,
      traffic: '100+',
      newsHeadlines: [],
      newsUrls: [],
      imageUrl: '',
    });
  }
  return generateArticleFromTrend();
}

// ──────────────────────────────────────────────
// 4. 트렌드 기반 다중 기사 생성 (중복 키워드 방지)
// ──────────────────────────────────────────────

export interface TrendArticleResult {
  article: GeneratedArticle;
  trendImageUrl: string;
  newsUrls: string[];
}

export async function generateTrendingArticles(count: number): Promise<TrendArticleResult[]> {
  const trends = await fetchGoogleTrends();
  console.log(`Google Trends에서 ${trends.length}개 키워드 수집됨`);

  if (trends.length === 0) {
    console.log('트렌드 수집 실패, 폴백 사용');
    const results: TrendArticleResult[] = [];
    for (let i = 0; i < count; i++) {
      const article = await generateArticleFallback();
      if (article) results.push({ article, trendImageUrl: '', newsUrls: [] });
    }
    return results;
  }

  // 상위 트렌드에서 count개 선택 (다양한 키워드)
  const selected = trends.slice(0, Math.min(trends.length, count * 2));
  const shuffled = selected.sort(() => Math.random() - 0.5).slice(0, count);

  const results: TrendArticleResult[] = [];
  for (const trend of shuffled) {
    console.log(`트렌드 기사 생성: "${trend.keyword}" (${trend.traffic}) [뉴스URL ${trend.newsUrls.length}개]`);
    const article = await generateArticleFromTrend(trend);
    if (article) results.push({ article, trendImageUrl: trend.imageUrl, newsUrls: trend.newsUrls });
  }

  return results;
}

// ──────────────────────────────────────────────
// 5. 이미지 가져오기 (Pexels API)
// ──────────────────────────────────────────────

// Google 이미지 검색 (스크래핑)
async function searchGoogleImage(query: string): Promise<string | null> {
  try {
    const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&tbm=isch&safe=active`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'ko-KR,ko;q=0.9',
      },
    });
    const html = await res.text();

    // Google 이미지 검색 결과에서 이미지 URL 추출
    const imgRegex = /\["(https?:\/\/[^"]+\.(?:jpg|jpeg|png|webp))",\s*\d+,\s*\d+\]/gi;
    const matches = [...html.matchAll(imgRegex)];

    // 구글 자체 이미지(gstatic, google) 제외, 실제 이미지만
    for (const m of matches) {
      const imgUrl = m[1];
      if (!imgUrl.includes('gstatic.com') && !imgUrl.includes('google.com') && !imgUrl.includes('googleapis.com')) {
        return imgUrl;
      }
    }
  } catch (e) {
    // silent fail
  }
  return null;
}

export async function fetchImage(query: string, trendImageUrl?: string): Promise<{ url: string; alt: string }> {
  // 1순위: Google Trends 제공 이미지 (가장 관련성 높음)
  if (trendImageUrl) {
    return { url: trendImageUrl, alt: query };
  }

  // 2순위: Google 이미지 검색
  const googleImg = await searchGoogleImage(query + ' 뉴스');
  if (googleImg) {
    return { url: googleImg, alt: query };
  }

  // 3순위: Pexels API
  const PEXELS_KEY = process.env.PEXELS_API_KEY;
  if (PEXELS_KEY) {
    try {
      const res = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`,
        { headers: { Authorization: PEXELS_KEY } }
      );
      const data = await res.json();
      if (data.photos?.[0]) {
        return {
          url: data.photos[0].src.landscape,
          alt: data.photos[0].alt || query,
        };
      }
    } catch (e) {
      console.error('Pexels API error:', e);
    }
  }

  // 최후 fallback
  const seed = query.replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
  return { url: `https://picsum.photos/seed/${seed}/1200/630`, alt: query };
}
