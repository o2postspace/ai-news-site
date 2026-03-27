export const SITE_NAME = 'AI 데일리';
export const SITE_DESCRIPTION = 'AI가 전하는 최신 뉴스와 트렌드 - 기술, 경제, 생활, 여행, 과학';
export const SITE_URL = process.env.SITE_URL || 'http://localhost:3000';
export const SITE_LOGO = '/images/logo.png';

export const CATEGORIES_MAP: Record<string, string> = {
  tech: 'AI/테크',
  economy: '경제',
  lifestyle: '생활정보',
  travel: '여행',
  science: '과학',
  entertainment: '연예',
  sports: '스포츠',
};
