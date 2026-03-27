import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-3">AI 데일리</h3>
            <p className="text-sm text-gray-500">AI가 전하는 최신 뉴스와 트렌드</p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">카테고리</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/tech" className="hover:text-gray-700 dark:hover:text-gray-300">AI/테크</Link></li>
              <li><Link href="/economy" className="hover:text-gray-700 dark:hover:text-gray-300">경제</Link></li>
              <li><Link href="/lifestyle" className="hover:text-gray-700 dark:hover:text-gray-300">생활정보</Link></li>
              <li><Link href="/travel" className="hover:text-gray-700 dark:hover:text-gray-300">여행</Link></li>
              <li><Link href="/science" className="hover:text-gray-700 dark:hover:text-gray-300">과학</Link></li>
              <li><Link href="/entertainment" className="hover:text-gray-700 dark:hover:text-gray-300">연예</Link></li>
              <li><Link href="/sports" className="hover:text-gray-700 dark:hover:text-gray-300">스포츠</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">정보</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/about" className="hover:text-gray-700 dark:hover:text-gray-300">매체 소개</Link></li>
              <li><Link href="/privacy" className="hover:text-gray-700 dark:hover:text-gray-300">개인정보처리방침</Link></li>
              <li><Link href="/terms" className="hover:text-gray-700 dark:hover:text-gray-300">이용약관</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} AI 데일리. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
