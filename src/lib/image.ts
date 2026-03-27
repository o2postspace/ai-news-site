import fs from 'fs';
import path from 'path';

const COMFYUI_URL = process.env.COMFYUI_URL || 'http://localhost:8188';
const IMAGES_DIR = path.join(process.cwd(), 'public', 'images', 'articles');

// ──────────────────────────────────────────────
// 1. 이미지 소스 (Google, 뉴스 og:image, Pexels)
// ──────────────────────────────────────────────

async function fetchOgImage(newsUrl: string): Promise<string | null> {
  try {
    const res = await fetch(newsUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      redirect: 'follow',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const ogMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    if (ogMatch?.[1]) {
      const imgUrl = ogMatch[1];
      if (imgUrl.startsWith('http')) return imgUrl;
      const base = new URL(newsUrl);
      return new URL(imgUrl, base.origin).href;
    }
  } catch {}
  return null;
}

async function searchGoogleImageHQ(query: string): Promise<string | null> {
  try {
    const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&tbm=isch&safe=active&tbs=isz:l`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'ko-KR,ko;q=0.9',
      },
      signal: AbortSignal.timeout(8000),
    });
    const html = await res.text();
    const imgRegex = /\["(https?:\/\/[^"]+)",\s*(\d+),\s*(\d+)\]/gi;
    const matches = [...html.matchAll(imgRegex)];
    for (const m of matches) {
      const imgUrl = m[1];
      const height = parseInt(m[2]);
      const width = parseInt(m[3]);
      if (imgUrl.includes('gstatic.com') || imgUrl.includes('google.com') || imgUrl.includes('googleapis.com')) continue;
      if (width < 600 || height < 300) continue;
      return imgUrl;
    }
  } catch {}
  return null;
}

async function searchPexelsImage(query: string): Promise<string | null> {
  const PEXELS_KEY = process.env.PEXELS_API_KEY;
  if (!PEXELS_KEY) return null;
  try {
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape&size=large`,
      { headers: { Authorization: PEXELS_KEY } }
    );
    const data = await res.json();
    if (data.photos?.[0]) return data.photos[0].src.original;
  } catch {}
  return null;
}

// ──────────────────────────────────────────────
// 2. 이미지 다운로드
// ──────────────────────────────────────────────

async function downloadImage(url: string, filename: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://www.google.com/' },
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('image')) return null;
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 5000) return null;

    let ext = 'jpg';
    if (contentType.includes('png')) ext = 'png';
    else if (contentType.includes('webp')) ext = 'webp';

    const filepath = path.join(IMAGES_DIR, `${filename}.${ext}`);
    fs.writeFileSync(filepath, buffer);
    return filepath;
  } catch {}
  return null;
}

// ──────────────────────────────────────────────
// 3. ComfyUI img2img 카툰 변환
// ──────────────────────────────────────────────

async function cartoonizeWithComfyUI(inputPath: string, outputFilename: string, subject: string): Promise<string | null> {
  try {
    const statusRes = await fetch(`${COMFYUI_URL}/system_stats`, { signal: AbortSignal.timeout(3000) });
    if (!statusRes.ok) {
      console.log('    ComfyUI 미응답, 스킵');
      return null;
    }

    // ComfyUI input 폴더에 복사
    const comfyInputDir = '/home/msbaek/ComfyUI/input';
    const inputFilename = `news-${Date.now()}${path.extname(inputPath)}`;
    const comfyInputPath = path.join(comfyInputDir, inputFilename);
    fs.copyFileSync(inputPath, comfyInputPath);

    const cartoonPrompt = `same composition, same subject, same gender, same pose, digital painting style, ${subject}, soft painterly filter, muted tones, keep original content intact, editorial illustration`;
    const negPrompt = 'anime, cartoon, manga, gender swap, different person, text, watermark, logo, nsfw, extra limbs, distorted';

    // img2img 워크플로우: 원본 이미지 → 카툰 스타일 변환
    const workflow = {
      "1": {
        "class_type": "CheckpointLoaderSimple",
        "inputs": { "ckpt_name": "dvine_v108.safetensors" }
      },
      "2": {
        "class_type": "LoadImage",
        "inputs": { "image": inputFilename }
      },
      "3": {
        "class_type": "ImageScale",
        "inputs": {
          "image": ["2", 0],
          "width": 1216,
          "height": 688,
          "upscale_method": "lanczos",
          "crop": "center"
        }
      },
      "4": {
        "class_type": "VAEEncode",
        "inputs": { "pixels": ["3", 0], "vae": ["1", 2] }
      },
      "5": {
        "class_type": "CLIPTextEncode",
        "inputs": { "text": cartoonPrompt, "clip": ["1", 1] }
      },
      "6": {
        "class_type": "CLIPTextEncode",
        "inputs": { "text": negPrompt, "clip": ["1", 1] }
      },
      "7": {
        "class_type": "KSampler",
        "inputs": {
          "model": ["1", 0],
          "positive": ["5", 0],
          "negative": ["6", 0],
          "latent_image": ["4", 0],
          "seed": Math.floor(Math.random() * 1000000000),
          "steps": 25,
          "cfg": 7.0,
          "sampler_name": "euler_ancestral",
          "scheduler": "normal",
          "denoise": 0.35
        }
      },
      "8": {
        "class_type": "VAEDecode",
        "inputs": { "samples": ["7", 0], "vae": ["1", 2] }
      },
      "9": {
        "class_type": "SaveImage",
        "inputs": { "images": ["8", 0], "filename_prefix": outputFilename }
      }
    };

    const queueRes = await fetch(`${COMFYUI_URL}/prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: workflow }),
    });

    if (!queueRes.ok) {
      console.error('    ComfyUI 큐 에러:', await queueRes.text());
      return null;
    }

    const { prompt_id } = await queueRes.json();
    console.log(`    ComfyUI 카툰 변환 중...`);

    for (let i = 0; i < 300; i++) {
      await new Promise(r => setTimeout(r, 1000));
      const historyRes = await fetch(`${COMFYUI_URL}/history/${prompt_id}`);
      const history = await historyRes.json();

      if (history[prompt_id]?.outputs?.['9']?.images?.[0]) {
        const img = history[prompt_id].outputs['9'].images[0];
        const comfyOutputPath = path.join('/home/msbaek/ComfyUI/output', img.filename);
        const ext = path.extname(img.filename) || '.png';
        const finalPath = path.join(IMAGES_DIR, `${outputFilename}${ext}`);
        fs.copyFileSync(comfyOutputPath, finalPath);

        // 원본 정리
        try { fs.unlinkSync(comfyInputPath); } catch {}
        try { fs.unlinkSync(inputPath); } catch {}

        const sizeKB = Math.round(fs.statSync(finalPath).size / 1024);
        console.log(`    카툰 변환 완료 (${sizeKB}KB)`);
        return `/images/articles/${outputFilename}${ext}`;
      }

      if (history[prompt_id]?.status?.status_str === 'error') {
        console.error('    ComfyUI 카툰 변환 에러');
        try { fs.unlinkSync(comfyInputPath); } catch {}
        return null;
      }
    }

    console.log('    ComfyUI 타임아웃');
    try { fs.unlinkSync(comfyInputPath); } catch {}
    return null;
  } catch (error) {
    console.error('    카툰 변환 에러:', error);
    return null;
  }
}

// ──────────────────────────────────────────────
// 4. 메인: 구글 사진 → ComfyUI 카툰 변환
// ──────────────────────────────────────────────

export async function fetchArticleImage(
  title: string,
  imageQuery: string,
  trendImageUrl: string,
  slug: string,
  newsUrls?: string[],
  category?: string,
): Promise<{ url: string; alt: string }> {
  const imageId = slug.replace(/[^a-z0-9-]/g, '').slice(0, 50) + '-' + Date.now().toString(36);

  console.log(`  이미지: "${title.slice(0, 50)}"`);

  // ─── 원본 이미지 확보 ───
  let imageUrl: string | null = null;
  let source = '';

  // 1) 뉴스 원문 og:image
  if (newsUrls && newsUrls.length > 0) {
    for (const url of newsUrls.slice(0, 3)) {
      imageUrl = await fetchOgImage(url);
      if (imageUrl) { source = 'og:image'; break; }
    }
  }

  // 2) Google Trends 이미지
  if (!imageUrl && trendImageUrl) {
    imageUrl = trendImageUrl;
    source = 'trends';
  }

  // 3) Google 이미지 검색 (기사 제목)
  if (!imageUrl) {
    imageUrl = await searchGoogleImageHQ(title);
    source = 'google';
  }

  // 4) Google 이미지 검색 (영문 키워드)
  if (!imageUrl) {
    imageUrl = await searchGoogleImageHQ(imageQuery);
    source = 'google-en';
  }

  // 5) Pexels
  if (!imageUrl) {
    imageUrl = await searchPexelsImage(imageQuery);
    source = 'pexels';
  }

  if (!imageUrl) {
    console.log('    이미지 없음, placeholder');
    const seed = imageQuery.replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
    return { url: `https://picsum.photos/seed/${seed}/1200/630`, alt: title };
  }

  // ─── 다운로드 ───
  const localPath = await downloadImage(imageUrl, `orig-${imageId}`);
  if (!localPath) {
    console.log(`    다운로드 실패 (${source}), Pexels fallback`);
    const pexels = await searchPexelsImage(imageQuery);
    return { url: pexels || `https://picsum.photos/seed/${imageId}/1200/630`, alt: title };
  }

  const fileSizeKB = Math.round(fs.statSync(localPath).size / 1024);
  console.log(`    다운로드 완료 (${source}, ${fileSizeKB}KB)`);

  // ─── ComfyUI 카툰 변환 ───
  const cartoonized = await cartoonizeWithComfyUI(localPath, `cartoon-${imageId}`, imageQuery);
  if (cartoonized) {
    return { url: cartoonized, alt: title };
  }

  // ComfyUI 실패 시 → Pexels fallback (저작권 안전)
  console.log('    카툰 변환 실패, Pexels fallback');
  try { fs.unlinkSync(localPath); } catch {}
  const pexelsFallback = await searchPexelsImage(imageQuery);
  if (pexelsFallback) return { url: pexelsFallback, alt: title };

  return { url: `https://picsum.photos/seed/${imageId}/1200/630`, alt: title };
}
