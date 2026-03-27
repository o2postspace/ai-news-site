import Link from 'next/link';

const categories = [
  { name: 'AI/테크', slug: 'tech' },
  { name: '경제', slug: 'economy' },
  { name: '생활정보', slug: 'lifestyle' },
  { name: '여행', slug: 'travel' },
  { name: '과학', slug: 'science' },
  { name: '연예', slug: 'entertainment' },
  { name: '스포츠', slug: 'sports' },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-xl font-bold tracking-tight">
            AI 데일리
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/${cat.slug}`}
                className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition"
              >
                {cat.name}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/search" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
