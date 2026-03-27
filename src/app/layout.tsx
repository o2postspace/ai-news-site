import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: {
    default: 'AI 데일리 - AI가 전하는 최신 뉴스',
    template: '%s | AI 데일리',
  },
  description: 'AI가 전하는 최신 뉴스와 트렌드 - 기술, 경제, 생활, 여행, 과학',
  robots: { index: true, follow: true, 'max-image-preview': 'large' as any },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: 'AI 데일리',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <meta name="robots" content="max-image-preview:large" />
      </head>
      <body className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
