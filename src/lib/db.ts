import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'news.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    const fs = require('fs');
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initDb(db);
  }
  return db;
}

function initDb(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT
    );

    CREATE TABLE IF NOT EXISTS authors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      bio TEXT,
      image_url TEXT,
      social_links TEXT
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      content TEXT NOT NULL,
      excerpt TEXT,
      category_slug TEXT NOT NULL,
      keywords TEXT,
      image_url TEXT,
      image_alt TEXT,
      author_slug TEXT NOT NULL DEFAULT 'ai-editor',
      published_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (category_slug) REFERENCES categories(slug),
      FOREIGN KEY (author_slug) REFERENCES authors(slug)
    );

    CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category_slug);
    CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
  `);

  // Seed categories
  const catCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as any;
  if (catCount.count === 0) {
    const insert = db.prepare('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)');
    insert.run('AI/테크', 'tech', '인공지능, IT, 기술 트렌드 뉴스');
    insert.run('경제', 'economy', '경제, 금융, 투자 관련 뉴스');
    insert.run('생활정보', 'lifestyle', '생활 팁, 건강, 문화 정보');
    insert.run('여행', 'travel', '국내외 여행지, 여행 팁');
    insert.run('과학', 'science', '과학, 우주, 환경 관련 뉴스');
  }

  // Seed author
  const authorCount = db.prepare('SELECT COUNT(*) as count FROM authors').get() as any;
  if (authorCount.count === 0) {
    db.prepare('INSERT INTO authors (name, slug, bio, image_url) VALUES (?, ?, ?, ?)').run(
      'AI 에디터',
      'ai-editor',
      'AI 기술을 활용하여 최신 트렌드와 유용한 정보를 전달하는 편집팀입니다.',
      '/images/ai-editor.png'
    );
  }
}

export interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category_slug: string;
  keywords: string;
  image_url: string;
  image_alt: string;
  author_slug: string;
  published_at: string;
  updated_at: string;
  is_published: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface Author {
  id: number;
  name: string;
  slug: string;
  bio: string;
  image_url: string;
  social_links: string;
}

export function getArticles(limit = 20, offset = 0): Article[] {
  const db = getDb();
  return db.prepare(
    'SELECT * FROM articles WHERE is_published = 1 ORDER BY published_at DESC LIMIT ? OFFSET ?'
  ).all(limit, offset) as Article[];
}

export function getArticleBySlug(slug: string): Article | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM articles WHERE slug = ? AND is_published = 1').get(slug) as Article | undefined;
}

export function getArticlesByCategory(categorySlug: string, limit = 20, offset = 0): Article[] {
  const db = getDb();
  return db.prepare(
    'SELECT * FROM articles WHERE category_slug = ? AND is_published = 1 ORDER BY published_at DESC LIMIT ? OFFSET ?'
  ).all(categorySlug, limit, offset) as Article[];
}

export function getCategories(): Category[] {
  const db = getDb();
  return db.prepare('SELECT * FROM categories ORDER BY name').all() as Category[];
}

export function getCategoryBySlug(slug: string): Category | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM categories WHERE slug = ?').get(slug) as Category | undefined;
}

export function getAuthorBySlug(slug: string): Author | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM authors WHERE slug = ?').get(slug) as Author | undefined;
}

export function getArticlesByAuthor(authorSlug: string, limit = 20): Article[] {
  const db = getDb();
  return db.prepare(
    'SELECT * FROM articles WHERE author_slug = ? AND is_published = 1 ORDER BY published_at DESC LIMIT ?'
  ).all(authorSlug, limit) as Article[];
}

export function insertArticle(article: Omit<Article, 'id'>): number {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO articles (title, slug, content, excerpt, category_slug, keywords, image_url, image_alt, author_slug, published_at, updated_at, is_published)
    VALUES (@title, @slug, @content, @excerpt, @category_slug, @keywords, @image_url, @image_alt, @author_slug, @published_at, @updated_at, @is_published)
  `).run(article);
  return result.lastInsertRowid as number;
}

export function searchArticles(query: string, limit = 20): Article[] {
  const db = getDb();
  return db.prepare(
    `SELECT * FROM articles WHERE is_published = 1 AND (title LIKE ? OR content LIKE ? OR excerpt LIKE ?) ORDER BY published_at DESC LIMIT ?`
  ).all(`%${query}%`, `%${query}%`, `%${query}%`, limit) as Article[];
}

export function getRecentArticlesForSitemap(hours = 48): Article[] {
  const db = getDb();
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  return db.prepare(
    'SELECT * FROM articles WHERE is_published = 1 AND published_at >= ? ORDER BY published_at DESC'
  ).all(since) as Article[];
}

export function getArticleCount(): number {
  const db = getDb();
  return (db.prepare('SELECT COUNT(*) as count FROM articles WHERE is_published = 1').get() as any).count;
}
